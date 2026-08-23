// =============================================================================
// Platform · Durable Job Runtime (ADR-0015) — the A2-backed async substrate.
//
// Every asynchronous surface in the product is a CLIENT of this one runtime:
// report generation (C2), connector sync (A3), policy sweeps (B7), score
// recompute (B8), retention ticks (A6). Built once, or built five inconsistent
// times later.
//
// THE LEASE IS THE WHOLE DESIGN. A worker does not take a job, it BORROWS one
// until `leaseExpiresAt`. If the worker dies, the lease expires and the job
// returns to the queue by itself. Recovery is a property of the SUBSTRATE, not
// a hope about the worker.
// =============================================================================

export type JobState =
  | "queued"
  | "leased"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "dead";

/** Registered job types (platform.job_types). Adding one is a row, not a rewrite. */
export const JOB_TYPES = [
  "report.generate",
  "connector.sync",
  "policy.evaluate",
  "score.recompute",
  "retention.sweep",
  "test.echo",
] as const;
export type JobType = (typeof JOB_TYPES)[number];

export interface LeasedJob {
  jobId: string;
  workspaceId: string;
  type: JobType;
  payload: Record<string, unknown>;
  /** 1-based. Use it to decide whether this is a retry. */
  attempt: number;
}

export const JOB_RPC = {
  enqueue: "enqueue_job",
  cancel: "cancel_job",
  // Worker-side ceremonies are service_role only: a member who could call
  // `complete_job` could mark an unrun report as done.
  lease: "platform.lease_jobs",
  heartbeat: "platform.heartbeat_job",
  complete: "platform.complete_job",
  fail: "platform.fail_job",
  abandon: "platform.abandon_cancelled_job",
  replay: "platform.replay_dead_job",
  reap: "platform.reap_expired_leases",
  runSchedules: "platform.run_due_schedules",
} as const;

/**
 * The worker contract.
 *
 * `heartbeat` does double duty: it extends the lease AND it answers the only
 * question a long-running job needs to keep asking — "should I still be
 * running?". It returns FALSE when cancellation has been requested or when the
 * lease has been lost. A handler that ignores it is a handler that keeps writing
 * after it has been cancelled.
 *
 * Cancellation is COOPERATIVE by design. We never kill a worker mid-write;
 * half-written state is worse than a slow cancel.
 */
export interface JobContext {
  job: LeasedJob;
  heartbeat(progress?: number, note?: string): Promise<boolean>;
}

export type JobHandler = (ctx: JobContext) => Promise<Record<string, unknown>>;

/** Backoff schedule, mirroring platform.fail_job: base * 2^(attempt-1), capped. */
export function backoffSeconds(attempt: number, baseSecs = 2, capSecs = 3600): number {
  return Math.min(baseSecs * 2 ** (attempt - 1), capSecs);
}

/** A failing job is retried a bounded number of times, then DEAD-LETTERED —
 *  never retried forever. Infinite retry is how a queue takes down the database
 *  it is retrying against. */
export function willDeadLetter(attempt: number, maxAttempts: number): boolean {
  return attempt >= maxAttempts;
}
