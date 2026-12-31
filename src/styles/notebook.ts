import { cls } from "./palette.ts";

const type = "font-[Shui,monospace] font-normal";
const body = `${type} text-[20px] leading-6`;

export const notebook = {
  body,
  ink: `${body} ${cls.textPrimaryGreen}`,
  title: `${type} text-[30px] leading-9 ${cls.textPrimaryGreen}`,
  pencil: `${body} whitespace-nowrap ${cls.textPencil}`,
  error: `${body} m-0 text-red-700`,
  ruled: `box-border border-0 border-b border-solid ${cls.borderRule}`,
  ruledActive: `box-border border-0 border-b-2 border-solid ${cls.borderBPrimaryGreen}`,
};

const frame = "border border-solid border-transparent [image-rendering:pixelated]";

export const frames = {
  paper: `${frame} [border-image:url(/pixel/frame-paper.png)_10_fill/10px_stretch]`,
  cream: `${frame} [border-image:url(/pixel/frame-cream.png)_10_fill/10px_stretch]`,
  blue: `${frame} [border-image:url(/pixel/frame-blue.png)_10_fill/10px_stretch]`,
  green: `${frame} [border-image:url(/pixel/frame-green.png)_10_fill/10px_stretch]`,
  note: `${frame} [border-image:url(/pixel/frame-note.png)_8_14_14_4_fill/8px_14px_14px_4px_stretch]`,
  onTan: "data-[state=on]:[border-image:url(/pixel/frame-tan.png)_10_fill/10px_stretch]",
  onSlate: "data-[state=on]:[border-image:url(/pixel/frame-slate.png)_10_fill/10px_stretch]",
};

export const press =
  "cursor-pointer hover:brightness-95 active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:translate-y-0";
