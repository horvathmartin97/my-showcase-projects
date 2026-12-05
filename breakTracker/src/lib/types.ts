export type BreakKind = 'paid' | 'unpaid'

/** All times are Unix timestamps in milliseconds (Date.now()). */
export interface Break {
  id: string
  kind: BreakKind
  start: number
  /** null = the break is running */
  end: number | null
  /** true = entered manually, false = measured with the timer */
  manual: boolean
}

export interface Shift {
  id: string
  start: number
  /** null = the shift is still open */
  end: number | null
  breaks: Break[]
}

export interface Settings {
  /** Required active time per shift, in seconds (default 7 h 10 min). */
  targetActiveSec: number
  /** Paid break allowance, in seconds (default 50 min). */
  paidBudgetSec: number
  /** Unpaid break, in seconds (default 30 min). */
  unpaidSec: number
}

export interface AppState {
  version: 1
  shifts: Shift[]
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  targetActiveSec: 7 * 3600 + 10 * 60,
  paidBudgetSec: 50 * 60,
  unpaidSec: 30 * 60,
}

export const KIND_LABEL: Record<BreakKind, string> = {
  paid: 'Paid',
  unpaid: 'Unpaid',
}
