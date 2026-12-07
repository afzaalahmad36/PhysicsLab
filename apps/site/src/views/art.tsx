// Inline SVG for the home page: decorative, drawn on the dark instrument screen with its colour tokens.
export function HeroArt() {
  return (
    <svg className="heroArt" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      <path
        stroke="var(--screen-grid)"
        d="M0 150H320M0 110H320M0 70H320M0 30H320M40 0V180M120 0V180M200 0V180M280 0V180"
      />
      <path d="M14 150H306" stroke="var(--screen-ground)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M30 150Q120 -50 210 150"
        fill="none"
        stroke="var(--screen-ghost)"
        strokeWidth="2"
        strokeDasharray="2 5"
        strokeLinecap="round"
      />
      <path
        d="M30 150Q110 -10 190 150"
        fill="none"
        stroke="var(--screen-amber)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="132" cy="29" r="8" fill="var(--screen-bob)" />
      <g fill="none" strokeLinecap="round" strokeWidth="2">
        <path d="M254 22V120" stroke="var(--screen-label)" strokeDasharray="2 4" strokeWidth="1" />
        <path d="M254 22L292 112" stroke="var(--screen-mint)" strokeDasharray="6 4" />
        <path d="M254 22L222 114" stroke="var(--screen-amber)" strokeWidth="2.5" />
      </g>
      <circle cx="292" cy="112" r="9" fill="none" stroke="var(--screen-mint)" strokeWidth="2" />
      <circle cx="222" cy="114" r="9" fill="var(--screen-bob)" />
      <circle cx="254" cy="22" r="3.5" fill="var(--screen-label)" />
    </svg>
  );
}

export function ProjectileIcon() {
  return (
    <svg viewBox="0 0 160 70" aria-hidden="true" focusable="false">
      <path d="M0 60H160M0 40H160M0 20H160M40 0V70M80 0V70M120 0V70" stroke="var(--screen-grid)" />
      <path d="M8 60H152" stroke="var(--screen-ground)" strokeWidth="2.5" />
      <path d="M20 60Q70 -22 120 60" fill="none" stroke="var(--screen-amber)" strokeWidth="2.5" />
      <circle cx="70" cy="19" r="6" fill="var(--screen-bob)" />
    </svg>
  );
}

export function PendulumIcon() {
  return (
    <svg viewBox="0 0 160 70" aria-hidden="true" focusable="false">
      <path d="M0 60H160M0 40H160M0 20H160M40 0V70M80 0V70M120 0V70" stroke="var(--screen-grid)" />
      <path d="M80 6L108 52" stroke="var(--screen-mint)" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M80 6L56 54" stroke="var(--screen-amber)" strokeWidth="2.5" />
      <circle cx="108" cy="52" r="7" fill="none" stroke="var(--screen-mint)" strokeWidth="2" />
      <circle cx="56" cy="54" r="7" fill="var(--screen-bob)" />
      <circle cx="80" cy="6" r="3" fill="var(--screen-label)" />
    </svg>
  );
}
