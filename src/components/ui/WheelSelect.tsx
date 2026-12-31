"use client";

import { cva } from "class-variance-authority";
import * as React from "react";
import { frames, notebook } from "../../styles/notebook.ts";
import { DOWN, UP } from "../icon-sprites.ts";
import { PixelIcon } from "../PixelIcon.tsx";

const ITEM_HEIGHT = 24;

const box = cva([frames.cream, "relative w-10 h-14 shrink-0 box-border"], {
  variants: { disabled: { true: "opacity-40", false: "" } },
});
const wheel = cva(
  [
    "h-full box-border py-[15px] overscroll-contain snap-y snap-mandatory",
    "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    "[mask-image:linear-gradient(transparent_13px,black_13px,black_calc(100%-13px),transparent_calc(100%-13px))]",
    "peer focus-visible:outline-none",
  ],
  {
    variants: {
      disabled: { true: "overflow-hidden cursor-not-allowed", false: "overflow-y-auto cursor-pointer" },
    },
  },
);
const wheelItem = cva([notebook.ink, "h-6 snap-center text-center select-none"]);
const focusRing = cva(
  "absolute -inset-0.5 pointer-events-none peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-[#1f4a78]",
);
const arrow = cva("absolute left-[9px] pointer-events-none", {
  variants: {
    side: { top: "top-1", bottom: "bottom-1" },
    spent: { true: "opacity-40", false: "" },
  },
});

interface WheelSelectProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  disabled?: boolean;
  label: string;
}

export function WheelSelect({ value, onChange, min, max, disabled = false, label }: WheelSelectProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (el && Math.round(el.scrollTop / ITEM_HEIGHT) !== value - min)
      el.scrollTop = (value - min) * ITEM_HEIGHT;
  }, [value, min]);

  return (
    <div className={box({ disabled })}>
      <div
        ref={ref}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-orientation="vertical"
        className={wheel({ disabled })}
        onScroll={(e) => {
          if (disabled) return;
          const next = clamp(min + Math.round(e.currentTarget.scrollTop / ITEM_HEIGHT));
          if (next !== value) onChange(next);
        }}
        onClick={(e) => {
          if (disabled) return;
          const { top, height } = e.currentTarget.getBoundingClientRect();
          onChange(clamp(value + (e.clientY < top + height / 2 ? 1 : -1)));
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const delta = { ArrowUp: -1, ArrowDown: 1, PageUp: -7, PageDown: 7 }[e.key];
          if (delta !== undefined) {
            e.preventDefault();
            onChange(clamp(value + delta));
          }
        }}
      >
        {options.map((n) => (
          <div key={n} role="option" tabIndex={-1} aria-selected={n === value} className={wheelItem()}>
            {n}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className={focusRing()} />
      <PixelIcon sprite={UP} scale={2} className={arrow({ side: "top", spent: value >= max })} />
      <PixelIcon sprite={DOWN} scale={2} className={arrow({ side: "bottom", spent: value <= min })} />
    </div>
  );
}
