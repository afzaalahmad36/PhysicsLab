// Inline SVG for the home page. Decorative (hidden from screen readers), drawn with the colour tokens,
// no images. The glow is three strokes of one path, not a blur.
export function HeroArt() {
  return (
    <svg className="heroArt" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      <path
        stroke="var(--scene-line)"
        d="M0 150H320M0 110H320M0 70H320M0 30H320M40 0V180M120 0V180M200 0V180M280 0V180"
      />
      <g fill="none" stroke="var(--accent)" strokeLinecap="round">
        <path d="M20 150Q110 -10 200 150" strokeOpacity=".14" strokeWidth="12" />
        <path d="M20 150Q110 -10 200 150" strokeOpacity=".3" strokeWidth="6" />
        <path d="M20 150Q110 -10 200 150" strokeWidth="3" />
      </g>
      <circle cx="146" cy="32" r="9" fill="var(--accent)" />
      <circle cx="146" cy="32" r="14" fill="none" stroke="var(--warm)" strokeWidth="2" />
      <g strokeLinecap="round" fill="none">
        <path d="M240 28H270" stroke="var(--scene-text)" strokeWidth="3" />
        <path d="M255 28L230 118" stroke="#e6edf8" strokeWidth="2.5" />
        <path d="M255 28L280 118" stroke="var(--scene-text)" strokeWidth="2" strokeDasharray="4 4" />
      </g>
      <circle cx="230" cy="118" r="11" fill="var(--warm)" />
      <circle cx="280" cy="118" r="11" fill="none" stroke="var(--scene-text)" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M14 150H306" stroke="var(--scene-text)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ProjectileIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M4 32Q16 2 36 32" fill="none" stroke="var(--accent)" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="20" cy="9" r="4.5" fill="var(--warm)" />
    </svg>
  );
}

export function PendulumIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M20 4V8" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 8L11 30" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="11" cy="31" r="5" fill="var(--warm)" />
      <path d="M20 8L29 30" stroke="var(--muted)" strokeWidth="2" strokeDasharray="3 3" />
    </svg>
  );
}
