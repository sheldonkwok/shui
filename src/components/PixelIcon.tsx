import { type PixelSprite, toRuns } from "./pixel-sprite.ts";

interface PixelIconProps {
  sprite: PixelSprite;
  scale?: number;
  className?: string;
}

export function PixelIcon({ sprite, scale = 1, className }: PixelIconProps) {
  const width = sprite.rows[0]?.length ?? 0;
  const height = sprite.rows.length;
  return (
    <svg
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={`block shrink-0 ${className ?? ""}`}
    >
      {toRuns(sprite).map(({ x, y, w, fill }) => (
        <rect key={`${x},${y}`} x={x} y={y} width={w} height={1} fill={fill} />
      ))}
    </svg>
  );
}
