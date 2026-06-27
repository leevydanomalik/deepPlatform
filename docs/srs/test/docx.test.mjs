import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

const DOCX = "Modern-Data-Platform-SRS.docx";

test("docx exists and is substantial", () => {
  assert.ok(existsSync(DOCX), "run npm run build first");
  assert.ok(statSync(DOCX).size > 100 * 1024, "docx unexpectedly small (images missing?)");
});

test("docx has a landscape section and embedded images", () => {
  const py = [
    "import zipfile",
    "z=zipfile.ZipFile('Modern-Data-Platform-SRS.docx')",
    "names=z.namelist()",
    "doc=z.read('word/document.xml').decode('utf-8','replace')",
    "assert 'w:orient=\\\"landscape\\\"' in doc, 'no landscape section'",
    "assert 'w:w=\\\"16838\\\"' in doc, 'no true-landscape page width (16838 twips)'",
    "imgs=[n for n in names if n.startswith('word/media/') and not n.endswith('/')]",
    "assert imgs, 'no embedded images'",
    "print('OK', len(imgs), 'images')",
  ].join("\n");
  const out = execFileSync("python3", ["-c", py]).toString();
  assert.match(out, /^OK \d+ images/m);
});
