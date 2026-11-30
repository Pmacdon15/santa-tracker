/** CSS-only snowfall. Positions are fixed per flake so the page stays static. */
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    size: 4 + Math.round(r(2) * 8),
    duration: `${(9 + r(3) * 14).toFixed(1)}s`,
    delay: `-${(r(4) * 20).toFixed(1)}s`,
    drift: `${Math.round((r(5) - 0.5) * 120)}px`,
    opacity: (0.4 + r(6) * 0.6).toFixed(2),
  };
});

export function Snow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {FLAKES.map((f) => (
        <span
          key={f.left}
          className="snowflake"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: f.duration,
              animationDelay: f.delay,
              "--drift": f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
