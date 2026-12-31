import { cva } from "class-variance-authority";
import { cls } from "../styles/palette.ts";

const column = cva(
  "absolute top-[22px] bottom-3 -left-[9px] w-[26px] flex flex-col flex-wrap gap-[15px] overflow-hidden z-[2] pointer-events-none",
);
const coil = cva("relative w-full h-2 shrink-0");
const hole = cva([
  cls.bgBindingHole,
  "absolute left-[15px] top-px w-[7px] h-[7px] rounded-full shadow-[inset_0_1px_1px_rgba(30,30,30,0.25)]",
]);
const wire = cva(
  "absolute left-0 top-px w-[21px] h-[5px] rounded-[3px] bg-[linear-gradient(#b7c0cb,#6f7b8a_60%,#3a4350)] shadow-[0_1px_1px_rgba(0,0,0,0.2)]",
);

const COILS = Array.from({ length: 60 }, (_, i) => i);

export function SpiralBinding() {
  return (
    <div className={column()} aria-hidden="true">
      {COILS.map((i) => (
        <div key={i} className={coil()}>
          <div className={hole()} />
          <div className={wire()} />
        </div>
      ))}
    </div>
  );
}
