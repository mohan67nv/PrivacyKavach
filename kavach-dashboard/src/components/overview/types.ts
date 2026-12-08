// Shared data contract for the redesigned dashboard Overview cards.
// The Overview page (per role) computes these aggregates and passes them
// into the presentational card components below, keeping the cards reusable
// and free of any data-fetching of their own.

export interface OverviewStats {
    /** Active client businesses under this CA. */
    activeClients: number
    /** Clients reached via the Surety mobile app. */
    appClients: number
    /** Clients reached via the web upload portal only. */
    webClients: number
    /** Portfolio-average DPDP compliance score (0-100). */
    avgCompliance: number
    /** Total consent artifacts captured across the portfolio. */
    totalConsents: number
    /** Total documents vaulted across the portfolio. */
    totalVaulted: number
    /** Consents / actions currently awaiting resolution. */
    totalPending: number
    /** Erasure (data-deletion) requests currently open. */
    erasureOpen: number
    /** Erasure requests resolved in the trailing window. */
    erasureResolved: number
}

export interface TimelineEntry {
    /** Process-state label (e.g. "PII removed") -- never a personal record. */
    label: string
    /** Relative time string (e.g. "3 min ago"). */
    when: string
    tone: 'accent' | 'warning' | 'muted'
}
