import TicketBaiWsConfigurationError from '../errors/ticketbaiws-configuration-error.js';
import TicketBaiWsHttpError from '../errors/ticketbaiws-http-error.js';
import type TicketBaiWsHttpMethod from '../model/common/ticketbaiws-http-method.type.js';
import type TicketBaiWsRetryOptions from '../model/common/ticketbaiws-retry-options.model.js';

const MAX_TIMER_DELAY_MS = 2_147_483_647;

const HTTP_METHODS: readonly TicketBaiWsHttpMethod[] = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
];

class TicketBaiWsRetryPolicy {
  private readonly maxRetries: number;
  private readonly initialDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly backoffFactor: number;
  private readonly jitter: number;
  private readonly methods: ReadonlySet<TicketBaiWsHttpMethod>;

  /**
   * Creates and validates a retry policy.
   *
   * @param options Optional retry configuration.
   * @throws {TicketBaiWsConfigurationError} If the configuration is invalid.
   */
  constructor(options: TicketBaiWsRetryOptions = {}) {
    if (
      typeof options !== 'object' ||
      options === null ||
      Array.isArray(options)
    ) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry options must be an object.',
      );
    }

    const {
      maxRetries = 0,
      initialDelayMs = 1000,
      maxDelayMs = 30000,
      backoffFactor = 2,
      jitter = 0.2,
      methods = HTTP_METHODS,
    } = options;

    if (!Number.isSafeInteger(maxRetries) || maxRetries < 0) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry maxRetries must be a non-negative integer.',
      );
    }

    if (
      !Number.isSafeInteger(initialDelayMs) ||
      initialDelayMs < 1 ||
      initialDelayMs > MAX_TIMER_DELAY_MS
    ) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry initialDelayMs must be a valid positive timer delay.',
      );
    }

    if (
      !Number.isSafeInteger(maxDelayMs) ||
      maxDelayMs < initialDelayMs ||
      maxDelayMs > MAX_TIMER_DELAY_MS
    ) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry maxDelayMs must be a valid timer delay greater than or equal to initialDelayMs.',
      );
    }

    if (!Number.isFinite(backoffFactor) || backoffFactor < 1) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry backoffFactor must be greater than or equal to 1.',
      );
    }

    if (!Number.isFinite(jitter) || jitter < 0 || jitter > 1) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry jitter must be between 0 and 1.',
      );
    }

    if (
      !Array.isArray(methods) ||
      !Array.from(methods).every((method): boolean =>
        HTTP_METHODS.includes(method),
      )
    ) {
      throw new TicketBaiWsConfigurationError(
        'TicketBaiWS retry methods must contain valid HTTP methods.',
      );
    }

    this.maxRetries = maxRetries;
    this.initialDelayMs = initialDelayMs;
    this.maxDelayMs = maxDelayMs;
    this.backoffFactor = backoffFactor;
    this.jitter = jitter;
    this.methods = new Set(methods);
  }

  /**
   * Determines whether a failed request can be retried
   * and calculates the required delay.
   *
   * @param method HTTP method of the failed request.
   * @param retriesPerformed Number of retries already performed.
   * @param error Error returned by the failed request.
   * @returns Delay in milliseconds, or null if no retry is allowed.
   */
  getDelay(
    method: TicketBaiWsHttpMethod,
    retriesPerformed: number,
    error: unknown,
  ): number | null {
    if (
      !(error instanceof TicketBaiWsHttpError) ||
      error.status !== 429 ||
      retriesPerformed >= this.maxRetries ||
      !this.methods.has(method)
    ) {
      return null;
    }

    const retryAfterMs: number | null = this.parseRetryAfter(error.retryAfter);

    if (retryAfterMs !== null && retryAfterMs > this.maxDelayMs) {
      return null;
    }

    const exponentialDelay: number = Math.min(
      this.maxDelayMs,
      this.initialDelayMs * Math.pow(this.backoffFactor, retriesPerformed),
    );

    const minimumDelay: number = Math.max(exponentialDelay, retryAfterMs ?? 0);

    const jitterDelay: number =
      this.jitter === 0 ? 0 : minimumDelay * this.jitter * Math.random();

    return Math.min(this.maxDelayMs, Math.ceil(minimumDelay + jitterDelay));
  }

  /**
   * Parses a Retry-After header expressed as delay-seconds
   * or as an HTTP date.
   *
   * @param retryAfter Original Retry-After header value.
   * @returns Delay in milliseconds, or null if the header is invalid.
   */
  private parseRetryAfter(retryAfter: string | null): number | null {
    if (retryAfter === null) {
      return null;
    }

    const value: string = retryAfter.trim();

    if (/^\d+$/.test(value)) {
      return Number(value) * 1000;
    }

    const imfFixdate =
      /^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/;

    const rfc850Date =
      /^[A-Za-z]+, \d{2}-[A-Za-z]{3}-\d{2} \d{2}:\d{2}:\d{2} GMT$/;

    const asctimeDate =
      /^[A-Za-z]{3} [A-Za-z]{3} (?: \d|\d{2}) \d{2}:\d{2}:\d{2} \d{4}$/;

    let date: number;

    if (imfFixdate.test(value) || rfc850Date.test(value)) {
      date = Date.parse(value);
    } else if (asctimeDate.test(value)) {
      date = Date.parse(`${value} GMT`);
    } else {
      return null;
    }

    if (!Number.isFinite(date)) {
      return null;
    }

    return Math.max(0, date - Date.now());
  }
}

export default TicketBaiWsRetryPolicy;
