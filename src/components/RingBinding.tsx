import { cva } from "class-variance-authority";

const rings = cva(
  "absolute -top-2.5 left-[round(down,calc((100%-round(down,calc(100%-10px),22px))/2),1px)] w-[round(down,calc(100%-10px),22px)] h-6 bg-[url(/pixel/rings.png)] bg-repeat-x [image-rendering:pixelated] pointer-events-none",
);

export function RingBinding() {
  return <div aria-hidden="true" className={rings()} />;
}
