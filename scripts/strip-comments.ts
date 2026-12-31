import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { execa } from "execa";
import { parseSync, Visitor } from "oxc-parser";

type Range = { start: number; end: number };

const DIRECTIVE =
  /^[\s/*!]*(biome-ignore|@ts-|@vitest-environment|@vite-ignore|[@#]__PURE__|@jsx|<reference\s)/;
const CSS_STRING_OR_COMMENT = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\/\*([\s\S]*?)\*\//g;
const GENERATED = new Set(["src/pages.gen.ts"]);

function scriptRanges(file: string, source: string): Range[] {
  const { program, comments, errors } = parseSync(file, source);
  if (errors.length > 0) throw new Error(`${file}: ${errors[0]?.message}`);

  const removable: Range[] = comments.filter((comment) => !DIRECTIVE.test(comment.value));
  const jsxWrappers: Range[] = [];
  new Visitor({
    JSXExpressionContainer(node) {
      if (node.expression.type !== "JSXEmptyExpression") return;
      const inside = comments.filter((c) => c.start >= node.start && c.end <= node.end);
      if (inside.length > 0 && inside.every((c) => removable.includes(c))) jsxWrappers.push(node);
    },
  }).visit(program);

  const unwrapped = removable.filter((c) => !jsxWrappers.some((w) => c.start >= w.start && c.end <= w.end));
  return [...unwrapped, ...jsxWrappers];
}

function cssRanges(source: string): Range[] {
  return Array.from(source.matchAll(CSS_STRING_OR_COMMENT))
    .filter(([, string, comment]) => string === undefined && !DIRECTIVE.test(comment ?? ""))
    .map((match) => ({ start: match.index, end: match.index + match[0].length }));
}

function remove(source: string, ranges: Range[]): string {
  let result = source;
  for (const { start, end } of ranges.toSorted((a, b) => b.start - a.start)) {
    const lineStart = result.lastIndexOf("\n", start - 1) + 1;
    const newline = result.indexOf("\n", end);
    const lineEnd = newline === -1 ? result.length : newline;
    const before = result.slice(lineStart, start);
    const after = result.slice(end, lineEnd);

    if (before.trim() === "" && after.trim() === "") {
      result = result.slice(0, lineStart) + result.slice(lineEnd + 1);
    } else if (after.trim() === "") {
      result = result.slice(0, lineStart) + before.trimEnd() + result.slice(end);
    } else {
      const separator = result.slice(start, end).includes("\n") ? "\n" : " ";
      result = result.slice(0, start) + separator + result.slice(end);
    }
  }
  return result;
}

const { stdout } = await execa("git", [
  "ls-files",
  "--cached",
  "--others",
  "--exclude-standard",
  "*.ts",
  "*.tsx",
  "*.css",
]);

for (const file of stdout.split("\n")) {
  if (!file || GENERATED.has(file) || !existsSync(file)) continue;
  const source = await readFile(file, "utf8");
  const ranges = file.endsWith(".css") ? cssRanges(source) : scriptRanges(file, source);
  if (ranges.length > 0) await writeFile(file, remove(source, ranges));
}
