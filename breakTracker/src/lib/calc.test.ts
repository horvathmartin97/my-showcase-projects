import { describe, expect, it } from 'vitest'
import { maxManualDuration, summarize, validateBreak } from './calc'
import { fmtDuration, fromLocalInput, hmToSec, toLocalInput } from './format'
import { currentShift, reducer } from './reducer'
import { emptyState, parseState } from './storage'
import { DEFAULT_SETTINGS, type Shift } from './types'

const MIN = 60_000
const at = (h: number, m = 0, s = 0, day = 4) => new Date(2026, 11, day, h, m, s).getTime()

const shift = (start: number, breaks: Shift['breaks'] = [], end: number | null = null): Shift => ({
  id: 's',
  start,
  end,
  breaks,
})

describe('summarize', () => {
  it('counts paid and unpaid separately and subtracts both from active time', () => {
    const s = shift(at(14), [
      { id: 'a', kind: 'paid', start: at(15), end: at(15, 10), manual: false },
      { id: 'b', kind: 'unpaid', start: at(17), end: at(17, 30), manual: true },
    ])
    const r = summarize(s, DEFAULT_SETTINGS, at(18))
    expect(r.elapsed).toBe(240 * MIN)
    expect(r.paidUsed).toBe(10 * MIN)
    expect(r.unpaidUsed).toBe(30 * MIN)
    expect(r.active).toBe(200 * MIN)
    expect(r.paidLeft).toBe(40 * MIN)
    expect(r.unpaidLeft).toBe(0)
    expect(r.activeLeft).toBe((430 - 200) * MIN)
  })

  it('works to the second and counts a running break up to now', () => {
    const s = shift(at(9), [{ id: 'a', kind: 'paid', start: at(10), end: null, manual: false }])
    const r = summarize(s, DEFAULT_SETTINGS, at(10, 4, 37))
    expect(r.paidUsed).toBe(4 * MIN + 37_000)
    expect(fmtDuration(r.paidLeft)).toBe('0:45:23')
    expect(r.running?.id).toBe('a')
  })

  it('handles a shift that crosses midnight', () => {
    const s = shift(at(22), [{ id: 'a', kind: 'paid', start: at(23, 50), end: at(0, 20, 0, 5), manual: false }])
    const r = summarize(s, DEFAULT_SETTINGS, at(2, 0, 0, 5))
    expect(r.paidUsed).toBe(30 * MIN)
    expect(r.active).toBe(210 * MIN)
  })

  it('shows going over the allowance as a negative number', () => {
    const s = shift(at(8), [{ id: 'a', kind: 'paid', start: at(9), end: at(9, 55), manual: true }])
    expect(fmtDuration(summarize(s, DEFAULT_SETTINGS, at(10)).paidLeft)).toBe('−0:05:00')
  })

  it('projects the end: 8 h 30 min after start when no break was taken', () => {
    const s = shift(at(14))
    expect(summarize(s, DEFAULT_SETTINGS, at(14)).projectedEnd).toBe(at(22, 30))
    // Projection does not move while a paid break runs within the allowance.
    const b = shift(at(14), [{ id: 'a', kind: 'paid', start: at(15), end: null, manual: false }])
    expect(summarize(b, DEFAULT_SETTINGS, at(15, 20)).projectedEnd).toBe(at(22, 30))
  })
})

describe('validateBreak', () => {
  const s = shift(at(14), [{ id: 'a', kind: 'paid', start: at(15), end: at(15, 10), manual: false }])
  const now = at(16)
  it('accepts a free slot', () => expect(validateBreak(s, { start: at(15, 30), end: at(15, 40) }, now)).toBeNull())
  it('rejects overlap', () => expect(validateBreak(s, { start: at(15, 5), end: at(15, 20) }, now)).toMatch(/overlaps/))
  it('allows editing a break onto its own slot', () =>
    expect(validateBreak(s, { start: at(15, 2), end: at(15, 12) }, now, 'a')).toBeNull())
  it('rejects before shift start', () => expect(validateBreak(s, { start: at(13), end: at(14, 5) }, now)).toMatch(/before the shift/))
  it('rejects the future', () => expect(validateBreak(s, { start: at(15, 50), end: at(16, 5) }, now)).toMatch(/future/))
  it('rejects end before start', () => expect(validateBreak(s, { start: at(15, 50), end: at(15, 40) }, now)).toMatch(/end after/))
  it('tells how much fits right now', () => expect(maxManualDuration(s, now)).toBe(50 * MIN))
})

describe('reducer', () => {
  it('logs a manual break ending now and keeps breaks sorted', () => {
    let st = reducer(emptyState(), { type: 'startShift', now: at(14) })
    st = reducer(st, { type: 'addManual', kind: 'paid', durationMs: 10 * MIN + 15_000, now: at(15) })
    st = reducer(st, { type: 'startBreak', kind: 'unpaid', now: at(16) })
    st = reducer(st, { type: 'stopBreak', now: at(16, 30) })
    const cur = currentShift(st)!
    expect(cur.breaks.map((b) => [b.kind, b.start, b.end])).toEqual([
      ['paid', at(14, 49, 45), at(15)],
      ['unpaid', at(16), at(16, 30)],
    ])
  })

  it('ignores a manual break that would overlap', () => {
    let st = reducer(emptyState(), { type: 'startShift', now: at(14) })
    const before = reducer(st, { type: 'addManual', kind: 'paid', durationMs: 90 * MIN, now: at(15) })
    expect(currentShift(before)!.breaks).toHaveLength(0)
    st = reducer(st, { type: 'startBreak', kind: 'paid', now: at(14, 30) })
    expect(currentShift(reducer(st, { type: 'addManual', kind: 'paid', durationMs: MIN, now: at(14, 40) }))!.breaks).toHaveLength(1)
  })

  it('ending a shift closes a running break', () => {
    let st = reducer(emptyState(), { type: 'startShift', now: at(14) })
    st = reducer(st, { type: 'startBreak', kind: 'paid', now: at(15) })
    st = reducer(st, { type: 'endShift', now: at(15, 5) })
    expect(currentShift(st)).toBeNull()
    expect(st.shifts[0].breaks[0].end).toBe(at(15, 5))
  })

  it('edits a break and rejects an invalid edit', () => {
    let st = reducer(emptyState(), { type: 'startShift', now: at(14) })
    st = reducer(st, { type: 'addManual', kind: 'paid', durationMs: 5 * MIN, now: at(15) })
    const { id } = currentShift(st)!.breaks[0]
    const sid = st.shifts[0].id
    const ok = reducer(st, { type: 'updateBreak', shiftId: sid, breakId: id, kind: 'unpaid', start: at(14, 30), end: at(14, 45), now: at(15) })
    expect(currentShift(ok)!.breaks[0]).toMatchObject({ kind: 'unpaid', start: at(14, 30), end: at(14, 45) })
    const bad = reducer(st, { type: 'updateBreak', shiftId: sid, breakId: id, kind: 'paid', start: at(13), end: at(14, 45), now: at(15) })
    expect(bad).toBe(st)
  })
})

describe('storage and format', () => {
  it('round-trips state and rejects garbage', () => {
    const st = reducer(emptyState(), { type: 'startShift', now: at(14) })
    expect(parseState(JSON.parse(JSON.stringify(st)))).toEqual(st)
    expect(parseState({ version: 2 })).toBeNull()
    expect(parseState({ ...st, shifts: [{ id: 1 }] })).toBeNull()
  })
  it('parses settings and datetime inputs', () => {
    expect(hmToSec('7:10')).toBe(25_800)
    expect(hmToSec('50')).toBe(3000)
    expect(hmToSec('7:99')).toBeNaN()
    expect(fromLocalInput(toLocalInput(at(23, 59, 58)))).toBe(at(23, 59, 58))
    expect(fromLocalInput('nonsense')).toBeNaN()
  })
})

describe('whole seconds', () => {
  it('a 4:37 timer break started and stopped with millisecond noise leaves 45:23', () => {
    let st = reducer(emptyState(), { type: 'startShift', now: at(14) + 3 })
    st = reducer(st, { type: 'startBreak', kind: 'paid', now: at(14, 30) + 412 })
    st = reducer(st, { type: 'stopBreak', now: at(14, 34, 37) + 655 })
    expect(fmtDuration(summarize(currentShift(st)!, DEFAULT_SETTINGS, at(15)).paidLeft)).toBe('0:45:23')
  })
})
