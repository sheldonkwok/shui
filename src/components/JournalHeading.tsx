import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { notebook } from "../styles/notebook.ts";
import { colors } from "../styles/palette.ts";
import { PencilLine } from "./PencilLine.tsx";

const row = cva("flex items-end justify-between h-10 pl-[51px] pr-[18px] pb-1 box-border");
const heading = cva("m-0 inline-flex flex-col");
const label = cva([notebook.pencil, "text-[23px] font-semibold"]);
const underline = cva("w-[60px]");

interface JournalHeadingProps {
  children: string;
  /** Controls on the right of the heading, such as an add button. */
  action?: ReactNode;
}

/** A section heading jotted in pencil with a squiggle under it. */
export function JournalHeading({ children, action }: JournalHeadingProps) {
  return (
    <div className={row()}>
      <h2 className={heading()}>
        <span className={label()}>{children}</span>
        <PencilLine
          color={colors.pencilLine}
          width={60}
          step={10}
          amp={1.2}
          strokeWidth={1.5}
          className={underline()}
        />
      </h2>
      {action}
    </div>
  );
}
