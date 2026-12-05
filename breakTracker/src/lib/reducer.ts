import { validateBreak } from './calc'
import { MAX_SHIFTS } from './storage'
import type { AppState, Break, BreakKind, Settings, Shift } from './types'

export type Action =
  | { type: 'startShift'; now: number }
  | { type: 'endShift'; now: number }
  | { type: 'startBreak'; kind: BreakKind; now: number }
  | { type: 'stopBreak'; now: number }
  | { type: 'addManual'; kind: BreakKind; durationMs: number; now: number }
  | { type: 'updateBreak'; shiftId: string; breakId: string; kind: BreakKind; start: number; end: number; now: number }
  | { type: 'deleteBreak'; shiftId: string; breakId: string }
  | { type: 'deleteShift'; shiftId: string }
  | { type: 'updateSettings'; settings: Settings }
  | { type: 'replace'; state: AppState }

let counter = 0
export function newId(now: number): string {
  counter = (counter + 1) % 1e6
  return `${now.toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export const toSecond = (ms: number) => Math.floor(ms / 1000) * 1000

export function currentShift(state: AppState): Shift | null {
  const last = state.shifts[state.shifts.length - 1]
  return last && last.end === null ? last : null
}

function closeBreaks(shift: Shift, at: number): Shift {
  return {
    ...shift,
    breaks: shift.breaks.map((b) => (b.end === null ? { ...b, end: Math.max(b.start, at) } : b)),
  }
}

function replaceShift(state: AppState, shift: Shift): AppState {
  return { ...state, shifts: state.shifts.map((s) => (s.id === shift.id ? shift : s)) }
}

function sortBreaks(breaks: Break[]): Break[] {
  return [...breaks].sort((a, b) => a.start - b.start)
}

/**
 * Pure reducer. Invalid actions return the state unchanged;
 * the UI checks with validateBreak first and shows an error message.
 */
export function reducer(state: AppState, input: Action): AppState {
  // Store every timestamp on a whole second, so durations are exact seconds
  // and a few milliseconds of click delay never show up as a lost second.
  const action = 'now' in input ? { ...input, now: toSecond(input.now) } : input
  switch (action.type) {
    case 'startShift': {
      // If a shift was somehow left open, close it now (the UI asks to end it first).
      const shifts = state.shifts.map((s) =>
        s.end === null ? closeBreaks({ ...s, end: action.now }, action.now) : s,
      )
      const next: Shift = { id: newId(action.now), start: action.now, end: null, breaks: [] }
      return { ...state, shifts: [...shifts, next].slice(-MAX_SHIFTS) }
    }
    case 'endShift': {
      const cur = currentShift(state)
      if (!cur) return state
      return replaceShift(state, closeBreaks({ ...cur, end: action.now }, action.now))
    }
    case 'startBreak': {
      const cur = currentShift(state)
      if (!cur || cur.breaks.some((b) => b.end === null)) return state
      const last = cur.breaks.reduce((m, b) => Math.max(m, b.end ?? m), cur.start)
      const start = Math.max(action.now, last)
      const b: Break = { id: newId(action.now), kind: action.kind, start, end: null, manual: false }
      return replaceShift(state, { ...cur, breaks: [...cur.breaks, b] })
    }
    case 'stopBreak': {
      const cur = currentShift(state)
      if (!cur) return state
      return replaceShift(state, closeBreaks(cur, action.now))
    }
    case 'addManual': {
      const cur = currentShift(state)
      const durationMs = toSecond(action.durationMs)
      if (!cur || durationMs <= 0) return state
      const cand = { start: action.now - durationMs, end: action.now }
      if (validateBreak(cur, cand, action.now)) return state
      const b: Break = { id: newId(action.now), kind: action.kind, ...cand, manual: true }
      return replaceShift(state, { ...cur, breaks: sortBreaks([...cur.breaks, b]) })
    }
    case 'updateBreak': {
      const shift = state.shifts.find((s) => s.id === action.shiftId)
      const target = shift?.breaks.find((b) => b.id === action.breakId)
      if (!shift || !target || target.end === null) return state
      const cand = { start: toSecond(action.start), end: toSecond(action.end) }
      if (validateBreak(shift, cand, action.now, action.breakId)) return state
      const breaks = shift.breaks.map((b) =>
        b.id === action.breakId ? { ...b, kind: action.kind, ...cand } : b,
      )
      return replaceShift(state, { ...shift, breaks: sortBreaks(breaks) })
    }
    case 'deleteBreak': {
      const shift = state.shifts.find((s) => s.id === action.shiftId)
      if (!shift) return state
      return replaceShift(state, { ...shift, breaks: shift.breaks.filter((b) => b.id !== action.breakId) })
    }
    case 'deleteShift':
      return { ...state, shifts: state.shifts.filter((s) => s.id !== action.shiftId) }
    case 'updateSettings':
      return { ...state, settings: action.settings }
    case 'replace':
      return action.state
  }
}
