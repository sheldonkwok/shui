import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { notebook } from "../styles/notebook.ts";

const row = cva([
  notebook.ruled,
  "flex items-end justify-between h-[46px] pl-[51px] pr-[18px] pb-1.5 box-border",
]);
const heading = cva([notebook.pencil, "m-0 text-[23px] font-semibold"]);

interface JournalHeadingProps {
  children: string;
  action?: ReactNode;
}

export function JournalHeading({ children, action }: JournalHeadingProps) {
  return (
    <div className={row()}>
      <h2 className={heading()}>{children}</h2>
      {action}
    </div>
  );
}
