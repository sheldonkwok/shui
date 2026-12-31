import type { PixelSprite } from "./pixel-sprite.ts";

export const METER: PixelSprite = {
  palette: {
    K: "#0c0a0b",
    G: "#2e7d4d",
    D: "#1c6238",
    L: "#53ad6d",
    W: "#ffffff",
    S: "#d0d0d0",
    T: "#87878c",
    R: "#dd3333",
    M: "#4cb54e",
    B: "#1d88bc",
    P: "#f78f74",
  },
  rows: [
    "........................KKKKKKKKKKKKKKK.........................",
    ".....................KKKGGGGGGGGGGGGGGGKKK......................",
    "....................KGGGGGGLLLLLLLGGGGGGGGK.....................",
    "..................KKGLLLGGGGGGGGGGGGGGGGGGGKK...................",
    ".................KGGLGGGGDDDDDDDDDDDDDGDDDDDDK..................",
    ".................KGLGGGDDKKKKKKKKKKKKKDDGGDDDK..................",
    "................KGLGGGDKKSSSSSSSSSSSSSKKDGGDDDK.................",
    "...............KGLGGGDKSSWWWWWWWWWWWWWSSKDGGDDDK................",
    "...............KGLGGDKSWWWWWWWWWWWWWWWWWSKDGDDDK................",
    "...............KGLGDKSWWWWWWWWWWWWWWWWWWWSKGDDDK................",
    "..............KGLGDKSWWWWWWWMMMMMMMWWWWWWWSKGDDDK...............",
    "..............KGLGDKSWWWWWMMMMMMMMMMMWWWWWSKGDDDK...............",
    "..............KGLDKSWWWWWMMMMMMMMMMMMKWWWWWSKDDDK...............",
    "..............KGLDKSWWWWRRRMMMMMMMMMKBBWWWWSKDDDK...............",
    "..............KGLDKSWWWRRRRRMMWWWMMKBBBBWWWSKDDDK...............",
    "..............KGLDKSWWRRRRRRWWWWWWKSBBBBBWWSKDDDK...............",
    "..............KGLDKSWWRRRRRWWWWWWKSWBBBBBWWSKDDDK...............",
    "..............KGLDKSWWWWWWWWWWWKKSWWWWWWWWWSKDDDK...............",
    "..............KGLDKSWWWWWWWWWWKTKWWWWWWWWWWSKDDDK...............",
    "..............KGLDKSWWWWWWWWWWSKSWWWWWWWWWWSKDDDK...............",
    "..............KGLDKSWWWWWWWWWWWWWWWWWWWWWWWSKDDDK...............",
    "..............KGLDKSSSSSSSSSSSSSSSSSSSSSSSSSKDDDK...............",
    "..............KGLDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDK...............",
    "..............KGLGGLLLLLLLLLLLLLLLLLLLLLLLLLGDDDK...............",
    "..............KGLGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK...............",
    "..............KGLGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK...............",
    "..............KGLGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK...............",
    "..............KGLGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK...............",
    "..............KGLGGGGGGGGWKKGGGGGGGWKKGGGGGGGDDDK...............",
    "..............KGGGGGGGGGGKKKGGGGGGGKKKGGGGGGGDDDK...............",
    "..............KGGGGGGGGGGKKKGGGGGGGKKKGGGGGGGDDDK...............",
    "..............KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK...............",
    "..............KGGGGGGGPPPPGGGGGGGGGGGPPPPGGGGDDDK...............",
    "..............KGGGGGGGPPPPGGKGGGGGKGGPPPPGGGGDDDK...............",
    "..............KGGGGGGGGGGGGGGKKKKKGGGGGGGGGGGDDDK...............",
    "...............KGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK................",
    "...............KGGGGGGGGGGGGGGGGGGGGGGGGGGGGDDDK................",
    "................KDDDGGGGGGGGGGGGGGGGGGGGGGGDDDK.................",
    "................KDDDDDGGGGGGGGGGGGGGGGGGGDDDDDK.................",
    ".................KDDDDDDDDDDDDDDDDDDDDDDDDDDDK..................",
    "..................KKDDDDDDDDDDDDDDDDDDDDDDDKK...................",
    "....................KKDDDDDDDDDDDDDDDDDDDKK.....................",
    "......................KKKKKKKKKKKKKKKKKKK.......................",
    ".............................KSTTK..............................",
    ".............................KSTTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KWSTK..............................",
    ".............................KTSTK..............................",
    "..............................KSK...............................",
    "...............................K................................",
  ],
};

export const LABEL_SCALE = 3;

const GLYPHS: Record<string, string[]> = {
  "0": ["###", "#.#", "#.#", "#.#", "###"],
  "1": ["##.", ".#.", ".#.", ".#.", "###"],
  "2": ["###", "..#", "###", "#..", "###"],
  "3": ["###", "..#", ".##", "..#", "###"],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "6": ["###", "#..", "###", "#.#", "###"],
  "7": ["###", "..#", "..#", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"],
  D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"],
  S: ["###", "#..", "###", "..#", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."],
};

const LABELS = [
  { text: "1", x: 62, y: 43, fill: "#b8474a" },
  { text: "2", x: 66, y: 35, fill: "#b8474a" },
  { text: "3", x: 74, y: 29, fill: "#0c0a0b" },
  { text: "4", x: 83, y: 24, fill: "#0c0a0b" },
  { text: "6", x: 93, y: 23, fill: "#0c0a0b" },
  { text: "7", x: 104, y: 24, fill: "#0c0a0b" },
  { text: "8", x: 117, y: 31, fill: "#0c0a0b" },
  { text: "10", x: 121, y: 38, fill: "#0c0a0b" },
  { text: "MOIST", x: 84, y: 34, fill: "#ffffff" },
  { text: "DRY", x: 63, y: 54, fill: "#b8474a" },
  { text: "WET", x: 114, y: 54, fill: "#2f86b0" },
];

function layOut(text: string, left: number, top: number) {
  let x = left;
  return Array.from(text).flatMap((char) => {
    const glyph = GLYPHS[char]!;
    const start = x;
    x += glyph[0]!.length + 1;
    return glyph.flatMap((row, dy) =>
      Array.from(row).flatMap((cell, dx) => (cell === "#" ? [{ x: start + dx, y: top + dy }] : [])),
    );
  });
}

export const METER_LABELS = LABELS.map(({ text, x, y, fill }) => ({
  text,
  fill,
  pixels: layOut(text, x, y),
}));
