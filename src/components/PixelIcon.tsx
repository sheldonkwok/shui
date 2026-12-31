export interface PixelSprite {
  palette: Record<string, string>;
  rows: string[];
}

interface Run {
  x: number;
  y: number;
  w: number;
  fill: string;
}

const RUNS = new WeakMap<PixelSprite, Run[]>();

function toRuns(sprite: PixelSprite): Run[] {
  const cached = RUNS.get(sprite);
  if (cached) return cached;
  const runs: Run[] = [];
  sprite.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x]!;
      let w = 1;
      while (row[x + w] === key) w++;
      const fill = sprite.palette[key];
      if (fill) runs.push({ x, y, w, fill });
      x += w;
    }
  });
  RUNS.set(sprite, runs);
  return runs;
}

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
