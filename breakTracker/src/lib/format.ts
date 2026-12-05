const pad = (n: number) => String(n).padStart(2, '0')

/** Duration as "h:mm:ss"; negative values get a minus sign. */
export function fmtDuration(ms: number): string {
  const sign = ms < 0 ? '−' : ''
  const total = Math.floor(Math.abs(ms) / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${sign}${h}:${pad(m)}:${pad(s)}`
}

export function fmtClock(ts: number): string {
  const d = new Date(ts)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function fmtDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fmtDateTime(ts: number): string {
  return `${fmtDate(ts)} ${fmtClock(ts)}`
}

/** Value for <input type="datetime-local" step="1"> in local time. */
export function toLocalInput(ts: number): string {
  const d = new Date(ts)
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  )
}

/** Timestamp from a datetime-local value; NaN for invalid input. */
export function fromLocalInput(value: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value)
  if (!m) return NaN
  const [, y, mo, d, h, mi, s] = m
  return new Date(+y, +mo - 1, +d, +h, +mi, s ? +s : 0).getTime()
}

/** Seconds to "h:mm" for the settings form. */
export function secToHm(sec: number): string {
  return `${Math.floor(sec / 3600)}:${pad(Math.floor((sec % 3600) / 60))}`
}

/** "7:10" or "430" (minutes) to seconds; NaN if invalid. */
export function hmToSec(value: string): number {
  const v = value.trim()
  const hm = /^(\d{1,2}):(\d{2})$/.exec(v)
  if (hm && +hm[2] < 60) return +hm[1] * 3600 + +hm[2] * 60
  if (/^\d{1,4}$/.test(v)) return +v * 60
  return NaN
}
