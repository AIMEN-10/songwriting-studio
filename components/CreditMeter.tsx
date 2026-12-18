export default function CreditMeter({
  credits,
  tone = "light",
}: {
  credits: number;
  tone?: "light" | "dark";
}) {
  const segments = 10;
  const filled = Math.max(0, Math.min(credits, segments));
  const off = tone === "dark" ? "bg-white/20" : "bg-line";
  const sub = tone === "dark" ? "text-white/60" : "text-ink-soft";

  return (
    <div className="flex items-center gap-3" role="status" aria-label={`${credits} credits left`}>
      <div className="flex items-end gap-1" aria-hidden="true">
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className={`w-1.5 rounded-full transition-colors duration-300 ${
              i < filled ? "bg-amber" : off
            }`}
            style={{ height: `${10 + i * 2.5}px` }}
          />
        ))}
      </div>
      <span className="text-3xl font-semibold leading-none tabular-nums">
        {credits}
        <span className={`ml-1.5 text-sm font-normal ${sub}`}>credits left</span>
      </span>
    </div>
  );
}