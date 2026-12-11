import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { NavCtx, type Nav, type Screen } from './nav'
import { useStore } from './state/store'
import { Backdrop } from './scenes/Backdrop'
import { Loader } from './ui/Loader'
import { screen as screenVariants } from './ui/motion'
import { SettingsModal } from './ui/SettingsModal'
import { ExitModal } from './ui/ExitModal'
import { ErrorBoundary } from './ui/ErrorBoundary'
import type { NexusMood } from './scenes/NexusScene'

const Intro = lazy(() => import('./screens/Intro'))
const Entry = lazy(() => import('./screens/Entry'))
const Welcome = lazy(() => import('./screens/Welcome'))
const Dashboard = lazy(() => import('./screens/Dashboard'))
const WorldScreen = lazy(() => import('./screens/WorldScreen'))
const Achievements = lazy(() => import('./screens/Achievements'))
const Certificate = lazy(() => import('./screens/Certificate'))
const Farewell = lazy(() => import('./screens/Farewell'))
const Goodbye = lazy(() => import('./screens/Goodbye'))

const MOOD: Partial<Record<Screen['name'], NexusMood>> = {
  entry: 'entry', welcome: 'entry', dashboard: 'dashboard', achievements: 'dashboard', certificate: 'farewell', farewell: 'farewell', goodbye: 'farewell', world: 'world',
}

export default function App() {
  const { profile, settings } = useStore()
  const [screen, setScreen] = useState<Screen>(() => (profile ? { name: 'dashboard' } : { name: 'intro' }))
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)

  const go = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo({ top: 0 })
  }, [])

  // Guard: screens that require a signed-in student
  useEffect(() => {
    const needsProfile = !['intro', 'entry', 'goodbye'].includes(screen.name)
    if (needsProfile && !profile) setScreen({ name: 'entry' })
  }, [screen, profile])

  const nav = useMemo<Nav>(() => ({ go, screen, openSettings: () => setSettingsOpen(true), requestExit: () => setExitOpen(true) }), [go, screen])
  const mood = MOOD[screen.name] ?? 'entry'
  const key = screen.name === 'world' ? `world-${screen.id}` : screen.name

  return (
    <NavCtx.Provider value={nav}>
      {screen.name !== 'intro' && <Backdrop quality={settings.quality} mood={mood} paused={screen.name === 'world'} />}
      <div className="vignette" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-black focus:px-4 focus:py-2">Skip to content</a>
      <main id="main" className="relative z-10 min-h-dvh">
        <ErrorBoundary inline>
          <Suspense fallback={<Loader label={screen.name === 'world' ? 'Entering world' : 'Loading'} />}>
            <AnimatePresence mode="wait">
              <motion.div key={key} variants={screenVariants} initial="initial" animate="animate" exit="exit" className="min-h-dvh">
                {screen.name === 'intro' && <Intro onDone={() => go(profile ? { name: 'dashboard' } : { name: 'entry' })} />}
                {screen.name === 'entry' && <Entry />}
                {screen.name === 'welcome' && profile && <Welcome returning={screen.returning} />}
                {screen.name === 'dashboard' && profile && <Dashboard />}
                {screen.name === 'world' && profile && <WorldScreen worldId={screen.id} initialLevel={screen.level} />}
                {screen.name === 'achievements' && profile && <Achievements />}
                {screen.name === 'certificate' && profile && <Certificate />}
                {screen.name === 'farewell' && profile && <Farewell />}
                {screen.name === 'goodbye' && <Goodbye name={screen.name2} />}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </main>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ExitModal open={exitOpen} onClose={() => setExitOpen(false)} />
      {settings.quality !== 'low' && <div className="grain" aria-hidden />}
    </NavCtx.Provider>
  )
}
