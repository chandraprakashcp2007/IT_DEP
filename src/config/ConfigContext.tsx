import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { defaultConfig, loadConfig, type EventConfig } from './event'

const Ctx = createContext<EventConfig>(defaultConfig)

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [cfg, setCfg] = useState<EventConfig>(defaultConfig)
  useEffect(() => {
    let live = true
    loadConfig().then((c) => {
      if (!live) return
      setCfg(c)
      const r = document.documentElement.style
      r.setProperty('--color-cyan', c.colors.accent)
      r.setProperty('--color-violet', c.colors.accent2)
      r.setProperty('--color-gold', c.colors.gold)
    })
    return () => { live = false }
  }, [])
  return <Ctx.Provider value={cfg}>{children}</Ctx.Provider>
}

export const useConfig = () => useContext(Ctx)
