import { cva } from "class-variance-authority";
import { cls } from "../styles/palette.ts";

const tube = cva([
  cls.borderGauge,
  cls.bgGauge,
  "w-2 h-[26px] box-border border-2 border-t-0 border-solid flex flex-col justify-end shrink-0",
]);
const fill = cva(["w-full", cls.bgWaterBlue]);

const PIXEL = 2;
const TUBE_PIXELS = 12;

interface ThirstGaugeProps {
  ratio: number;
}

export function ThirstGauge({ ratio }: ThirstGaugeProps) {
  return (
    <div className={tube()} aria-hidden="true">
      <div className={fill()} style={{ height: Math.max(1, Math.round(ratio * TUBE_PIXELS)) * PIXEL }} />
    </div>
  );
}
