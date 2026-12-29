import { cashierArt } from "@/lib/art";

/** Says one line. A live AI cashier can later replace whoever chooses that line. */
export function Cashier({ line }: { line: string }) {
  return (
    <div className="cashier">
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden>
        {cashierArt.map(([fill, d], i) => <path key={i} fill={fill} d={d} />)}
      </svg>
      <p aria-live="polite">{line}</p>
    </div>
  );
}
