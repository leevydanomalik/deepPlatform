import { test } from "node:test";
import assert from "node:assert/strict";
import { META, REVISIONS, REQUIREMENTS, GLOSSARY, NODEPORTS } from "../content/srs-content.mjs";

test("META has required fields", () => {
  for (const k of ["title", "version", "date", "classification"]) assert.ok(META[k], k);
});

test("requirement IDs are unique and well-formed", () => {
  const ids = REQUIREMENTS.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate requirement IDs");
  for (const r of REQUIREMENTS) {
    assert.match(r.id, /^(FR-[A-Z]{2,3}-\d{2}|NFR-\d{2})$/, r.id);
    assert.ok(r.text.startsWith("The system shall") || r.area === "Non-functional", r.id);
    assert.ok(r.verification, `${r.id} missing verification`);
  }
});

test("covers every platform area", () => {
  const areas = new Set(REQUIREMENTS.map(r => r.area));
  for (const a of ["Ingestion","Storage","Query","Transformation","Business Intelligence",
    "Governance","Orchestration","Identity","Machine Learning","Observability","Edge & Cache","Non-functional"])
    assert.ok(areas.has(a), `missing area ${a}`);
});

test("NodePort table includes all known services", () => {
  const svcs = NODEPORTS.map(n => n.service.toLowerCase()).join(",");
  for (const s of ["keycloak","camunda","minio","openmetadata","superset","pinpoint"])
    assert.ok(svcs.includes(s), `missing nodeport ${s}`);
});

test("glossary and revisions are non-empty", () => {
  assert.ok(GLOSSARY.length >= 5);
  assert.ok(REVISIONS.length >= 1);
});
