import { useEffect, useReducer, useRef, useState } from 'react'
import { reducer, type Action } from '../lib/reducer'
import { loadState, parseState, saveState, STORAGE_KEY, type LoadResult } from '../lib/storage'

export type StorageStatus = 'ok' | 'unavailable' | 'corrupt' | 'saveFailed'

export function useAppState() {
  const [initial] = useState<LoadResult>(loadState)
  const [state, dispatch] = useReducer(reducer, initial.state)
  const [status, setStatus] = useState<StorageStatus>(
    initial.problem === 'none' ? 'ok' : initial.problem,
  )
  // Do not write until something changes, so a corrupt save is never overwritten on load.
  // State received from another tab is not written back either.
  const lastExternal = useRef(initial.state)

  useEffect(() => {
    if (state === lastExternal.current) return
    const ok = saveState(state)
    setStatus((s) => (ok ? (s === 'saveFailed' || s === 'corrupt' ? 'ok' : s) : 'saveFailed'))
  }, [state])

  // Pick up changes made in another open tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || e.newValue === null) return
      try {
        const parsed = parseState(JSON.parse(e.newValue))
        if (parsed) {
          lastExternal.current = parsed
          dispatch({ type: 'replace', state: parsed })
        }
      } catch {
        /* ignore */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { state, dispatch: dispatch as (a: Action) => void, status }
}
