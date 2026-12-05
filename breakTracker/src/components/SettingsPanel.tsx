import { useRef, useState, type ChangeEvent } from 'react'
import { hmToSec, secToHm } from '../lib/format'
import type { Action } from '../lib/reducer'
import { parseState } from '../lib/storage'
import { DEFAULT_SETTINGS, type AppState } from '../lib/types'
import { Button, Card, ConfirmButton, inputClass } from './ui'

export function SettingsPanel({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const s = state.settings
  const [target, setTarget] = useState(secToHm(s.targetActiveSec))
  const [paid, setPaid] = useState(String(s.paidBudgetSec / 60))
  const [unpaid, setUnpaid] = useState(String(s.unpaidSec / 60))
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, setPending] = useState<AppState | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const saveSettings = () => {
    const t = hmToSec(target)
    const p = Number(paid)
    const u = Number(unpaid)
    if (!Number.isFinite(t) || t <= 0 || t > 24 * 3600)
      return setMsg({ ok: false, text: 'Target active time must look like 7:10 (hours:minutes).' })
    if (!Number.isInteger(p) || p < 0 || p > 600 || !Number.isInteger(u) || u < 0 || u > 600)
      return setMsg({ ok: false, text: 'Break minutes must be whole numbers from 0 to 600.' })
    dispatch({ type: 'updateSettings', settings: { targetActiveSec: t, paidBudgetSec: p * 60, unpaidSec: u * 60 } })
    setMsg({ ok: true, text: 'Settings saved.' })
  }

  const resetDefaults = () => {
    setTarget(secToHm(DEFAULT_SETTINGS.targetActiveSec))
    setPaid(String(DEFAULT_SETTINGS.paidBudgetSec / 60))
    setUnpaid(String(DEFAULT_SETTINGS.unpaidSec / 60))
    dispatch({ type: 'updateSettings', settings: { ...DEFAULT_SETTINGS } })
    setMsg({ ok: true, text: 'Defaults restored.' })
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const d = new Date()
    a.href = url
    a.download = `break-tracker-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg({ ok: true, text: 'Backup downloaded.' })
  }

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = parseState(JSON.parse(await file.text()))
      if (!parsed) return setMsg({ ok: false, text: 'This file is not a Break Tracker backup.' })
      setPending(parsed)
      setMsg(null)
    } catch {
      setMsg({ ok: false, text: 'The file could not be read.' })
    }
  }

  return (
    <Card title="Settings and backup">
      <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
        <label className="text-sm">
          Active target (h:mm)
          <input className={inputClass} value={target} onChange={(e) => setTarget(e.target.value)} />
        </label>
        <label className="text-sm">
          Paid break (minutes)
          <input className={inputClass} inputMode="numeric" value={paid} onChange={(e) => setPaid(e.target.value)} />
        </label>
        <label className="text-sm">
          Unpaid break (minutes)
          <input className={inputClass} inputMode="numeric" value={unpaid} onChange={(e) => setUnpaid(e.target.value)} />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" onClick={saveSettings}>
          Save settings
        </Button>
        <Button variant="ghost" onClick={resetDefaults}>
          Reset to 7:10 / 50 / 30
        </Button>
      </div>

      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Your data is stored only in this browser on this computer. Nothing is sent anywhere. Clearing browser data
          deletes it, so download a backup now and then.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={exportData}>Download backup</Button>
          <Button onClick={() => fileRef.current?.click()}>Restore from backup…</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
        </div>
        {pending && (
          <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-950/40">
            <p className="mb-2">
              The backup has {pending.shifts.length} shift(s). Restoring replaces everything currently saved here.
            </p>
            <div className="flex gap-2">
              <ConfirmButton
                onConfirm={() => {
                  dispatch({ type: 'replace', state: pending })
                  setTarget(secToHm(pending.settings.targetActiveSec))
                  setPaid(String(pending.settings.paidBudgetSec / 60))
                  setUnpaid(String(pending.settings.unpaidSec / 60))
                  setPending(null)
                  setMsg({ ok: true, text: 'Backup restored.' })
                }}
              >
                Replace my data
              </ConfirmButton>
              <Button variant="ghost" onClick={() => setPending(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
      <div role="status" aria-live="polite" className="min-h-6 pt-2 text-sm">
        {msg && <span className={msg.ok ? 'text-teal-700 dark:text-teal-400' : 'text-red-600 dark:text-red-400'}>{msg.text}</span>}
      </div>
    </Card>
  )
}
