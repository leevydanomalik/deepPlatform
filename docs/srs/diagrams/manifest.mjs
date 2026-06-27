// Diagram inventory. Orientation drives both rendering width and the docx section.
export const DIAGRAMS = [
  { id: "01-context",    file: "diagrams/01-context.mmd",   png: "png/01-context.png",    orientation: "portrait",  caption: "Figure 1. System context (C4)" },
  { id: "02-container",  file: "diagrams/02-container.mmd", png: "png/02-container.png",  orientation: "landscape", caption: "Figure 2. Container architecture (C4)" },
  { id: "03-component",  file: "diagrams/03-component.mmd", png: "png/03-component.png",  orientation: "landscape", caption: "Figure 3. Logical component / layer view" },
  { id: "04-deployment", file: "diagrams/04-deployment.mmd",png: "png/04-deployment.png", orientation: "landscape", caption: "Figure 4. Deployment / k3s topology" },
  { id: "05-usecase",    file: "diagrams/05-usecase.mmd",   png: "png/05-usecase.png",    orientation: "portrait",  caption: "Figure 5. Use cases by actor" },
  { id: "06-ingest",     file: "diagrams/06-ingest.mmd",    png: "png/06-ingest.png",     orientation: "portrait",  caption: "Figure 6. ELT ingestion run (Meltano)" },
  { id: "07-dbt-lineage",file: "diagrams/07-dbt-lineage.mmd",png:"png/07-dbt-lineage.png",orientation: "portrait",  caption: "Figure 7. dbt transform + lineage to OpenMetadata" },
  { id: "08-superset",   file: "diagrams/08-superset.mmd",  png: "png/08-superset.png",   orientation: "portrait",  caption: "Figure 8. Superset query via Trino" },
  { id: "09-apm",        file: "diagrams/09-apm.mmd",       png: "png/09-apm.png",        orientation: "portrait",  caption: "Figure 9. APM trace path (Pinpoint)" },
  { id: "10-er",         file: "diagrams/10-er.mmd",        png: "png/10-er.png",         orientation: "portrait",  caption: "Figure 10. Catalog / lineage entities" },
];
