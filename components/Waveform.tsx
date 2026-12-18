"use client";

export default function Waveform({
  active = false,
  bars = 56,
  tone = "dark",
}: {
  active?: boolean;
  bars?: number;
  tone?: "dark" | "light";
}) {
  const idle = tone === "dark" ? "bg-white/25" : "bg-line";

  return (
    <div className="flex h-full w-full items-end gap-[3px]" aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => {
        const h = 0.18 + 0.82 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21));
        const style = {
          "--h": h.toFixed(2),
          "--d": `${(0.7 + (i % 7) * 0.12).toFixed(2)}s`,
          "--delay": `${(-(i % 9) * 0.15).toFixed(2)}s`,
        } as React.CSSProperties;

        return (
          <span
            key={i}
            style={style}
            className={`eq-bar h-full flex-1 rounded-full ${active ? "eq-live bg-pink" : idle}`}
          />
        );
      })}
    </div>
  );
}