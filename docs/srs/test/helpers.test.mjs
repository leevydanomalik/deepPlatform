import { test } from "node:test";
import assert from "node:assert/strict";
import { readPngSize } from "../lib/png-size.mjs";
import { fitDims, USABLE_PX, PAGE } from "../lib/docx-helpers.mjs";

// minimal valid-ish PNG header: signature + IHDR length/type + width=400,height=200
function fakePng(w, h) {
  const b = Buffer.alloc(24);
  Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]).copy(b, 0);
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}

test("readPngSize parses IHDR width/height", () => {
  assert.deepEqual(readPngSize(fakePng(400, 200)), { width: 400, height: 200 });
});

test("readPngSize rejects non-PNG", () => {
  assert.throws(() => readPngSize(Buffer.from("not a png")));
});

test("fitDims scales wide image to usable portrait width", () => {
  const d = fitDims(1200, 600, "portrait");
  assert.equal(d.width, USABLE_PX.portrait);
  assert.equal(d.height, Math.round(USABLE_PX.portrait * 600 / 1200));
});

test("fitDims caps very tall image by height, not width", () => {
  const d = fitDims(600, 6000, "landscape"); // extreme aspect
  assert.ok(d.width <= USABLE_PX.landscape);
  assert.ok(d.height <= 601); // landscape usable height px
});

test("PAGE configs are A4", () => {
  assert.equal(PAGE.portrait.size.width, 11906);
  assert.equal(PAGE.portrait.size.height, 16838);
  assert.equal(PAGE.landscape.size.width, 11906);
  assert.equal(PAGE.landscape.size.height, 16838);
});
