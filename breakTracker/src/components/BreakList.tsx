import { useState } from 'react'
import { breakDuration, validateBreak } from '../lib/calc'
import { fmtClock, fmtDate, fmtDuration, fromLocalInput, toLocalInput } from '../lib/format'
import type { Action } from '../lib/reducer'
import { KIND_LABEL, type Break, type BreakKind, type Shift } from '../lib/types'
import { Button, ConfirmButton, inputClass } from './ui'

function EditRow({
  shift,
  item,
  dispatch,
  onDone,
}: {
  shift: Shift
  item: Break
  dispatch: (a: Action) => void
  onDone: () => void
}) {
  const [kind, setKind] = useState<BreakKind>(item.kind)
  const [start, setStart] = useState(toLocalInput(item.start))
  const [end, setEnd] = useState(toLocalInput(item.end ?? Date.now()))
  const [error, setError] = useState('')

  const save = () => {
    const s = fromLocalInput(start)
    const e = fromLocalInput(end)
    const now = Date.now()
    const problem = validateBreak(shift, { start: s, end: e }, now, item.id)
    if (problem) return setError(problem)
    dispatch({ type: 'updateBreak', shiftId: shift.id, breakId: item.id, kind, start: s, end: e, now })
    onDone()
  }

  return (
    <li className="grid gap-2 rounded-xl border border-teal-600/40 p-3">
      <label className="text-sm">
        Type
        <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value as BreakKind)}>
          <option value="paid">{KIND_LABEL.paid}</option>
          <option value="unpaid">{KIND_LABEL.unpaid}</option>
        </select>
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">
          Start
          <input type="datetime-local" step={1} className={inputClass} value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="text-sm">
          End
          <input type="datetime-local" step={1} className={inputClass} value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button variant="primary" onClick={save}>
          Save
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </li>
  )
}

export function BreakList({
  shift,
  now,
  dispatch,
}: {
  shift: Shift
  now: number
  dispatch: (a: Action) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  if (shift.breaks.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No breaks in this shift yet.</p>
  }
  const multiDay = fmtDate(shift.start) !== fmtDate(shift.end ?? now)
  return (
    <ul className="grid gap-2">
      {shift.breaks.map((b) =>
        editing === b.id ? (
          <EditRow key={b.id} shift={shift} item={b} dispatch={dispatch} onDone={() => setEditing(null)} />
        ) : (
          <li key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-100 py-2 last:border-0 dark:border-slate-800">
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                b.kind === 'paid'
                  ? 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {KIND_LABEL[b.kind]}
            </span>
            <span className="tabular-nums text-sm">
              {multiDay && `${fmtDate(b.start).slice(5)} `}
              {fmtClock(b.start)} – {b.end === null ? 'now' : fmtClock(b.end)}
            </span>
            <span className="font-semibold tabular-nums">{fmtDuration(breakDuration(b, now))}</span>
            {b.manual && <span className="text-xs text-slate-500 dark:text-slate-400">manual</span>}
            <span className="ml-auto flex gap-1">
              {b.end !== null && (
                <Button variant="ghost" className="px-3 py-1 text-sm" onClick={() => setEditing(b.id)}>
                  Edit
                </Button>
              )}
              <ConfirmButton
                className="px-3 py-1 text-sm"
                confirmLabel="Sure?"
                onConfirm={() => dispatch({ type: 'deleteBreak', shiftId: shift.id, breakId: b.id })}
              >
                Delete
              </ConfirmButton>
            </span>
          </li>
        ),
      )}
    </ul>
  )
}
