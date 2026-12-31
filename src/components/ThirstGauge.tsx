import { cva } from "class-variance-authority";
import { cls, colors } from "../styles/palette.ts";

const tube = cva(
  [
    cls.borderGaugeOutline,
    "w-[7px] h-[26px] box-border p-px border-[1.5px] border-t-0 rounded-b-[5px] flex flex-col justify-end overflow-hidden shrink-0",
  ],
  {
    variants: {
      hidden: { true: "invisible", false: "" },
    },
    defaultVariants: { hidden: false },
  },
);
const fill = cva("w-full rounded-b-[3px]");

interface ThirstGaugeProps {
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
