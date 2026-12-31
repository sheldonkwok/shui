"use client";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { frames, press } from "../../styles/notebook.ts";

const toggle = cva(
  [
    frames.cream,
    press,
    "h-10 min-w-[52px] p-0 box-border shrink-0 flex items-center justify-center bg-transparent",
  ],
  {
    variants: {
      tone: { tan: frames.onTan, slate: frames.onSlate },
    },
    defaultVariants: { tone: "tan" },
  },
);

type ToggleProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggle>;

export function Toggle({ className, tone, ...props }: ToggleProps) {
  return <TogglePrimitive.Root className={toggle({ tone, className })} {...props} />;
}
