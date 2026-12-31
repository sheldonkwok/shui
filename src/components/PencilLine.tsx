import { cva } from "class-variance-authority";

const line = cva("block w-full h-1.5");

/** Builds a gentle wave across `width` user units, alternating crests every `step`. */
function wavePath(width: number, step: number, amp: number) {
  let d = "M0 3";
  for (let x = 0, up = true; x < width; x += step, up = !up) {
    d += ` Q${x + step / 2} ${up ? 3 - amp : 3 + amp} ${x + step} 3`;
  }
  return d;
}

interface PencilLineProps {
  /** Stroke colour. */
  color: string;
  width?: number;
  step?: number;
  amp?: number;
  strokeWidth?: number;
  className?: string;
}

/** A hand-drawn wavy underline that stretches to its container's width. */
export function PencilLine({
  color,
  width = 240,
  step = 12,
  amp = 1.6,
  strokeWidth = 2,
  className,
}: PencilLineProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} 6`}
      preserveAspectRatio="none"
      className={line({ className })}
    >
      <path
        d={wavePath(width, step, amp)}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
