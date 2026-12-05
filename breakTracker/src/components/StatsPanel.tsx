import type { ShiftSummary } from '../lib/calc'
import { fmtClock, fmtDateTime, fmtDuration, secToHm } from '../lib/format'
import type { Settings } from '../lib/types'
import { Card } from './ui'

function Meter({ value, max, tone }: { value: number; max: number; tone: 'teal' | 'amber' | 'red' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 100
  const color = { teal: 'bg-teal-600', amber: 'bg-amber-500', red: 'bg-red-600' }[tone]
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden>
      <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

function BudgetCard({ label, left, used, budgetSec }: { label: string; left: number; used: number; budgetSec: number }) {
  const over = left < 0
  const low = !over && left < 5 * 60 * 1000
  return (
    <Card>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label} left</p>
      <p
        data-testid={`${label.split(' ')[0].toLowerCase()}-left`}
        className={`my-1 text-3xl font-semibold tabular-nums ${over ? 'text-red-600 dark:text-red-400' : low ? 'text-amber-600 dark:text-amber-400' : ''}`}
      >
        {fmtDuration(left)}
      </p>
      <Meter value={used} max={budgetSec * 1000} tone={over ? 'red' : low ? 'amber' : 'teal'} />
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Used: <span className="tabular-nums">{fmtDuration(used)}</span> /{' '}
        <span className="tabular-nums">{fmtDuration(budgetSec * 1000)}</span>
        {over && <span className="font-medium text-red-600 dark:text-red-400"> – over the limit</span>}
      </p>
    </Card>
  )
}

export function StatsPanel({ summary, settings, shiftStart }: { summary: ShiftSummary; settings: Settings; shiftStart: number }) {
  const target = settings.targetActiveSec * 1000
  const done = summary.activeLeft <= 0
  return (
    <div className="grid gap-3">
      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-slate-500 dark:text-slate-400">Active time</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Shift started: <span className="tabular-nums">{fmtDateTime(shiftStart)}</span>
          </p>
        </div>
        <p data-testid="active" className="my-1 text-4xl font-semibold tabular-nums sm:text-5xl">
          {fmtDuration(summary.active)}
        </p>
        <Meter value={summary.active} max={target} tone="teal" />
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-slate-500 dark:text-slate-400">
              {done ? 'Above target' : `Still needed (target ${secToHm(settings.targetActiveSec)})`}
            </p>
            <p data-testid="active-left" className={`text-xl font-semibold tabular-nums ${done ? 'text-teal-700 dark:text-teal-400' : ''}`}>
              {fmtDuration(Math.abs(summary.activeLeft))}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Expected end*</p>
            <p className="text-xl font-semibold tabular-nums">
              {summary.projectedEnd !== null ? fmtClock(summary.projectedEnd) : '–'}
            </p>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          * If you also take all remaining paid and unpaid break time. Elapsed since shift start:{' '}
          <span className="tabular-nums">{fmtDuration(summary.elapsed)}</span>
        </p>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <BudgetCard label="Paid break" left={summary.paidLeft} used={summary.paidUsed} budgetSec={settings.paidBudgetSec} />
        <BudgetCard label="Unpaid break" left={summary.unpaidLeft} used={summary.unpaidUsed} budgetSec={settings.unpaidSec} />
      </div>
    </div>
  )
}
