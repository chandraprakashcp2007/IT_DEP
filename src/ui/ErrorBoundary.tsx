import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode; inline?: boolean }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error) { console.error('[Futureverse]', error) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className={`${this.props.inline ? 'relative min-h-[60vh]' : 'fixed inset-0'} z-50 grid place-items-center bg-[#04060d] p-6 text-center`}>
        <div className="max-w-md">
          <div className="hud-label mb-3">System notice</div>
          <h1 className="font-display text-2xl font-semibold text-white">Something glitched in the Futureverse.</h1>
          <p className="mt-3 text-sm text-mist/70">Your progress is saved on this device. Reload to continue right where you left off.</p>
          <button onClick={() => location.reload()} className="mt-6 rounded-xl border border-cyan/40 bg-cyan/10 px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-cyan/20">Reload experience</button>
        </div>
      </div>
    )
  }
}
