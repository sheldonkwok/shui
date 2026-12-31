// Shared class strings for the field-journal look: dot-grid paper, handwritten
// ink and pencil, and the page-stack shadow. Literals so Tailwind's scanner sees them.
export const notebook = {
  // Plant names and other things you'd write in ink.
  ink: "font-[Kalam,cursive] font-normal text-[#2d5f3f]",
  // Dates, counters and headings jotted in pencil.
  pencil: "font-[Caveat,cursive] font-medium text-[#6c757d] leading-none whitespace-nowrap",
  // Dot-grid paper, one dot every 23px (half a 46px row).
  dotGrid:
    "bg-[radial-gradient(circle,#d9ccb7_1px,transparent_1.4px)] [background-size:23px_23px] [background-position:11px_11px]",
  // Two sheets peeking out under the page.
  pageStack:
    "shadow-[0_1px_2px_rgba(30,63,43,0.12),3px_3px_0_-1px_#f6eedf,3px_3px_1px_-1px_rgba(30,63,43,0.12),6px_6px_0_-2px_#efe3cf,6px_6px_1px_-2px_rgba(30,63,43,0.14)]",
};
