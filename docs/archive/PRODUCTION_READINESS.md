# Production Readiness & Technical Debt Tracker
**Status:** Active  
**Purpose:** This document tracks architectural decisions, abstractions, and temporary implementations that were made for speed/simplicity during Sprints 1-8 but MUST be upgraded before PrivacyKavach hits General Availability (GA) production.

By abstracting these features (e.g., behind interfaces like `RateLimiter`, `PIIDetector`, `EvidenceStorage`), we ensure the business logic works perfectly now, but we don't forget to swap out the underlying implementations for scale.

---

## 1. Evidence Engine & Audit Bundles
| Component | Current Implementation (Phase 1) | Target Production Implementation (GA) | Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Evidence Bundle Storage** | Generated dynamically in Edge Function RAM and returned directly via API. | Stored as JSON/PDF in Cloudflare R2 (`audit_bundles` bucket) with strict retention policies and returned via Signed URLs. | 1. Implement `R2EvidenceStorage` interface.<br>2. Upload payload to R2, get UUID.<br>3. Return Signed URL to client. |
| **Compliance Events** | Postgres table `compliance_events` on standard schema. | Partitioned Postgres Table (via `pg_partman`) based on `tenant_id` and timestamp for massive write-scale. | 1. Implement `pg_partman` partitioning on `compliance_events`. |

## 2. PII Detection & AI Classification
| Component | Current Implementation (Phase 1) | Target Production Implementation (GA) | Upgrade Path |
| :--- | :--- | :--- | :--- |
| **PII Redaction Engine** | Deterministic RegEx (Rule-based) implemented via `PIIDetector` interface. | True Machine Learning (NLP/NER) based DLP pipeline or Federated Learning models. | 1. Swap `RegExPIIDetector` with `ModelPIIDetector`.<br>2. Integrate external ML API or local Edge Model. |

## 3. Reliability & Observability
| Component | Current Implementation (Phase 1) | Target Production Implementation (GA) | Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Rate Limiting** | Native PostgreSQL (row-locked `rate_limits` table) via `PostgresRateLimiter`. | Redis-backed (e.g., Upstash) rate limiter to reduce load on the primary Postgres database. | 1. Implement `RedisRateLimiter` matching interface.<br>2. Swap dependency injection in Edge Functions. |
| **Log Routing** | Edge Functions emit structured JSON to `stdout` (native Supabase logs). | Logs shipped to external observability platform (Datadog, Axiom, Better Stack) for alerting. | 1. Implement `AxiomLogger` or configure Supabase Log Drains. |
| **Queues & Retries** | Postgres-native `delivery_queues` driven by a `pg_cron` worker running every minute. | Dedicated Pub/Sub or high-throughput message broker (e.g., AWS SQS, Upstash Kafka). | 1. Move `webhook-dispatcher` and `queue-consumer` to listen to actual message brokers. |
| **Email Notifications** | Cron workers log notification intents to `compliance_events` (mocking emails). | Direct integration with Resend/SendGrid API to dispatch actual emails to operators/users. | 1. Implement `ResendEmailProvider` interface.<br>2. Wire up the `vendor-review-cron` and rights requests engines to fire actual emails. |
