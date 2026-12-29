// AMANA — Readiness ring (SVG donut with score in the middle).

export default function ReadinessRing({
  score,
  size = 120,
}: {
  score: number;
  size?: number;
}) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const color =
    score >= 80 ? '#16a34a' : score >= 60 ? '#d9a441' : '#dc2626';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Inventory completeness ${score}%`}>
      <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="11" className="stroke-slate-200 dark:stroke-slate-700" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="58" textAnchor="middle" className="fill-slate-900 font-bold dark:fill-white" fontSize="26">
        {score}
      </text>
      <text x="60" y="76" textAnchor="middle" className="fill-slate-500 font-medium dark:fill-slate-400" fontSize="11">
        / 100
      </text>
    </svg>
  );
}
