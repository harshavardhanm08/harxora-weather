import type { IconKind } from '../lib/types';

interface Props {
  kind: IconKind;
  size?: number;
  title?: string;
}

const sun = (
  <>
    <circle cx="24" cy="24" r="9" fill="#fbbf24" />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i * Math.PI) / 4;
      const x1 = 24 + Math.cos(a) * 13, y1 = 24 + Math.sin(a) * 13;
      const x2 = 24 + Math.cos(a) * 17, y2 = 24 + Math.sin(a) * 17;
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />;
    })}
  </>
);

const moon = <path d="M33 30.5A13 13 0 1 1 17.5 15 10.5 10.5 0 0 0 33 30.5Z" fill="#c4b5fd" />;

const cloud = (fill = '#dbe7fb', dy = 0) => (
  <path
    transform={`translate(0 ${dy})`}
    d="M14 36a8 8 0 0 1-.6-15.96A11 11 0 0 1 34.8 17 8.5 8.5 0 0 1 34 36Z"
    fill={fill}
  />
);

const drops = (n: number, color = '#38bdf8') =>
  Array.from({ length: n }).map((_, i) => (
    <line key={i} x1={16 + i * 8} y1="39" x2={14 + i * 8} y2="45" stroke={color} strokeWidth="3" strokeLinecap="round" />
  ));

const flakes = (
  <>
    {[[16, 42], [24, 45], [32, 42]].map(([cx, cy]) => (
      <g key={`${cx}-${cy}`} stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round">
        <line x1={cx - 3} y1={cy} x2={cx + 3} y2={cy} />
        <line x1={cx} y1={cy - 3} x2={cx} y2={cy + 3} />
        <line x1={cx - 2.2} y1={cy - 2.2} x2={cx + 2.2} y2={cy + 2.2} />
        <line x1={cx - 2.2} y1={cy + 2.2} x2={cx + 2.2} y2={cy - 2.2} />
      </g>
    ))}
  </>
);

const bolt = <path d="M26 34 18 46h6l-3 8 10-13h-6.5L28 34Z" fill="#facc15" />;

function art(kind: IconKind) {
  switch (kind) {
    case 'sun': return sun;
    case 'moon': return moon;
    case 'partly': return (<><g transform="translate(-7 -7) scale(0.78)">{sun}</g>{cloud('#eef4ff', 6)}</>);
    case 'partly-night': return (<><g transform="translate(-6 -8) scale(0.8)">{moon}</g>{cloud('#dbe7fb', 6)}</>);
    case 'cloud': return (<>{cloud('#aebfdd', -4)}{cloud('#e8eefc', 5)}</>);
    case 'fog': return (<>{cloud('#dbe7fb', -6)}{[38, 43].map((y) => (<line key={y} x1="12" y1={y} x2="36" y2={y} stroke="#94a3c4" strokeWidth="3" strokeLinecap="round" />))}</>);
    case 'drizzle': return (<>{cloud('#e8eefc', -5)}{drops(3, '#7dd3fc')}</>);
    case 'rain': return (<>{cloud('#dbe7fb', -5)}{drops(3)}</>);
    case 'snow': return (<>{cloud('#eef4ff', -6)}{flakes}</>);
    case 'thunder': return (<>{cloud('#c3cfe8', -6)}{bolt}</>);
    case 'hail': return (<>{cloud('#c3cfe8', -6)}{bolt}<circle cx="15" cy="44" r="2.4" fill="#e0f2fe" /><circle cx="35" cy="44" r="2.4" fill="#e0f2fe" /></>);
  }
}

export default function WeatherIcon({ kind, size = 40, title }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 56" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title} focusable="false">
      {art(kind)}
    </svg>
  );
}
