import type { Dictionary } from "@/content/dictionary";
import type { Line } from "@/lib/receipt";

export function Receipt({ lines, qr, d }: { lines: Line[]; qr: string[]; d: Dictionary }) {
  const path = qr
    .flatMap((bits, y) => [...bits].map((b, x) => (b === "1" ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return (
    <div className="roll">
      <div className="receipt">
        {lines.map((l, i) => (
          <div key={i} className={l.big ? "big" : undefined}>{l.text}</div>
        ))}
        <svg viewBox={`0 0 ${qr.length} ${qr.length}`} shapeRendering="crispEdges" role="img" aria-label={d.qr}>
          <path d={path} fill="#1b1433" />
        </svg>
        <div className="end">{d.receipt.scan}</div>
        <div className="end">{d.receipt.bye}</div>
      </div>
    </div>
  );
}
