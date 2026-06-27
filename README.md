# deepPlatform — Modern Data Platform on Kubernetes (k3s)

A self-contained, single-node **k3s** data platform (`deephealth`) covering the full analytics lifecycle: ingestion, storage, query, transformation, business intelligence, governance/lineage, orchestration, identity, machine learning, and observability. This repository holds the Kubernetes manifests, Helm values, an ML forecasting service, and a generated **Software Requirements Specification (SRS)**.

> ⚠️ **Security note:** some manifests in this public repository contain credential-shaped values for a private single-node lab cluster. Treat any such value as compromised and rotate it. Do not reuse these manifests against a production cluster without externalizing secrets.

## Architecture at a glance

| Layer | Component | Notes |
|---|---|---|
| Ingestion / ELT | **Meltano** | `meltano.yaml` |
| Storage (relational) | **Host PostgreSQL 17** | Shared backend (Superset, Camunda, OpenMetadata); pods reach it at `10.42.0.1:5432` |
| Storage (object) | **MinIO** (+ `minio-b`) | S3-compatible, hosts the Apache **Iceberg** warehouse |
| Query | **Trino** | Catalogs `iceberg` + `tpch`; `trino-values.yaml` |
| Transformation | **dbt** (dbt-trino) | Staging + mart models; auto-pushes lineage to OpenMetadata; `dbt.yaml` |
| Business Intelligence | **Apache Superset 6.1.0** | ECharts dashboards; `superset-values.yaml` |
| Governance / Catalog | **OpenMetadata 1.13.0** | Catalog + lineage; OpenSearch search; CronJob ingestion |
| Orchestration | **Camunda** | BPM platform; instrumented with Pinpoint |
| Identity | **Keycloak** | `keycloak.yaml` |
| Machine Learning | **forecast** service | Time-series forecasting; K8s CronJob + seed Job (`ml/forecast/`) |
| Observability / APM | **Apache Pinpoint 3.0.3** | Distributed tracing; `pinpoint-*` + `pinpoint-kubernetes/` |
| Edge / Cache | **Nginx**, **Redis** | `nginx.yaml`, `redis.yaml` |

**Cluster:** k3s node `deephealth` (192.168.100.251), pod CIDR `10.42.0.0/16`.

**NodePort map:** Keycloak 30880 · Camunda 30888 · MinIO 30900/30901 · MinIO-b 30910/30911 · OpenMetadata 30985 · Superset 30988 · Pinpoint 30992.

## Repository layout

```
.
├── *.yaml                       # Kubernetes manifests & Helm values (per component)
├── pinpoint-*.yaml              # Pinpoint APM values, agent patch, NodePort
├── pinpoint-kubernetes/         # Vendored Pinpoint Helm chart (v2.1.0)
├── ml/forecast/                 # ML forecasting service (Python, pytest, K8s Job/CronJob)
└── docs/srs/                    # SRS document generator (Node + Mermaid → .docx)
```

## Software Requirements Specification (SRS)

`docs/srs/` generates a professional SRS Word document (ISO/IEC/IEEE 29148:2018) describing this platform as-built. All UML/architecture diagrams are authored in **Mermaid**, rendered to PNG, and embedded across A4 portrait/landscape pages (fit-to-page).

```bash
cd docs/srs
npm install          # one-time; downloads a headless Chromium for mermaid-cli
npm run build        # renders 10 diagrams + assembles Modern-Data-Platform-SRS.docx
npm test             # 15 tests across render/helpers/content/docx
```

Output: `docs/srs/Modern-Data-Platform-SRS.docx` — title page, revision history, auto-TOC, 28 traceable requirements (22 functional + 6 non-functional), 10 diagrams (C4 context/container, component, deployment, use-case, 4 sequence flows, ER), and appendices (interfaces, glossary, traceability matrix).

## Deploying

Most components install via `kubectl apply -f <file>.yaml`; Helm-managed ones (Superset, OpenMetadata, Trino, Pinpoint) use the corresponding `*-values.yaml`. Host PostgreSQL access for new pods follows the `pg-*-setup.sh` convention (adds a `pg_hba.conf` rule for the `10.42.0.0/16` pod CIDR). Secrets are expected to be provided out-of-band (k8s Secrets / env), not committed.
