export const META = {
  title: "Software Requirements Specification",
  subtitle: "Modern Data Platform on Kubernetes (k3s “deephealth”)",
  version: "1.0",
  date: "2026-06-27",
  classification: "Internal",
};

export const REVISIONS = [
  { version: "1.0", date: "2026-06-27", author: "Platform Team", summary: "Initial as-built SRS." },
];

// ISO/IEC/IEEE 29148:2018 specific requirements. As-built/descriptive.
export const REQUIREMENTS = [
  // Ingestion
  { id: "FR-ING-01", area: "Ingestion", text: "The system shall provide ELT ingestion through Meltano running as an in-cluster workload.", verification: "Inspection of meltano deployment; demonstration of a pipeline run." },
  { id: "FR-ING-02", area: "Ingestion", text: "The system shall land ingested data into the MinIO/Iceberg warehouse and/or the host PostgreSQL database.", verification: "Demonstration: data appears in target after a run." },
  // Storage
  { id: "FR-STO-01", area: "Storage", text: "The system shall use a host-resident PostgreSQL 17 instance, reachable by pods at 10.42.0.1:5432, as the shared relational backend for Superset, Camunda, and OpenMetadata.", verification: "Inspection of pg_hba and service backends." },
  { id: "FR-STO-02", area: "Storage", text: "The system shall provide S3-compatible object storage via MinIO at minio.minio.svc.cluster.local:9000 (path-style, no TLS) hosting an Apache Iceberg warehouse.", verification: "Demonstration: list Iceberg warehouse bucket." },
  { id: "FR-STO-03", area: "Storage", text: "The system shall provide a secondary MinIO instance (minio-b) on NodePorts 30910/30911.", verification: "Inspection of minio-b service." },
  // Query
  { id: "FR-QRY-01", area: "Query", text: "The system shall expose a Trino query engine at trino.trino.svc:8080 with catalogs iceberg (MinIO) and tpch.", verification: "Demonstration: query both catalogs." },
  // Transformation
  { id: "FR-TRF-01", area: "Transformation", text: "The system shall transform data with dbt (dbt-trino), organizing models into staging (stg_*) and mart layers, invoked through the dbtx wrapper.", verification: "Demonstration: dbt build succeeds." },
  { id: "FR-TRF-02", area: "Transformation", text: "The system shall, on a successful dbt run/build, generate dbt docs and push table-level lineage to OpenMetadata.", verification: "Demonstration: lineage edge visible in OpenMetadata after build." },
  // BI
  { id: "FR-BI-01", area: "Business Intelligence", text: "The system shall provide Apache Superset 6.1.0 for dashboards and SQL exploration on NodePort 30988.", verification: "Demonstration: open Superset UI." },
  { id: "FR-BI-02", area: "Business Intelligence", text: "The system shall query Trino and host PostgreSQL from Superset using SQLAlchemy drivers installed at boot into pylibs, rendering ECharts visualizations.", verification: "Demonstration: chart renders from a Trino dataset." },
  // Governance
  { id: "FR-GOV-01", area: "Governance", text: "The system shall provide OpenMetadata 1.13.0 (server-only) for cataloging and lineage on NodePort 30985, backed by host PostgreSQL with OpenSearch for search.", verification: "Demonstration: open OpenMetadata UI; search returns assets." },
  { id: "FR-GOV-02", area: "Governance", text: "The system shall run scheduled metadata ingestion as Kubernetes CronJobs (PostgreSQL 02:00, Trino 02:30, Trino lineage 03:00, Trino usage 03:30, dbt lineage 04:00).", verification: "Inspection of CronJob schedules." },
  { id: "FR-GOV-03", area: "Governance", text: "The system shall maintain a table-level lineage graph spanning tpch source tables through dbt staging and mart models.", verification: "Demonstration: getLineage API returns the DAG." },
  // Orchestration
  { id: "FR-ORC-01", area: "Orchestration", text: "The system shall provide Camunda BPM for process orchestration on NodePort 30888, persisting state in host PostgreSQL.", verification: "Demonstration: open Camunda; deploy a process." },
  // Identity
  { id: "FR-IAM-01", area: "Identity", text: "The system shall provide Keycloak as the identity provider on NodePort 30880.", verification: "Demonstration: Keycloak admin console reachable." },
  // ML
  { id: "FR-ML-01", area: "Machine Learning", text: "The system shall run the forecast service as a Kubernetes CronJob, with a one-off seed Job for backfill.", verification: "Inspection of forecast CronJob and Job manifests." },
  { id: "FR-ML-02", area: "Machine Learning", text: "The system shall load input data, produce time-series forecasts compared against a baseline, compute metrics, and write outputs.", verification: "Test: forecast pytest suite passes; demonstration of a run writing output." },
  // Observability
  { id: "FR-OBS-01", area: "Observability", text: "The system shall provide Apache Pinpoint 3.0.3 APM (minimal-core) on NodePort 30992 for distributed tracing.", verification: "Demonstration: open Pinpoint web; servermap renders." },
  { id: "FR-OBS-02", area: "Observability", text: "The system shall instrument JVM applications via Pinpoint agent injection using JAVA_TOOL_OPTIONS, streaming to the collector over gRPC ports 9991/9992/9993.", verification: "Inspection of agent patch; demonstration of incoming spans." },
  { id: "FR-OBS-03", area: "Observability", text: "The system shall trace Camunda as an application in Pinpoint, including JDBC calls to host PostgreSQL.", verification: "Demonstration: camunda app present with PostgreSQL spans." },
  // Edge & Cache
  { id: "FR-EDG-01", area: "Edge & Cache", text: "The system shall provide an Nginx workload for HTTP edge/proxy duties.", verification: "Inspection of nginx manifest." },
  { id: "FR-EDG-02", area: "Edge & Cache", text: "The system shall provide a Redis instance for caching.", verification: "Inspection of redis manifest." },
  // Non-functional
  { id: "NFR-01", area: "Non-functional", text: "Performance & sizing: OpenSearch shall be allocated a 3 Gi container limit (1.5 Gi request) to avoid OOM; the Pinpoint quickstart shall be allocated a 1 Gi limit.", verification: "Inspection of resource limits." },
  { id: "NFR-02", area: "Non-functional", text: "Availability: the platform runs on a single k3s node with no high-availability guarantees; a yellow OpenSearch cluster state is expected and acceptable.", verification: "Inspection of cluster topology." },
  { id: "NFR-03", area: "Non-functional", text: "Security: each service enforces its own authentication (Superset admin login, OpenMetadata basic auth, Keycloak OIDC, Pinpoint web login disabled by design); host PostgreSQL access is restricted to the 10.42.0.0/16 pod CIDR via scram-sha-256 in pg_hba.conf.", verification: "Inspection of auth configs and pg_hba." },
  { id: "NFR-04", area: "Non-functional", text: "Maintainability: all manifests and Helm values reside under /home/leevy/k8 and deployments are reproducible via kubectl apply / helm.", verification: "Inspection of repository." },
  { id: "NFR-05", area: "Non-functional", text: "Observability: JVM services are traceable through Pinpoint APM via a uniform agent-injection pattern.", verification: "Demonstration: traced apps in Pinpoint." },
  { id: "NFR-06", area: "Non-functional", text: "Data format: analytical tables shall be stored in Apache Iceberg format on MinIO object storage.", verification: "Inspection of warehouse table format." },
];

export const GLOSSARY = [
  { term: "ELT", definition: "Extract, Load, Transform — ingestion pattern where transformation happens after load." },
  { term: "Iceberg", definition: "Apache Iceberg open table format for large analytic datasets on object storage." },
  { term: "k3s", definition: "Lightweight certified Kubernetes distribution." },
  { term: "NodePort", definition: "Kubernetes service type exposing a port on the node's IP." },
  { term: "Lineage", definition: "Recorded data-flow relationships between datasets/columns." },
  { term: "APM", definition: "Application Performance Monitoring; here, distributed tracing via Pinpoint." },
  { term: "dbt", definition: "data build tool; SQL-based transformation framework (dbt-trino adapter)." },
  { term: "C4", definition: "Hierarchical software architecture diagram model (Context, Container, Component, Code)." },
];

export const NODEPORTS = [
  { service: "Keycloak", port: "30880", notes: "Identity provider UI" },
  { service: "Camunda", port: "30888", notes: "BPM platform" },
  { service: "MinIO", port: "30900/30901", notes: "S3 API / console" },
  { service: "MinIO-b", port: "30910/30911", notes: "Secondary S3 API / console" },
  { service: "OpenMetadata", port: "30985", notes: "Catalog UI/API" },
  { service: "Superset", port: "30988", notes: "BI UI" },
  { service: "Pinpoint", port: "30992", notes: "APM web UI" },
];
