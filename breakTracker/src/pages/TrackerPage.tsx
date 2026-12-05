import { useEffect } from 'react'
import { Link } from 'react-router'
import { BreakControls } from '../components/BreakControls'
import { BreakList } from '../components/BreakList'
import { History } from '../components/History'
import { SettingsPanel } from '../components/SettingsPanel'
import { StatsPanel } from '../components/StatsPanel'
import { Button, Card, ConfirmButton } from '../components/ui'
import type { StorageStatus } from '../hooks/useAppState'
import { useNow } from '../hooks/useNow'
import { breakDuration, summarize } from '../lib/calc'
import { fmtDuration } from '../lib/format'
import { currentShift, type Action } from '../lib/reducer'
import { KIND_LABEL, type AppState } from '../lib/types'

const STATUS_TEXT: Record<Exclude<StorageStatus, 'ok'>, string> = {
  unavailable:
    'This browser does not allow saving (private window or blocked storage). Anything you log will be lost when you close the tab.',
  corrupt:
    'Saved data could not be read. It has been left untouched until you log something new. Restore a backup below if you have one.',
  saveFailed: 'Saving failed. Your latest changes may be lost when you close the tab.',
}

export function TrackerPage({
  state,
  dispatch,
  status,
}: {
  state: AppState
  dispatch: (a: Action) => void
  status: StorageStatus
}) {
  const now = useNow()
  const shift = currentShift(state)
  const summary = shift ? summarize(shift, state.settings, now) : null
  const running = summary?.running ?? null

  useEffect(() => {
    if (!summary) document.title = 'Break Tracker'
    else if (summary.running) document.title = `On break ${fmtDuration(breakDuration(summary.running, now))} · Break Tracker`
    else document.title = `Paid left ${fmtDuration(summary.paidLeft)} · Break Tracker`
  }, [summary, now])

  return (
    <div className={`grid gap-4 ${running ? 'pb-24 sm:pb-0' : ''}`}>
      <h1 className="sr-only">Break Tracker</h1>

      {status !== 'ok' && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {STATUS_TEXT[status]}
        </p>
      )}

      {/* Mobile: one column in reading order. Desktop: left = status + history, right = actions + settings. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {!shift || !summary ? (
            <Card className="order-1">
              <h2 className="mb-2 text-xl font-semibold">Ready when you are</h2>
              <p className="mb-4 text-slate-600 dark:text-slate-300">
                Press <b>Start shift</b> when you begin work. Active time counts from that moment, minus your breaks.{' '}
                <Link to="/docs" className="font-medium text-teal-700 underline underline-offset-4 dark:text-teal-400">
                  How it works
                </Link>
              </p>
              <Button
                variant="primary"
                className="w-full py-4 text-lg"
                onClick={() => dispatch({ type: 'startShift', now: Date.now() })}
              >
                Start shift
              </Button>
            </Card>
          ) : (
            <div className="order-1">
              <StatsPanel summary={summary} settings={state.settings} shiftStart={shift.start} />
            </div>
          )}
          <div className="order-5">
            <History shifts={state.shifts} settings={state.settings} now={now} dispatch={dispatch} />
          </div>
        </div>
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {shift && (
            <>
              <div className="order-2">
                <BreakControls shift={shift} now={now} dispatch={dispatch} />
              </div>
              <Card title="Breaks in this shift" className="order-3">
                <BreakList shift={shift} now={now} dispatch={dispatch} />
              </Card>
              <ConfirmButton
                variant="secondary"
                className="order-4 w-full"
                confirmLabel="End the shift now? Click again"
                onConfirm={() => dispatch({ type: 'endShift', now: Date.now() })}
              >
                End shift
              </ConfirmButton>
            </>
          )}
          <div className="order-6">
            <SettingsPanel state={state} dispatch={dispatch} />
          </div>
        </div>
      </div>

      {running && (
        <div
          className="fixed inset-x-0 bottom-0 z-20 border-t border-amber-300 bg-amber-50/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden dark:border-amber-800 dark:bg-amber-950/95"
          role="region"
          aria-label="Running break"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-amber-800 dark:text-amber-300">{KIND_LABEL[running.kind]} break</p>
              <p className="text-2xl font-semibold tabular-nums">{fmtDuration(breakDuration(running, now))}</p>
            </div>
            <Button variant="primary" className="px-6 py-3" onClick={() => dispatch({ type: 'stopBreak', now: Date.now() })}>
              End break
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
