import { afterEach, describe, expect, it, vi } from 'vitest';

import TicketBaiWsRetryPolicy from '../../src/client/ticketbaiws-retry-policy.js';
import TicketBaiWsConfigurationError from '../../src/errors/ticketbaiws-configuration-error.js';
import TicketBaiWsHttpError from '../../src/errors/ticketbaiws-http-error.js';
import type TicketBaiWsRetryOptions from '../../src/model/common/ticketbaiws-retry-options.model.js';

function createHttpError(
  retryAfter: string | null = null,
  status = 429,
): TicketBaiWsHttpError {
  return new TicketBaiWsHttpError(
    status,
    'HTTP error',
    'Request failed',
    retryAfter,
  );
}

describe('TicketBaiWsRetryPolicy', (): void => {
  afterEach((): void => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('disables retries for all HTTP methods by default', (): void => {
    const policy = new TicketBaiWsRetryPolicy();

    const error = createHttpError();

    expect(policy.getDelay('GET', 0, error)).toBeNull();
    expect(policy.getDelay('POST', 0, error)).toBeNull();
    expect(policy.getDelay('PUT', 0, error)).toBeNull();
    expect(policy.getDelay('DELETE', 0, error)).toBeNull();
  });

  it('disables retries when maxRetries is zero', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 0,
    });

    expect(policy.getDelay('GET', 0, createHttpError())).toBeNull();
  });

  it('uses exponential backoff', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 5,
      jitter: 0,
    });

    const error = createHttpError();

    expect(policy.getDelay('GET', 0, error)).toBe(1000);
    expect(policy.getDelay('GET', 1, error)).toBe(2000);
    expect(policy.getDelay('GET', 2, error)).toBe(4000);
    expect(policy.getDelay('GET', 3, error)).toBe(8000);
    expect(policy.getDelay('GET', 4, error)).toBe(16000);
    expect(policy.getDelay('GET', 5, error)).toBeNull();
  });

  it('supports a custom backoff factor', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 3,
      initialDelayMs: 100,
      backoffFactor: 3,
      jitter: 0,
    });

    const error = createHttpError();

    expect(policy.getDelay('GET', 0, error)).toBe(100);
    expect(policy.getDelay('GET', 1, error)).toBe(300);
    expect(policy.getDelay('GET', 2, error)).toBe(900);
  });

  it('caps exponential delays at maxDelayMs', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 5,
      maxDelayMs: 3000,
      jitter: 0,
    });

    const error = createHttpError();

    expect(policy.getDelay('GET', 2, error)).toBe(3000);
    expect(policy.getDelay('GET', 3, error)).toBe(3000);
  });

  it('applies configurable jitter', (): void => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      initialDelayMs: 1000,
      jitter: 0.2,
    });

    expect(policy.getDelay('GET', 0, createHttpError())).toBe(1100);
  });

  it('does not allow jitter to exceed maxDelayMs', (): void => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      initialDelayMs: 1000,
      maxDelayMs: 1100,
      jitter: 1,
    });

    expect(policy.getDelay('GET', 0, createHttpError())).toBe(1100);
  });

  it('respects Retry-After expressed in seconds', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    expect(policy.getDelay('GET', 0, createHttpError('5'))).toBe(5000);
  });

  it('does not reduce backoff when Retry-After is zero', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    expect(policy.getDelay('GET', 0, createHttpError('0'))).toBe(1000);
  });

  it('applies jitter after respecting Retry-After', (): void => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0.2,
    });

    expect(policy.getDelay('GET', 0, createHttpError('5'))).toBe(5500);
  });

  it('rejects retries exceeding maxDelayMs', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      maxDelayMs: 3000,
    });

    expect(policy.getDelay('GET', 0, createHttpError('10'))).toBeNull();
  });

  it('rejects extremely large Retry-After values', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
    });

    expect(
      policy.getDelay('GET', 0, createHttpError('9'.repeat(400))),
    ).toBeNull();
  });

  it('accepts Retry-After equal to maxDelayMs', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      maxDelayMs: 5000,
    });

    expect(policy.getDelay('GET', 0, createHttpError('5'))).toBe(5000);
  });

  it.each([
    'Sun, 29 Nov 2026 10:00:05 GMT',
    'Sunday, 29-Nov-26 10:00:05 GMT',
    'Sun Nov 29 10:00:05 2026',
  ])('supports HTTP date format: %s', (retryAfter: string): void => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date('2026-11-29T10:00:00Z'));

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    expect(policy.getDelay('GET', 0, createHttpError(retryAfter))).toBe(5000);
  });

  it('uses backoff when Retry-After is a past date', (): void => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date('2026-11-29T10:00:00Z'));

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    expect(
      policy.getDelay(
        'GET',
        0,
        createHttpError('Sun, 29 Nov 2026 09:59:55 GMT'),
      ),
    ).toBe(1000);
  });

  it.each([
    '',
    'invalid',
    '-5',
    '1.5',
    '10 seconds',
    'Sun, 99 Nov 2026 10:00:00 GMT',
  ])('uses backoff for invalid Retry-After: %s', (retryAfter: string): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    expect(policy.getDelay('GET', 0, createHttpError(retryAfter))).toBe(1000);
  });

  it.each([400, 401, 403, 404, 500, 502, 503, 504])(
    'does not retry HTTP status %s',
    (status: number): void => {
      const policy = new TicketBaiWsRetryPolicy({
        maxRetries: 3,
      });

      expect(
        policy.getDelay('GET', 0, createHttpError(null, status)),
      ).toBeNull();
    },
  );

  it('does not retry non-HTTP errors', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 3,
    });

    expect(policy.getDelay('GET', 0, new Error('Failure'))).toBeNull();
  });

  it('allows retries for all supported HTTP methods when enabled', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      jitter: 0,
    });

    const error = createHttpError();

    expect(policy.getDelay('GET', 0, error)).toBe(1000);
    expect(policy.getDelay('POST', 0, error)).toBe(1000);
    expect(policy.getDelay('PUT', 0, error)).toBe(1000);
    expect(policy.getDelay('DELETE', 0, error)).toBe(1000);
  });

  it('supports explicitly restricted HTTP methods', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      methods: ['GET', 'POST'],
      jitter: 0,
    });

    const error = createHttpError();

    expect(policy.getDelay('GET', 0, error)).toBe(1000);
    expect(policy.getDelay('POST', 0, error)).toBe(1000);
    expect(policy.getDelay('PUT', 0, error)).toBeNull();
    expect(policy.getDelay('DELETE', 0, error)).toBeNull();
  });

  it('supports an empty list of methods', (): void => {
    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      methods: [],
    });

    expect(policy.getDelay('GET', 0, createHttpError())).toBeNull();
  });

  it('does not retain a mutable reference to methods', (): void => {
    const methods: ('GET' | 'POST')[] = ['GET'];

    const policy = new TicketBaiWsRetryPolicy({
      maxRetries: 1,
      methods,
      jitter: 0,
    });

    methods.push('POST');

    expect(policy.getDelay('POST', 0, createHttpError())).toBeNull();
  });

  it.each([
    null,
    [],
    true,
    'invalid',
    { maxRetries: -1 },
    { maxRetries: 1.5 },
    { maxRetries: Infinity },
    { maxRetries: '3' },
    { initialDelayMs: 0 },
    { initialDelayMs: -1 },
    { initialDelayMs: 1.5 },
    { initialDelayMs: Infinity },
    { initialDelayMs: 2_147_483_648 },
    { maxDelayMs: 500 },
    { maxDelayMs: 1.5 },
    { maxDelayMs: Infinity },
    { maxDelayMs: 2_147_483_648 },
    { backoffFactor: 0.5 },
    { backoffFactor: Infinity },
    { backoffFactor: NaN },
    { jitter: -0.1 },
    { jitter: 1.1 },
    { jitter: NaN },
    { methods: ['PATCH'] },
    { methods: 'GET' },
    { methods: null },
  ])('rejects invalid retry configuration: %j', (options: unknown): void => {
    expect(
      (): TicketBaiWsRetryPolicy =>
        new TicketBaiWsRetryPolicy(options as TicketBaiWsRetryOptions),
    ).toThrow(TicketBaiWsConfigurationError);
  });
});
