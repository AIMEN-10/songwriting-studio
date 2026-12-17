export default function CreditMeter({ credits }: { credits: number }) {
  const segments = 10;
  const filled = Math.max(0, Math.min(credits, segments));

  return (
    <div className="flex items-center gap-3" role="status" aria-label={`${credits} credits left`}>
      <div className="flex items-end gap-1" aria-hidden="true">
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className={`w-1.5 rounded-full transition-colors duration-300 ${
              i < filled ? "bg-amber" : "bg-line"
            }`}
            style={{ height: `${10 + i * 2}px` }}
          />
        ))}
      </div>
      <span className="font-display text-2xl leading-none tabular-nums">
        {credits}
        <span className="ml-1 font-sans text-sm text-ink-soft">credits</span>
      </span>
    </div>
  );
}