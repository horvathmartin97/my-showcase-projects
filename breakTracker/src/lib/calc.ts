import type { Break, Settings, Shift } from './types'

export interface ShiftSummary {
  /** Time elapsed since the shift started (ms). */
  elapsed: number
  paidUsed: number
  unpaidUsed: number
  /** Elapsed time minus all breaks (ms). */
  active: number
  /** Active time still needed to reach the target; negative = target exceeded. */
  activeLeft: number
  /** Remaining paid allowance; negative = over the limit. */
  paidLeft: number
  /** Remaining unpaid break; negative = over the limit. */
  unpaidLeft: number
  running: Break | null
  /**
   * When the target is reached if all remaining paid and unpaid break time is taken.
   * null once the shift has ended.
   */
  projectedEnd: number | null
}

/** Length of a break; a running break counts up to `until`. */
export function breakDuration(b: Break, until: number): number {
  return Math.max(0, (b.end ?? until) - b.start)
}

export function summarize(shift: Shift, settings: Settings, now: number): ShiftSummary {
  const until = shift.end ?? now
  const elapsed = Math.max(0, until - shift.start)
  let paidUsed = 0
  let unpaidUsed = 0
  for (const b of shift.breaks) {
    const d = breakDuration(b, until)
    if (b.kind === 'paid') paidUsed += d
    else unpaidUsed += d
  }
  const active = Math.max(0, elapsed - paidUsed - unpaidUsed)
  const activeLeft = settings.targetActiveSec * 1000 - active
  const paidLeft = settings.paidBudgetSec * 1000 - paidUsed
  const unpaidLeft = settings.unpaidSec * 1000 - unpaidUsed
  const projectedEnd =
    shift.end === null
      ? now + Math.max(0, activeLeft) + Math.max(0, paidLeft) + Math.max(0, unpaidLeft)
      : null
  return {
    elapsed,
    paidUsed,
    unpaidUsed,
    active,
    activeLeft,
    paidLeft,
    unpaidLeft,
    running: shift.breaks.find((b) => b.end === null) ?? null,
    projectedEnd,
  }
}

/**
 * Checks whether a break fits into the shift.
 * Returns an error message, or null if it is valid.
 */
export function validateBreak(
  shift: Shift,
  candidate: { start: number; end: number },
  now: number,
  excludeId?: string,
): string | null {
  const { start, end } = candidate
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'Invalid date or time.'
  if (end <= start) return 'The break must end after it starts.'
  if (start < shift.start) return 'A break cannot start before the shift started.'
  if (end > now + 1000) return 'Times in the future are not allowed.'
  if (shift.end !== null && end > shift.end) return 'A break cannot go past the end of the shift.'
  for (const b of shift.breaks) {
    if (b.id === excludeId) continue
    const bEnd = b.end ?? now
    if (start < bEnd && b.start < end) return 'This overlaps another break.'
  }
  return null
}

/** Longest break ending now that still fits after the shift start and the previous break. */
export function maxManualDuration(shift: Shift, now: number): number {
  let earliest = shift.start
  for (const b of shift.breaks) earliest = Math.max(earliest, b.end ?? now)
  return Math.max(0, now - earliest)
}
