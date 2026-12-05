import { useState, type FormEvent } from 'react'
import { breakDuration, maxManualDuration, validateBreak } from '../lib/calc'
import { fmtDuration } from '../lib/format'
import { toSecond, type Action } from '../lib/reducer'
import { KIND_LABEL, type BreakKind, type Shift } from '../lib/types'
import { Button, Card, inputClass } from './ui'

function KindPicker({ value, onChange }: { value: BreakKind; onChange: (k: BreakKind) => void }) {
  return (
    <fieldset className="flex gap-2">
      <legend className="sr-only">Break type</legend>
      {(['paid', 'unpaid'] as const).map((k) => (
        <label
          key={k}
          className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal-600 ${
            value === k
              ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950 dark:text-teal-200'
              : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <input
            type="radio"
            name="kind"
            value={k}
            checked={value === k}
            onChange={() => onChange(k)}
            className="sr-only"
          />
          {KIND_LABEL[k]}
        </label>
      ))}
    </fieldset>
  )
}

export function BreakControls({
  shift,
  now,
  dispatch,
}: {
  shift: Shift
  now: number
  dispatch: (a: Action) => void
}) {
  const running = shift.breaks.find((b) => b.end === null) ?? null
  const [kind, setKind] = useState<BreakKind>('paid')
  const [min, setMin] = useState('')
  const [sec, setSec] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSaved('')
    const m = min.trim() === '' ? 0 : Number(min)
    const s = sec.trim() === '' ? 0 : Number(sec)
    if (!Number.isInteger(m) || m < 0 || m > 600) return setError('Minutes must be a whole number from 0 to 600.')
    if (!Number.isInteger(s) || s < 0 || s > 59) return setError('Seconds must be a whole number from 0 to 59.')
    const durationMs = (m * 60 + s) * 1000
    if (durationMs === 0) return setError('Enter at least one second.')
    const t = toSecond(Date.now())
    const problem = validateBreak(shift, { start: t - durationMs, end: t }, t)
    if (problem) {
      const fit = maxManualDuration(shift, t)
      return setError(
        problem === 'This overlaps another break.' || problem.startsWith('A break cannot start')
          ? `That does not fit: only ${fmtDuration(fit)} has passed since the shift started or your last break ended. To log an earlier break, edit its times in the list below.`
          : problem,
      )
    }
    dispatch({ type: 'addManual', kind, durationMs, now: t })
    setError('')
    setMin('')
    setSec('')
    setSaved(`Logged: ${KIND_LABEL[kind].toLowerCase()} break, ${fmtDuration(durationMs)}`)
  }

  return (
    <Card title="Break">
      {running ? (
        <div className="rounded-xl bg-amber-50 p-4 text-center dark:bg-amber-950/40">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
            {KIND_LABEL[running.kind]} break running
          </p>
          <p data-testid="running" className="my-1 text-4xl font-semibold tabular-nums sm:text-5xl">{fmtDuration(breakDuration(running, now))}</p>
          <Button
            variant="primary"
            className="mt-2 w-full py-4 text-lg"
            onClick={() => dispatch({ type: 'stopBreak', now: Date.now() })}
          >
            End break
          </Button>
        </div>
      ) : (
        <div className="grid gap-2 min-[400px]:grid-cols-2">
          <Button
            variant="primary"
            className="py-4"
            onClick={() => dispatch({ type: 'startBreak', kind: 'paid', now: Date.now() })}
          >
            Start paid break
          </Button>
          <Button
            className="py-4"
            onClick={() => dispatch({ type: 'startBreak', kind: 'unpaid', now: Date.now() })}
          >
            Start unpaid break
          </Button>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800" noValidate>
        <h3 className="mb-1 font-medium">Log a break afterwards</h3>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Forgot the timer? Enter how long you were on break. The break is logged as ending right now.
        </p>
        <KindPicker value={kind} onChange={setKind} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-sm text-slate-600 dark:text-slate-300">
            Minutes
            <input
              className={inputClass}
              inputMode="numeric"
              placeholder="10"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              disabled={!!running}
            />
          </label>
          <label className="text-sm text-slate-600 dark:text-slate-300">
            Seconds
            <input
              className={inputClass}
              inputMode="numeric"
              placeholder="0"
              value={sec}
              onChange={(e) => setSec(e.target.value)}
              disabled={!!running}
            />
          </label>
        </div>
        <div role="status" aria-live="polite" className="min-h-6 py-1 text-sm">
          {error && <span className="text-red-600 dark:text-red-400">{error}</span>}
          {!error && saved && <span className="text-teal-700 dark:text-teal-400">{saved}</span>}
        </div>
        <Button type="submit" variant="secondary" className="w-full" disabled={!!running}>
          {running ? 'End the running break first' : 'Deduct'}
        </Button>
      </form>
    </Card>
  )
}
