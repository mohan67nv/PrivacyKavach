import { Logger } from './logger.ts';

interface RpcClient {
  rpc(functionName: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
}

/**
 * RateLimiter Interface to allow swapping between Postgres, Redis, etc.
 */
export interface RateLimiter {
  /**
   * Checks if the current request is allowed based on the rate limit.
   * @param ipAddress The IP address of the requester
   * @param endpoint The endpoint identifier (e.g. 'submit-rights-request')
   * @param maxAttempts Maximum allowed attempts in the window
   * @param windowSeconds The time window in seconds
   * @returns true if allowed, false if rate limit exceeded
   */
  checkLimit(ipAddress: string, endpoint: string, maxAttempts: number, windowSeconds: number): Promise<boolean>;
}

/**
 * Implementation using the native Postgres RPC `check_rate_limit`.
 */
export class PostgresRateLimiter implements RateLimiter {
  constructor(
    private supabase: RpcClient,
    private logger: Logger
  ) {}

  async checkLimit(
    ipAddress: string, 
    endpoint: string, 
    maxAttempts: number = 5, 
    windowSeconds: number = 600 // default 10 minutes
  ): Promise<boolean> {
    try {
      const { data, error } = await this.supabase.rpc('check_rate_limit', {
        p_ip_address: ipAddress,
        p_endpoint: endpoint,
        p_max_attempts: maxAttempts,
        p_window_seconds: windowSeconds
      });

      if (error) {
        // Fail closed: if the rate limiter itself is broken, treat it as a signal to
        // block rather than silently letting unlimited traffic through on the public
        // endpoints this protects (OTP, rights requests, grievances).
        this.logger.error('Failed to execute rate limit RPC, failing closed', error, { endpoint, ip_address: ipAddress });
        return false;
      }

      const allowed = data as boolean;
      if (!allowed) {
        this.logger.warn('Rate limit exceeded', { endpoint, ip_address: ipAddress, maxAttempts, windowSeconds });
      }

      return allowed;
    } catch (e) {
      this.logger.error('Exception in rate limiter, failing closed', e, { endpoint, ip_address: ipAddress });
      return false;
    }
  }
}
