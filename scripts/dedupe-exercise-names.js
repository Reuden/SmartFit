const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../lib/exerciseNamesUk.ts");
let content = fs.readFileSync(filePath, "utf8");

const start = content.indexOf("const EXERCISE_NAME_UK");
const end = content.indexOf("};", start) + 2;
const before = content.slice(0, start);
const after = content.slice(end);
const block = content.slice(start, end);
const lines = block.split(/\r?\n/);
const seen = new Set();
const result = [];
const keyRe = /^\s*"([^"]+)":/;

for (const line of lines) {
  const m = line.match(keyRe);
  if (m) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
  }
  result.push(line);
}

const newContent = before + result.join("\n") + "\n" + after;
fs.writeFileSync(filePath, newContent);
console.log("Removed", lines.length - result.length, "duplicate lines");
