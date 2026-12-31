import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { notebook } from "../styles/notebook.ts";

const row = cva([notebook.ruled, "flex items-center justify-between h-[42px] pl-[22px]"]);
const heading = cva([notebook.pencil, "m-0"]);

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
