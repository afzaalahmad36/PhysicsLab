// Inline SVG for the home page: decorative, drawn on the midnight instrument screen with its colour tokens.
// The screen's glow is the element's CSS background (globals.css), painted once.

/** A trace and two fainter, wider copies under it: a glow without a blur filter. */
function Glow({ d, width }: { d: string; width: number }) {
  return (
    <g fill="none" stroke="var(--screen-trace)" strokeLinecap="round">
      <path d={d} strokeOpacity="0.12" strokeWidth={width * 4.5} />
      <path d={d} strokeOpacity="0.28" strokeWidth={width * 2.2} />
      <path d={d} strokeWidth={width} />
    </g>
  );
}

const grid = (width: number, height: number, step: number) => {
  let d = "";
  for (let x = 0; x <= width; x += step) d += `M${x} 0V${height}`;
  for (let y = 0; y <= height; y += step) d += `M0 ${y}H${width}`;
  return d;
};

export function HeroArt() {
  return (
    <svg className="heroArt" viewBox="0 0 480 280" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(480, 280, 40)} />
      <path d="M24 230H456" stroke="var(--screen-ground)" strokeWidth="3" strokeLinecap="round" />
      {/* A ball in flight: its whole path dotted, the part flown solid, and its velocity. */}
      <path
        d="M40 230Q180 -10 320 230"
        fill="none"
        stroke="var(--screen-alt)"
        strokeWidth="2"
        strokeDasharray="2 7"
        strokeLinecap="round"
        opacity="0.7"
      />
      <Glow d="M40 230Q110 110 138 121" width={3} />
      <g fill="none" stroke="var(--screen-alt)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M138 121L172 103" />
        <path d="M164 98L173 103L167 111" />
      </g>
      <circle cx="138" cy="121" r="9" fill="var(--screen-bob)" />
      <circle cx="138" cy="121" r="14" fill="none" stroke="var(--screen-trace)" strokeWidth="2" />
      {/* A pendulum: the vertical, its swing, the small-angle ghost (dashed) and the exact one. */}
      <path d="M400 40V214" stroke="var(--screen-label)" strokeWidth="1.5" strokeDasharray="2 5" opacity="0.6" />
      <path
        d="M343.8 179A150 150 0 0 0 456.2 179"
        fill="none"
        stroke="var(--screen-trace)"
        strokeWidth="2"
        strokeDasharray="1 7"
        strokeLinecap="round"
        opacity="0.55"
      />
      <g fill="none" stroke="var(--screen-alt)" strokeWidth="2">
        <path d="M400 40L353.6 182.7" strokeDasharray="5 5" strokeLinecap="round" />
        <circle cx="353.6" cy="182.7" r="12" strokeDasharray="3 3" />
      </g>
      <path d="M400 40L343.8 179" stroke="var(--screen-trace)" strokeWidth="3" strokeLinecap="round" />
      <path d="M400 90A50 50 0 0 1 381.3 86.4" fill="none" stroke="var(--screen-label)" strokeWidth="1.5" />
      <circle cx="400" cy="40" r="5" fill="var(--screen-label)" />
      <circle cx="343.8" cy="179" r="13" fill="var(--screen-bob)" />
    </svg>
  );
}

export function ProjectileIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <path d="M16 128H304" stroke="var(--screen-ground)" strokeWidth="3" strokeLinecap="round" />
      <Glow d="M36 128Q150 -40 264 128" width={3} />
      <circle cx="207" cy="64" r="8" fill="var(--screen-bob)" />
    </svg>
  );
}

export function SpringIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <path d="M40 40V112H296" fill="none" stroke="var(--screen-ground)" strokeWidth="3" strokeLinecap="round" />
      <path d="M200 40V132" stroke="var(--screen-label)" strokeWidth="1.2" strokeDasharray="2 5" opacity="0.6" />
      <path
        d="M40 90H56L66 74L86 106L106 74L126 106L146 74L166 106L186 74L196 90H212"
        fill="none"
        stroke="var(--screen-trace)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="212" y="68" width="44" height="44" fill="var(--screen-bob)" />
    </svg>
  );
}

export function RippleIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <g fill="none" strokeWidth="1.5">
        {[20, 40, 60, 80].map((r) => (
          <g key={r}>
            <circle cx="125" cy="75" r={r} stroke="var(--screen-trace)" opacity={1 - r / 110} />
            <circle cx="195" cy="75" r={r} stroke="var(--screen-alt)" opacity={1 - r / 110} />
          </g>
        ))}
      </g>
      <circle cx="125" cy="75" r="6" fill="var(--screen-bob)" />
      <circle cx="195" cy="75" r="6" fill="var(--screen-bob)" />
    </svg>
  );
}

export function WavesIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <path d="M24 75H296" stroke="var(--screen-label)" strokeWidth="1.2" strokeDasharray="2 5" opacity="0.6" />
      <path
        d="M24 75C56 15 88 15 120 75S184 135 216 75S264 15 296 75"
        fill="none"
        stroke="var(--screen-trace)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="120" cy="75" r="6" fill="var(--screen-bob)" />
      <circle cx="216" cy="75" r="6" fill="var(--screen-bob)" />
    </svg>
  );
}

export function PendulumIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <path d="M160 14V140" stroke="var(--screen-label)" strokeWidth="1.2" strokeDasharray="2 5" opacity="0.6" />
      <g fill="none" stroke="var(--screen-alt)" strokeWidth="2">
        <path d="M160 14L196 116" strokeDasharray="5 5" />
        <circle cx="196" cy="116" r="10" strokeDasharray="3 3" />
      </g>
      <path d="M160 14L118 113" stroke="var(--screen-trace)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="160" cy="14" r="4" fill="var(--screen-label)" />
      <circle cx="118" cy="113" r="11" fill="var(--screen-bob)" />
    </svg>
  );
}

export function CircuitIcon() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <path stroke="var(--screen-grid)" d={grid(320, 150, 32)} />
      <path
        d="M60 112V30H120M200 30H260V112H60"
        fill="none"
        stroke="var(--screen-label)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M120 30H132L138 14L150 46L162 14L174 46L186 14L192 30H200"
        fill="none"
        stroke="var(--screen-trace)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M44 74H76M52 88H68" stroke="var(--screen-alt)" strokeWidth="3" />
      <path d="M92 24L104 30L92 36Z" fill="var(--screen-bob)" />
    </svg>
  );
}
