export default function ScoreRing({ score = 0, size = 140 }) {
  const r = 52, c = 2 * Math.PI * r;
  const color = score >= 75 ? "var(--color-mint)" : score >= 50 ? "var(--color-amber)" : "var(--color-rose)";
  return (
    <div className="relative inline-block" style={{ width: size, height: size }} aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-extrabold">{score}</span>
        <span className="text-xs text-muted">of 100</span>
      </div>
    </div>
  );
}
