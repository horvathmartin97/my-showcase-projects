import { summarize } from '../lib/calc'
import { fmtClock, fmtDate, fmtDuration } from '../lib/format'
import type { Action } from '../lib/reducer'
import type { Settings, Shift } from '../lib/types'
import { BreakList } from './BreakList'
import { Card, ConfirmButton } from './ui'

export function History({
  shifts,
  settings,
  now,
  dispatch,
}: {
  shifts: Shift[]
  settings: Settings
  now: number
  dispatch: (a: Action) => void
}) {
  const past = shifts.filter((s) => s.end !== null).reverse()
  return (
    <Card title="Previous shifts">
      {past.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No finished shifts yet.</p>
      ) : (
        <ul className="grid gap-2">
          {past.map((s) => {
            const sum = summarize(s, settings, now)
            const short = sum.activeLeft > 0
            return (
              <li key={s.id}>
                <details className="group rounded-xl border border-slate-200 dark:border-slate-800">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm">
                    <span className="font-medium tabular-nums">
                      {fmtDate(s.start)} {fmtClock(s.start).slice(0, 5)}–{fmtClock(s.end!).slice(0, 5)}
                    </span>
                    <span className={short ? 'text-amber-700 dark:text-amber-400' : ''}>
                      Active <b className="tabular-nums">{fmtDuration(sum.active)}</b>
                    </span>
                    <span className={sum.paidLeft < 0 ? 'text-red-600 dark:text-red-400' : ''}>
                      Paid <b className="tabular-nums">{fmtDuration(sum.paidUsed)}</b>
                    </span>
                    <span className={sum.unpaidLeft < 0 ? 'text-red-600 dark:text-red-400' : ''}>
                      Unpaid <b className="tabular-nums">{fmtDuration(sum.unpaidUsed)}</b>
                    </span>
                  </summary>
                  <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                    <BreakList shift={s} now={now} dispatch={dispatch} />
                    <ConfirmButton
                      className="mt-3 text-sm"
                      onConfirm={() => dispatch({ type: 'deleteShift', shiftId: s.id })}
                    >
                      Delete this shift
                    </ConfirmButton>
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
