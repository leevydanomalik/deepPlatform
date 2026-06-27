import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, statSync } from "node:fs";
import { DIAGRAMS } from "./diagrams/manifest.mjs";

// Higher device scale for portrait so narrower diagrams stay crisp when fit to ~6.3in.
const SCALE = { portrait: "3", landscape: "2" };

mkdirSync("png", { recursive: true });
for (const d of DIAGRAMS) {
  console.log(`rendering ${d.id} (${d.orientation})`);
  execFileSync("npx", ["mmdc",
    "-i", d.file, "-o", d.png,
    "-c", "mermaid.config.json",
    "-p", "puppeteer-config.json",
    "-s", SCALE[d.orientation], "-b", "white"],
    { stdio: "inherit" });
  if (!existsSync(d.png) || statSync(d.png).size === 0)
    throw new Error(`render failed for ${d.id}`);
}
console.log(`rendered ${DIAGRAMS.length} diagrams`);
