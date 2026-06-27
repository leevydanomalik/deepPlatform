import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { DIAGRAMS } from "../diagrams/manifest.mjs";

test("every diagram source file exists", () => {
  for (const d of DIAGRAMS) assert.ok(existsSync(d.file), `missing ${d.file}`);
});

test("every diagram rendered to a non-empty PNG", () => {
  for (const d of DIAGRAMS) {
    assert.ok(existsSync(d.png), `missing ${d.png} (run npm run render)`);
    assert.ok(statSync(d.png).size > 0, `empty ${d.png}`);
  }
});

test("orientation values are valid", () => {
  for (const d of DIAGRAMS)
    assert.ok(["portrait", "landscape"].includes(d.orientation), d.id);
});
