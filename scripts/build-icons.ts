import { writeFile } from "node:fs/promises";
import { ICONS, renderPng } from "./icon-png.ts";

for (const { file, size } of ICONS) {
  await writeFile(new URL(`../${file}`, import.meta.url), renderPng(size));
}
