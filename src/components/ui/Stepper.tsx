"use client";

import { cva } from "class-variance-authority";
import { frames, notebook } from "../../styles/notebook.ts";
import { DOWN, UP } from "../icon-sprites.ts";
import { PixelIcon } from "../PixelIcon.tsx";

const box = cva([frames.cream, "w-10 h-14 box-border flex flex-col items-stretch justify-between"]);
const step = cva(
  "h-[17px] p-0 flex items-center justify-center border-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
);
const number = cva([notebook.ink, "h-5 leading-5! text-center select-none"]);

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  disabled?: boolean;
  label: string;
}

export function Stepper({ value, onChange, min, max, disabled = false, label }: StepperProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled pair of buttons, not a form fieldset
    <div className={box()} role="group" aria-label={label}>
      <button
        type="button"
        className={step()}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="More days"
      >
        <PixelIcon sprite={UP} scale={2} />
      </button>
      <span className={number()} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={step()}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Fewer days"
      >
        <PixelIcon sprite={DOWN} scale={2} />
      </button>
    </div>
  );
}
