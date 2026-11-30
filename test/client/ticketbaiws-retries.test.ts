import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  TicketBaiWsApiError,
  TicketBaiWsClient,
  TicketBaiWsConfigurationError,
  TicketBaiWsHttpError,
  TicketBaiWsNetworkError,
} from '../../src/index.js';

import type { TicketBaiWsRetryOptions } from '../../src/index.js';

import TicketBaiWsHttpClient from '../../src/client/ticketbaiws-http-client.js';

const SUCCESS_RESPONSE = {
  result: 'OK',
  return: [],
  msg: null,
};

function createSuccessResponse(): Response {
  return new Response(JSON.stringify(SUCCESS_RESPONSE), {
    status: 200,
  });
}

function createRateLimitResponse(
  retryAfter: string | null = null,
  body = 'Rate limit exceeded',
): Response {
  const headers = new Headers();

  if (retryAfter !== null) {
    headers.set('Retry-After', retryAfter);
  }

  return new Response(body, {
    status: 429,
    headers,
  });
}

function createHttpClient(
  fetchImplementation: typeof globalThis.fetch,
  retryOptions: TicketBaiWsRetryOptions = {
    maxRetries: 3,
    jitter: 0,
  },
): TicketBaiWsHttpClient {
  return new TicketBaiWsHttpClient(
    'https://api-test.ticketbaiws.eus/',
    'test-token',
    '00000014Z',
    fetchImplementation,
    retryOptions,
  );
}

describe('TicketBaiWS automatic retries', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers();
  });

  afterEach((): void => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('retries HTTP 429 through the public client', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse())
      .mockResolvedValueOnce(createSuccessResponse());

    const client = new TicketBaiWsClient({
      token: 'test-token',
      issuerNif: '00000014Z',
      environment: 'test',
      fetch: fetchImplementation,
      retry: {
        maxRetries: 1,
        initialDelayMs: 1000,
        jitter: 0,
      },
    });

    const request = client.system.status();

    expect(fetchImplementation).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(999);

    expect(fetchImplementation).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);

    await expect(request).resolves.toEqual(SUCCESS_RESPONSE);
  });

  it('does not retry a successful request', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createSuccessResponse());

    const client = createHttpClient(fetchImplementation);

    await expect(client.request('GET', 'status/')).resolves.toEqual(
      SUCCESS_RESPONSE,
    );

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits according to Retry-After', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse('5'))
      .mockResolvedValueOnce(createSuccessResponse());

    const client = createHttpClient(fetchImplementation);

    const request = client.request('GET', 'status/');

    await vi.advanceTimersByTimeAsync(4999);

    expect(fetchImplementation).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);

    await expect(request).resolves.toEqual(SUCCESS_RESPONSE);
  });

  it('increases the delay between successive retries', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse())
      .mockResolvedValueOnce(createRateLimitResponse())
      .mockResolvedValueOnce(createSuccessResponse());

    const client = createHttpClient(fetchImplementation);

    const request = client.request('GET', 'status/');

    await vi.advanceTimersByTimeAsync(1000);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1999);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1);

    expect(fetchImplementation).toHaveBeenCalledTimes(3);

    await expect(request).resolves.toEqual(SUCCESS_RESPONSE);
  });

  it('preserves the final HTTP error when retries are exhausted', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse('1', 'First error'))
      .mockResolvedValueOnce(createRateLimitResponse('2', 'Second error'))
      .mockResolvedValueOnce(createRateLimitResponse('10', 'Final error'));

    const client = createHttpClient(fetchImplementation, {
      maxRetries: 2,
      jitter: 0,
    });

    const request = client.request('GET', 'status/');

    const assertion = expect(request).rejects.toMatchObject({
      status: 429,
      retryAfter: '10',
      responseBody: 'Final error',
    });

    await vi.runAllTimersAsync();
    await assertion;

    expect(fetchImplementation).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry when Retry-After exceeds the maximum delay', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse('60'));

    const client = createHttpClient(fetchImplementation);

    await expect(client.request('GET', 'status/')).rejects.toMatchObject({
      status: 429,
      retryAfter: '60',
    });

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry HTTP 503 responses', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(
        new Response('Service unavailable', {
          status: 503,
          headers: {
            'Retry-After': '5',
          },
        }),
      );

    const client = createHttpClient(fetchImplementation);

    await expect(client.request('GET', 'status/')).rejects.toMatchObject({
      status: 503,
      retryAfter: '5',
    });

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry network errors', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValueOnce(new Error('Network failure'));

    const client = createHttpClient(fetchImplementation);

    await expect(client.request('GET', 'status/')).rejects.toBeInstanceOf(
      TicketBaiWsNetworkError,
    );

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry TicketBaiWS API errors', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            result: 'ERROR',
            return: null,
            msg: 'Operation failed',
          }),
          {
            status: 200,
          },
        ),
      );

    const client = createHttpClient(fetchImplementation);

    await expect(client.request('GET', 'status/')).rejects.toBeInstanceOf(
      TicketBaiWsApiError,
    );

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry POST requests when restricted to GET', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse());

    const client = createHttpClient(fetchImplementation, {
      maxRetries: 3,
      methods: ['GET'],
      jitter: 0,
    });

    await expect(
      client.request('POST', 'facturas/', {
        json: {
          serie: 'A',
          numero: '1',
        },
      }),
    ).rejects.toBeInstanceOf(TicketBaiWsHttpError);

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['POST', 'PUT', 'DELETE'] as const)(
    'retries %s requests without explicitly configuring methods',
    async (method): Promise<void> => {
      const fetchImplementation = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(createRateLimitResponse())
        .mockResolvedValueOnce(createSuccessResponse());

      const client = createHttpClient(fetchImplementation, {
        maxRetries: 1,
        initialDelayMs: 1000,
        jitter: 0,
      });

      const payload = {
        serie: 'A',
        numero: '1',
      };

      const request = client.request(method, 'facturas/', {
        json: payload,
      });

      expect(fetchImplementation).toHaveBeenCalledTimes(1);

      await vi.advanceTimersByTimeAsync(999);

      expect(fetchImplementation).toHaveBeenCalledTimes(1);

      await vi.advanceTimersByTimeAsync(1);

      await expect(request).resolves.toEqual(SUCCESS_RESPONSE);

      expect(fetchImplementation).toHaveBeenCalledTimes(2);

      const [firstUrl, firstInit] = fetchImplementation.mock.calls[0] ?? [];

      const [secondUrl, secondInit] = fetchImplementation.mock.calls[1] ?? [];

      expect(secondUrl).toBe(firstUrl);
      expect(firstInit?.method).toBe(method);
      expect(secondInit?.method).toBe(method);
      expect(firstInit?.body).toBe(JSON.stringify(payload));
      expect(secondInit?.body).toBe(firstInit?.body);

      expect(vi.getTimerCount()).toBe(0);
    },
  );

  it('does not retry POST requests when retries are not enabled', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse('30'));

    const client = new TicketBaiWsHttpClient(
      'https://api-test.ticketbaiws.eus/',
      'test-token',
      '00000014Z',
      fetchImplementation,
    );

    await expect(
      client.request('POST', 'facturas/', {
        json: {
          serie: 'A',
          numero: '1',
        },
      }),
    ).rejects.toMatchObject({
      status: 429,
      retryAfter: '30',
    });

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('retries POST requests when explicitly enabled', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse())
      .mockResolvedValueOnce(createSuccessResponse());

    const client = createHttpClient(fetchImplementation, {
      maxRetries: 1,
      methods: ['POST'],
      jitter: 0,
    });

    const payload = {
      serie: 'A',
      numero: '1',
    };

    const request = client.request('POST', 'facturas/', {
      json: payload,
    });

    await vi.runAllTimersAsync();

    await expect(request).resolves.toEqual(SUCCESS_RESPONSE);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);

    const [firstUrl, firstInit] = fetchImplementation.mock.calls[0] ?? [];

    const [secondUrl, secondInit] = fetchImplementation.mock.calls[1] ?? [];

    expect(secondUrl).toBe(firstUrl);

    expect(secondInit?.method).toBe('POST');

    expect(firstInit?.body).toBe(JSON.stringify(payload));
    expect(secondInit?.body).toBe(firstInit?.body);

    const headers = new Headers(secondInit?.headers);

    expect(headers.get('Token')).toBe('test-token');
    expect(headers.get('Nif')).toBe('00000014Z');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('does not retry streaming request bodies', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse());

    const client = createHttpClient(fetchImplementation, {
      maxRetries: 1,
      methods: ['POST'],
      jitter: 0,
    });

    const body = new ReadableStream<Uint8Array>();

    await expect(
      client.request('POST', 'facturas/', {
        body,
      }),
    ).rejects.toBeInstanceOf(TicketBaiWsHttpError);

    expect(fetchImplementation).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('preserves PENDING responses after retrying', async (): Promise<void> => {
    const pendingResponse = {
      result: 'PENDING',
      return: [],
      msg: null,
    };

    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(createRateLimitResponse())
      .mockResolvedValueOnce(
        new Response(JSON.stringify(pendingResponse), {
          status: 200,
        }),
      );

    const client = createHttpClient(fetchImplementation);

    const request = client.request('GET', 'status/', {
      allowPending: true,
    });

    await vi.runAllTimersAsync();

    await expect(request).resolves.toEqual(pendingResponse);

    expect(fetchImplementation).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid retry options through the public client', (): void => {
    const fetchImplementation = vi.fn<typeof globalThis.fetch>();

    expect(
      (): TicketBaiWsClient =>
        new TicketBaiWsClient({
          token: 'test-token',
          issuerNif: '00000014Z',
          environment: 'test',
          fetch: fetchImplementation,
          retry: {
            maxRetries: -1,
          },
        }),
    ).toThrow(TicketBaiWsConfigurationError);

    expect(fetchImplementation).not.toHaveBeenCalled();
  });
});
