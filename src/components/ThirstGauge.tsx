import { cva } from "class-variance-authority";
import { cls, colors } from "../styles/palette.ts";

// A pencil-drawn test tube that fills with water from the bottom: open at the top, rounded below.
const tube = cva(
  [
    cls.borderGaugeOutline,
    "w-[7px] h-[26px] box-border p-px border-[1.5px] border-t-0 rounded-b-[5px] flex flex-col justify-end overflow-hidden shrink-0",
  ],
  {
    variants: {
      // Keeps the column so names still line up when a row has no gauge of its own.
      hidden: { true: "invisible", false: "" },
    },
    defaultVariants: { hidden: false },
  },
);
const fill = cva("w-full rounded-b-[3px]");

interface ThirstGaugeProps {
  /** Days elapsed over the average interval, 0–1. */
  ratio: number;
  hidden?: boolean;
}

export function ThirstGauge({ ratio, hidden = false }: ThirstGaugeProps) {
  return (
    <div className={tube({ hidden })} aria-hidden="true">
      <div
        className={fill()}
        style={{
          height: `${Math.max(ratio, 0.08) * 100}%`,
          background: `rgba(${colors.waterBlueRgb}, ${ratio || 0.15})`,
        }}
      />
    </div>
  );
}
