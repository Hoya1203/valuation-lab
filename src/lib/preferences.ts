import { useCallback, useEffect, useRef, useState } from 'react'
import type { SetStateAction } from 'react'
import { api } from './api'

const pending = new Map<string, ReturnType<typeof setTimeout>>()

export function usePreference<T>(key: string, initial: T): [T, (value: SetStateAction<T>) => void] {
  const [value, setValue] = useState<T>(initial)
  const latest = useRef(value)
  const edited = useRef(false)
  useEffect(() => {
    let alive = true
    edited.current = false
    async function load() {
      try {
        const response = await api(`preferences/${encodeURIComponent(key)}`)
        if (!response.ok) return
        const saved = (await response.json()).value
        if (alive && !edited.current && saved !== null && typeof saved === typeof initial
          && Array.isArray(saved) === Array.isArray(initial)) {
          latest.current = saved
          setValue(saved)
        }
      } catch { /* Embedded analysis stays available when saving is unavailable. */ }
    }
    load()
    return () => { alive = false }
  }, [key])
  const change = useCallback((action: SetStateAction<T>) => {
    edited.current = true
    const next = typeof action === 'function' ? (action as (v: T) => T)(latest.current) : action
    latest.current = next
    setValue(next)
    clearTimeout(pending.get(key))
    pending.set(key, setTimeout(async () => {
      try {
        const response = await api(`preferences/${encodeURIComponent(key)}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: next }),
        })
        if (!response.ok) throw new Error('save')
      } catch { window.dispatchEvent(new Event('preference-save-error')) }
      pending.delete(key)
    }, 250))
  }, [key])
  return [value, change]
}
