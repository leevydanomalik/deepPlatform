import { readFileSync, writeFileSync } from "node:fs";
import {
  Document, Packer, Paragraph, TextRun, TableOfContents, AlignmentType,
  Table, TableRow, TableCell, WidthType, PageBreak,
} from "docx";
import { PAGE, fitImage, h1, h2, h3, para, caption } from "./lib/docx-helpers.mjs";
import { DIAGRAMS } from "./diagrams/manifest.mjs";
import { META, REVISIONS, REQUIREMENTS, GLOSSARY, NODEPORTS } from "./content/srs-content.mjs";

// ---- Helpers ----

const png = (id) => readFileSync(DIAGRAMS.find(d => d.id === id).png);
const fig = (id) => {
  const d = DIAGRAMS.find(x => x.id === id);
  return [fitImage(png(id), d.orientation), caption(d.caption)];
};

// Simple bordered table from a header row + array of cell-string rows.
function table(headers, rows) {
  const mkRow = (cells, bold) => new TableRow({
    children: cells.map(c => new TableCell({
      width: { size: Math.floor(100 / cells.length), type: WidthType.PERCENTAGE },
      children: [new Paragraph({ children: [new TextRun({ text: String(c), bold })] })],
    })),
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [mkRow(headers, true), ...rows.map(r => mkRow(r, false))],
  });
}

// Requirements grouped by functional area (excluding Non-functional), each area -> heading + table.
const FR_AREAS = [...new Set(REQUIREMENTS.filter(r => r.area !== "Non-functional").map(r => r.area))];
function requirementsByArea() {
  const out = [];
  for (const area of FR_AREAS) {
    const rs = REQUIREMENTS.filter(r => r.area === area);
    out.push(h3(area));
    out.push(table(["ID", "Requirement", "Verification"], rs.map(r => [r.id, r.text, r.verification])));
    out.push(new Paragraph({ text: "" }));
  }
  return out;
}

// ---- Title page (portrait) ----
const titlePage = [
  new Paragraph({ text: "", spacing: { before: 2400 } }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: META.title, bold: true, size: 56 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: META.subtitle, size: 32 })], spacing: { after: 1200 } }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Version ${META.version}`, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: META.date, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Classification: ${META.classification}`, size: 24 })], spacing: { after: 1200 } }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Conforms to ISO/IEC/IEEE 29148:2018", italics: true, size: 20 })] }),
  new Paragraph({ children: [new PageBreak()] }),
  h2("Revision History"),
  table(["Version", "Date", "Author", "Summary"], REVISIONS.map(r => [r.version, r.date, r.author, r.summary])),
  new Paragraph({ children: [new PageBreak()] }),
  h2("Table of Contents"),
  new TableOfContents("Contents", { hyperlink: true, headingStyleRange: "1-3" }),
];

// ---- Body section builders ----

function bodyPortrait() {
  return [
    h1("1. Introduction"),
    h2("1.1 Purpose"),
    para("This Software Requirements Specification documents, as-built, the Modern Data Platform deployed on the single-node k3s cluster “deephealth”. It records the platform’s functional and non-functional requirements as realized by the running system, for use in operations, onboarding, and change management."),
    h2("1.2 Scope"),
    para("The platform provides end-to-end data capabilities: ingestion (Meltano), storage (MinIO/Iceberg and host PostgreSQL), query (Trino), transformation (dbt), business intelligence (Superset), governance and lineage (OpenMetadata), process orchestration (Camunda), identity (Keycloak), machine-learning forecasting, and observability (Pinpoint APM)."),
    h2("1.3 Definitions, Acronyms, and Abbreviations"),
    table(["Term", "Definition"], GLOSSARY.map(g => [g.term, g.definition])),
    h2("1.4 References"),
    para("ISO/IEC/IEEE 29148:2018. Platform manifests and Helm values under /home/leevy/k8. Design spec: docs/superpowers/specs/2026-06-27-mdp-srs-docx-design.md."),
    h2("1.5 Document Overview"),
    para("Section 2 gives the overall description and context. Section 3 presents the architecture. Section 4 specifies functional requirements by capability area. Section 5 states non-functional requirements. Section 6 defines verification. Appendices provide interface tables, a glossary, and a traceability matrix."),

    h1("2. Overall Description"),
    h2("2.1 Product Perspective"),
    para("The platform is a self-contained, single-node analytics stack on k3s. A host-resident PostgreSQL 17 instance serves as the shared relational backend; MinIO provides S3-compatible object storage holding an Iceberg warehouse."),
    h2("2.2 Platform Context"),
    ...fig("01-context"),
    h2("2.3 User Classes"),
    para("Data Engineer — builds ELT pipelines and dbt models. Analyst — explores data and builds dashboards. Data Steward — curates catalog and lineage. Platform Admin — deploys and operates the cluster."),
    ...fig("05-usecase"),
    h2("2.4 Operating Environment"),
    para("k3s node “deephealth” at 192.168.100.251, pod CIDR 10.42.0.0/16. Services are exposed via NodePorts (see Appendix A)."),
    h2("2.5 Design and Implementation Constraints"),
    para("Single node with finite memory drives sizing decisions (e.g., OpenSearch 3 Gi limit, Pinpoint minimal-core mode). Superset 6.1.0 pins SQLAlchemy 1.4. Pinpoint metadata is MySQL-dialect only and therefore uses a bundled MySQL rather than the host PostgreSQL convention."),
    h2("2.6 Assumptions and Dependencies"),
    para("The host PostgreSQL is reachable from pods at 10.42.0.1:5432; MinIO is reachable in-cluster; container images are pullable from their registries."),

    h1("3. Architecture"),
    para("The architecture is presented in the following landscape pages."),
  ];
}

function bodyLandscape() {
  return [
    h2("3.1 Container View"),
    ...fig("02-container"),
    h2("3.2 Logical Component View"),
    ...fig("03-component"),
    h2("3.3 Deployment / Topology"),
    ...fig("04-deployment"),
  ];
}

function bodyPortraitTail() {
  return [
    h1("4. Specific Requirements"),
    para("Functional requirements are grouped by capability area. Each requirement has a unique identifier (FR-<AREA>-NN) and a verification method. Key data flows are shown as sequence diagrams."),
    ...requirementsByArea(),
    h2("4.1 Key Data Flows"),
    ...fig("06-ingest"),
    ...fig("07-dbt-lineage"),
    ...fig("08-superset"),
    ...fig("09-apm"),

    h1("5. Non-functional Requirements"),
    table(["ID", "Requirement", "Verification"],
      REQUIREMENTS.filter(r => r.area === "Non-functional").map(r => [r.id, r.text, r.verification])),

    h1("6. Verification"),
    para("Each requirement is verified by the method named in its row (inspection, demonstration, or test). The traceability matrix in Appendix C maps every requirement to its capability area and verification method."),

    h1("Appendix A. Interfaces — NodePorts"),
    table(["Service", "NodePort", "Notes"], NODEPORTS.map(n => [n.service, n.port, n.notes])),
    h1("Appendix B. Glossary"),
    table(["Term", "Definition"], GLOSSARY.map(g => [g.term, g.definition])),
    h1("Appendix C. Requirements Traceability Matrix"),
    table(["ID", "Area", "Verification"], REQUIREMENTS.map(r => [r.id, r.area, r.verification])),
    h1("Appendix D. Catalog / Lineage Entities"),
    ...fig("10-er"),
  ];
}

// ---- Assemble document ----

const doc = new Document({
  features: { updateFields: true },
  styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
  sections: [
    { properties: { page: PAGE.portrait }, children: titlePage },
    { properties: { page: PAGE.portrait }, children: bodyPortrait() },
    { properties: { page: PAGE.landscape }, children: bodyLandscape() },
    { properties: { page: PAGE.portrait }, children: bodyPortraitTail() },
  ],
});

const buf = await Packer.toBuffer(doc);
writeFileSync("Modern-Data-Platform-SRS.docx", buf);
console.log(`wrote Modern-Data-Platform-SRS.docx (${(buf.length / 1024).toFixed(1)} KB)`);
