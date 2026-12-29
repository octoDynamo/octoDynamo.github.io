import { icons, packFill, INK, shapes, type Pack } from "@/lib/art";

/** The drawing without its <svg>, so a scene can place it. */
export function PackArt({ shape, icon, color }: Pack) {
  const { rects, icon: at } = shapes[shape];
  const fill = packFill(color);
  return (
    <>
      {rects.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={fill[c as keyof typeof fill]} />
      ))}
      {icons[icon].flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "X" ? (
            <rect key={`${x}-${y}`} x={at[0] + x} y={at[1] + y} width={1} height={1} fill={INK} />
          ) : null,
        ),
      )}
    </>
  );
}

export function Sprite({ className, ...pack }: Pack & { className?: string }) {
  return (
    <svg viewBox="0 0 16 20" shapeRendering="crispEdges" aria-hidden className={className}>
      <PackArt {...pack} />
    </svg>
  );
}
