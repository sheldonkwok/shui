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

export function toRuns(sprite: PixelSprite): Run[] {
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
