import { cva } from "class-variance-authority";
import { LABEL_SCALE, METER, METER_LABELS } from "./meter-sprite.ts";
import { toRuns } from "./pixel-sprite.ts";

const meter = cva("block w-full h-full");

const SIZE = METER.rows.length;
const RUNS = toRuns(METER);
const LABELS = METER_LABELS.map(({ text, fill, pixels }) => ({
  text,
  fill,
  d: pixels.map(({ x, y }) => `M${x} ${y}h1v1h-1z`).join(""),
}));

export function Meter() {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Shui" className={meter()}>
      <g shapeRendering="crispEdges">
        {RUNS.map(({ x, y, w, fill }) => (
          <rect key={`${x},${y}`} x={x} y={y} width={w} height={1} fill={fill} />
        ))}
      </g>
      <g transform={`scale(${1 / LABEL_SCALE})`}>
        {LABELS.map(({ text, fill, d }) => (
          <path key={text} fill={fill} d={d} />
        ))}
      </g>
    </svg>
  );
}
