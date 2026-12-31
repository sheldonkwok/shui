import type { PixelSprite } from "./pixel-sprite.ts";

export const DROP: PixelSprite = {
  palette: { A: "#1f4a78", B: "#357abd", C: "#6d94c5", D: "#b9d3ef" },
  rows: [
    "................",
    ".......AA.......",
    ".......AA.......",
    "......ABBA......",
    "......ABBA......",
    ".....ABCCBA.....",
    ".....ABCCBA.....",
    "....ABCCCCBA....",
    "....ABCCCCBA....",
    "...ABDCCCCCBA...",
    "...ABDCCCCCBA...",
    "...ABDDCCCCBA...",
    "...ABCDDCCCBA...",
    "....ABCCCCBA....",
    ".....ABBBBA.....",
    "......AAAA......",
  ],
};

export const SPROUT: PixelSprite = {
  palette: { A: "#173f22", B: "#4f9a45", C: "#86bf63", D: "#357a39", E: "#9a6a3c", F: "#d8b88b" },
  rows: [
    "................",
    "..........AAAA..",
    "..AAA....ABBCA..",
    ".ACBBA..ABBCCA..",
    ".ACBBBAABBCDA...",
    ".ADCBBBABDDDA...",
    "..ADDBBADDDA....",
    "...AADBADAA.....",
    ".....AADA.......",
    ".......BA.......",
    ".......BA.......",
    ".......BA.......",
    "....AAAABAAA....",
    "...AEEFEEFEEA...",
    "..AEEEEFEEEEFA..",
    "..AAAAAAAAAAAA..",
  ],
};

export const LOOP: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: [
    "................",
    ".....AAAAA......",
    "...AAAAAAAAA..A.",
    "..AAA.....AAAAA.",
    "..AA.......AAAA.",
    ".AA.......AAAAA.",
    ".AA.............",
    "................",
    "................",
    ".............AA.",
    ".AAAAA.......AA.",
    ".AAAA.......AA..",
    ".AAAAA.....AAA..",
    ".A..AAAAAAAAA...",
    "......AAAAA.....",
    "................",
  ],
};

export const TIMER: PixelSprite = {
  palette: { A: "#2d5f3f", B: "#fffdf6" },
  rows: [
    ".....AAAAAA.....",
    "......AAAA......",
    ".......AA.......",
    "....AAAAAAAA....",
    "...ABBBBBBBBA...",
    "..ABBBBAABBBBA..",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAAAAABBA.",
    ".ABBBBBAAAAABBA.",
    ".ABBBBBBBBBBBBA.",
    "..ABBBBBBBBBBA..",
    "...ABBBBBBBBA...",
    "....AAAAAAAA....",
    "................",
  ],
};

export const UP: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: ["....AA....", "...AAAA...", "..AAAAAA..", ".AAAAAAAA."],
};

export const DOWN: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: [".AAAAAAAA.", "..AAAAAA..", "...AAAA...", "....AA...."],
};

export const CROSS: PixelSprite = {
  palette: { A: "#8a8f94" },
  rows: ["AA....AA", "AAA..AAA", ".AAAAAA.", "..AAAA..", "..AAAA..", ".AAAAAA.", "AAA..AAA", "AA....AA"],
};

export const PLUS: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: ["...AA...", "...AA...", "...AA...", "AAAAAAAA", "AAAAAAAA", "...AA...", "...AA...", "...AA..."],
};

export const BOX: PixelSprite = {
  palette: { A: "#6c757d" },
  rows: [
    "............",
    "............",
    ".AAAAAAAAAA.",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    "A..........A",
    ".AAAAAAAAAA.",
  ],
};

export const BOX_CHECKED: PixelSprite = {
  palette: { A: "#2d5f3f", B: "#6c757d" },
  rows: [
    "..............",
    ".............A",
    ".BBBBBBBBBB.AA",
    "B..........AA.",
    "B.........AA..",
    "B........AAB..",
    "B.......AA.B..",
    "B..A...AA..B..",
    "B..AA.AA...B..",
    "B...AAA....B..",
    "B....A.....B..",
    "B..........B..",
    "B..........B..",
    ".BBBBBBBBBB...",
  ],
};

export const DROP_WHITE: PixelSprite = {
  palette: { A: "#1f4a78", B: "#dcebfa", C: "#ffffff", D: "#b9d3ef" },
  rows: [
    "................",
    ".......AA.......",
    ".......AA.......",
    "......ABBA......",
    "......ABBA......",
    ".....ABCCBA.....",
    ".....ABCCBA.....",
    "....ABCCCCBA....",
    "....ABCCCCBA....",
    "...ABDCCCCCBA...",
    "...ABDCCCCCBA...",
    "...ABDDCCCCBA...",
    "...ABCDDCCCBA...",
    "....ABCCCCBA....",
    ".....ABBBBA.....",
    "......AAAA......",
  ],
};

export const BACK: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: ["....A...", "...AA...", "..AAA...", ".AAAAAAA", ".AAAAAAA", "..AAA...", "...AA...", "....A..."],
};

export const PREVIOUS: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: ["...A", "..AA", ".AAA", "AAAA", "AAAA", ".AAA", "..AA", "...A"],
};

export const NEXT: PixelSprite = {
  palette: { A: "#2d5f3f" },
  rows: ["A...", "AA..", "AAA.", "AAAA", "AAAA", "AAA.", "AA..", "A..."],
};

export const CALENDAR: PixelSprite = {
  palette: { A: "#2d5f3f", B: "#fffdf6", C: "#7aa35f" },
  rows: [
    "................",
    "...AA......AA...",
    "...AA......AA...",
    ".AAAAAAAAAAAAAA.",
    ".ACCCCCCCCCCCCA.",
    ".ACCCCCCCCCCCCA.",
    ".AAAAAAAAAAAAAA.",
    ".ABBBBBBBBBBBBA.",
    ".ABAABBAABBAABA.",
    ".ABAABBAABBAABA.",
    ".ABBBBBBBBBBBBA.",
    ".ABAABBAABBBBBA.",
    ".ABAABBAABBBBBA.",
    ".ABBBBBBBBBBBBA.",
    ".AAAAAAAAAAAAAA.",
    "................",
  ],
};

export const CLOCK: PixelSprite = {
  palette: { A: "#2d5f3f", B: "#fffdf6" },
  rows: [
    "................",
    ".....AAAAAA.....",
    "...AABBBBBBAA...",
    "..ABBBBAABBBBA..",
    "..ABBBBAABBBBA..",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAABBBBBA.",
    ".ABBBBBAAAAABBA.",
    ".ABBBBBAAAAABBA.",
    ".ABBBBBBBBBBBBA.",
    "..ABBBBBBBBBBA..",
    "..ABBBBBBBBBBA..",
    "...AABBBBBBAA...",
    ".....AAAAAA.....",
    "................",
  ],
};

export const POT: PixelSprite = {
  palette: { A: "#5a2716", B: "#c4673a", C: "#df8a55", D: "#9a4527", E: "#3b261b" },
  rows: [
    "................",
    "..AAAAAAAAAAAA..",
    ".AEEEEEEEEEEEEA.",
    ".ACCCCBBBBBBDDA.",
    ".ACCBBBBBBBBDDA.",
    ".AAAAAAAAAAAAAA.",
    "..ADDDDDDDDDDA..",
    "..ACCBBBBBBDDA..",
    "..ACCBBBBBBDDA..",
    "..ACCBBBBBBDDA..",
    "...ACBBBBBDDA...",
    "...ACBBBBBDDA...",
    "...ACBBBBBDDA...",
    "...AACBBBDDAA...",
    "....AAAAAAAA....",
    "................",
  ],
};

export const TRASH: PixelSprite = {
  palette: { A: "#b91c1c", B: "#fbf1dd" },
  rows: [
    "................",
    ".....AAAAAA.....",
    ".....A....A.....",
    ".AAAAAAAAAAAAAA.",
    ".AAAAAAAAAAAAAA.",
    "................",
    "..AAAAAAAAAAAA..",
    "..ABBABBBBABBA..",
    "..ABBABBBBABBA..",
    "..ABBABBBBABBA..",
    "..ABBABBBBABBA..",
    "..ABBABBBBABBA..",
    "..ABBABBBBABBA..",
    "..ABBBBBBBBBBA..",
    "..AAAAAAAAAAAA..",
    "................",
  ],
};
