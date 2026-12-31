const rule =
  "relative before:content-[''] before:absolute before:bottom-0 before:left-[30px] before:right-5 before:pointer-events-none";

export const notebook = {
  ink: "font-[Kalam,cursive] font-normal text-[#2d5f3f]",
  pencil: "font-[Caveat,cursive] font-medium text-[#6c757d] leading-none whitespace-nowrap",
  ruled: `${rule} before:h-px before:bg-[#e9dfcd]`,
  ruledActive: `${rule} before:h-0.5 before:bg-[#2d5f3f]`,
  pageStack:
    "shadow-[0_1px_2px_rgba(30,63,43,0.12),3px_3px_0_-1px_#f6eedf,3px_3px_1px_-1px_rgba(30,63,43,0.12),6px_6px_0_-2px_#efe3cf,6px_6px_1px_-2px_rgba(30,63,43,0.14)]",
};
