export function Loader({ label = 'Loading world' }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border border-white/10" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan" style={{ animationDuration: '0.9s' }} />
          <div className="absolute inset-3 animate-spin rounded-full border border-transparent border-b-gold" style={{ animationDuration: '1.6s', animationDirection: 'reverse' }} />
        </div>
        <div className="hud-label">{label}<span className="anim-blink">_</span></div>
      </div>
    </div>
  )
}
