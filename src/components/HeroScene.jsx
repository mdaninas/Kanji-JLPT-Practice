const PETALS = 6;

function Lantern({ cord }) {
  return (
    <span className="heroLantern">
      <svg viewBox={`0 0 80 ${cord + 118}`}>
        <path d={`M40 0v${cord}`} stroke="#3a2115" strokeWidth="2" />
        <g transform={`translate(0 ${cord})`}>
          <ellipse cx="40" cy="50" rx="36" ry="42" fill="url(#lanternPaper)" />
          <path
            d="M9 28q31 9 62 0M4 42q36 10 72 0M4 57q36 10 72 0M9 72q31 9 62 0"
            fill="none"
            stroke="#8f2a17"
            strokeWidth="1.5"
            opacity=".55"
          />
          <path d="M22 4h36v9H22zM22 88h36v9H22z" fill="#2a1710" />
          <path d="M40 97v20" stroke="#b02d1a" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
}

/** Lantern light and drifting petals in front of the Mount Fuji painting. */
export function HeroScene() {
  return (
    <div aria-hidden="true">
      <Lantern cord={70} />
      <Lantern cord={52} />
      <Lantern cord={150} />
      {Array.from({ length: PETALS }, (_, index) => <span className="petal" key={index} />)}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <radialGradient id="lanternPaper" cy=".55">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset=".5" stopColor="#ffbd5c" />
          <stop offset="1" stopColor="#d9482c" />
        </radialGradient>
      </svg>
    </div>
  );
}
