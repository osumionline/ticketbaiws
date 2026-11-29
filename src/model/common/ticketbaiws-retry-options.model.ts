import type TicketBaiWsHttpMethod from './ticketbaiws-http-method.type.js';

/**
 * Configures automatic retries for HTTP 429 responses.
 *
 * Automatic retries are disabled by default.
 */
export default interface TicketBaiWsRetryOptions {
  /**
   * Maximum number of additional attempts.
   * A value of zero disables automatic retries.
   * @default 0
   */
  readonly maxRetries?: number;

  /**
   * Initial retry delay in milliseconds.
   * @default 1000
   */
  readonly initialDelayMs?: number;

  /**
   * Maximum allowed delay for an individual retry.
   * @default 30000
   */
  readonly maxDelayMs?: number;

  /**
   * Exponential backoff multiplier.
   * @default 2
   */
  readonly backoffFactor?: number;

  /**
   * Additional random delay expressed as a fraction between 0 and 1.
   * A value of zero disables jitter.
   * @default 0.2
   */
  readonly jitter?: number;

  /**
   * HTTP methods eligible for automatic retries.
   * @default ['GET']
   */
  readonly methods?: readonly TicketBaiWsHttpMethod[];
}
