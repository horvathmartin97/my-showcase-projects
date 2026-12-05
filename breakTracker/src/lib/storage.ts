import { DEFAULT_SETTINGS, type AppState, type Break, type Settings, type Shift } from './types'

export const STORAGE_KEY = 'break-tracker:v1'
/** Number of shifts kept; older ones are dropped. */
export const MAX_SHIFTS = 400

export function emptyState(): AppState {
  return { version: 1, shifts: [], settings: { ...DEFAULT_SETTINGS } }
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isNumOrNull = (v: unknown): v is number | null => v === null || isNum(v)
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

function isBreak(v: unknown): v is Break {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    (v.kind === 'paid' || v.kind === 'unpaid') &&
    isNum(v.start) &&
    isNumOrNull(v.end) &&
    typeof v.manual === 'boolean'
  )
}

function isShift(v: unknown): v is Shift {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    isNum(v.start) &&
    isNumOrNull(v.end) &&
    Array.isArray(v.breaks) &&
    v.breaks.every(isBreak)
  )
}

function isSettings(v: unknown): v is Settings {
  return (
    isObj(v) &&
    isNum(v.targetActiveSec) &&
    v.targetActiveSec > 0 &&
    isNum(v.paidBudgetSec) &&
    v.paidBudgetSec >= 0 &&
    isNum(v.unpaidSec) &&
    v.unpaidSec >= 0
  )
}

/** Strict validation, used for both loading and importing. */
export function parseState(raw: unknown): AppState | null {
  if (!isObj(raw) || raw.version !== 1) return null
  if (!Array.isArray(raw.shifts) || !raw.shifts.every(isShift)) return null
  if (!isSettings(raw.settings)) return null
  return {
    version: 1,
    shifts: raw.shifts,
    settings: raw.settings,
  }
}

export type LoadResult = { state: AppState; problem: 'none' | 'unavailable' | 'corrupt' }

export function loadState(): LoadResult {
  let text: string | null
  try {
    text = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { state: emptyState(), problem: 'unavailable' }
  }
  if (text === null) return { state: emptyState(), problem: 'none' }
  try {
    const parsed = parseState(JSON.parse(text))
    if (parsed) return { state: parsed, problem: 'none' }
  } catch {
    /* handled below */
  }
  return { state: emptyState(), problem: 'corrupt' }
}

export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
