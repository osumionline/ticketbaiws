import TicketBaiWsApiError from '../errors/ticketbaiws-api-error.js';
import TicketBaiWsConfigurationError from '../errors/ticketbaiws-configuration-error.js';
import TicketBaiWsHttpError from '../errors/ticketbaiws-http-error.js';
import TicketBaiWsNetworkError from '../errors/ticketbaiws-network-error.js';
import TicketBaiWsResponseError from '../errors/ticketbaiws-response-error.js';
import type TicketBaiWsHttpMethod from '../model/common/ticketbaiws-http-method.type.js';
import type TicketBaiWsHttpRequestOptions from '../model/common/ticketbaiws-http-request-options.model.js';
import type {
  TicketBaiWsBatchResponse,
  TicketBaiWsErrorResponse,
  TicketBaiWsNonErrorResponse,
  TicketBaiWsPartialResponse,
  TicketBaiWsResponse,
  TicketBaiWsSuccessResponse,
} from '../model/common/ticketbaiws-response.model.js';
import type TicketBaiWsRetryOptions from '../model/common/ticketbaiws-retry-options.model.js';
import TicketBaiWsRetryPolicy from './ticketbaiws-retry-policy.js';
import TICKETBAIWS_BASE_URLS from './ticketbaiws.constants.js';

class TicketBaiWsHttpClient {
  private readonly retryPolicy: TicketBaiWsRetryPolicy;

  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
    private readonly issuerNif: string,
    private readonly fetchImplementation: typeof globalThis.fetch,
    retryOptions?: TicketBaiWsRetryOptions,
  ) {
    this.retryPolicy = new TicketBaiWsRetryPolicy(retryOptions);
  }

  async request<T = unknown>(
    method: TicketBaiWsHttpMethod,
    resource: string,
    options: TicketBaiWsHttpRequestOptions & {
      readonly allowPending: true;
      readonly allowPartial?: false;
    },
  ): Promise<TicketBaiWsNonErrorResponse<T>>;

  async request<T = unknown>(
    method: TicketBaiWsHttpMethod,
    resource: string,
    options: TicketBaiWsHttpRequestOptions & {
      readonly allowPending?: false;
      readonly allowPartial: true;
    },
  ): Promise<TicketBaiWsBatchResponse<T>>;

  async request<T = unknown>(
    method: TicketBaiWsHttpMethod,
    resource: string,
    options?: TicketBaiWsHttpRequestOptions & {
      readonly allowPending?: false;
      readonly allowPartial?: false;
    },
  ): Promise<TicketBaiWsSuccessResponse<T>>;

  async request<T = unknown>(
    method: TicketBaiWsHttpMethod,
    resource: string,
    options: TicketBaiWsHttpRequestOptions = {},
  ): Promise<TicketBaiWsNonErrorResponse<T> | TicketBaiWsPartialResponse<T>> {
    if (
      options.productionOnly === true &&
      this.baseUrl !== TICKETBAIWS_BASE_URLS.production
    ) {
      throw new TicketBaiWsConfigurationError(
        'This TicketBaiWS operation is only available in the production environment.',
      );
    }

    const url: URL = this.createUrl(resource, options);

    const headers: Headers = this.createHeaders();

    const requestInit: RequestInit = {
      method,
      headers,
    };

    if (options.json !== undefined) {
      headers.set('Content-Type', 'application/json');

      requestInit.body = JSON.stringify(options.json);
    } else if (options.body !== undefined) {
      requestInit.body = options.body;
    }

    for (let retriesPerformed = 0; ; retriesPerformed++) {
      let response: Response;

      try {
        response = await this.fetchImplementation(url.toString(), requestInit);
      } catch (cause: unknown) {
        throw new TicketBaiWsNetworkError(cause);
      }

      try {
        return await this.processResponse<T>(
          response,
          options.allowPending === true,
          options.allowPartial === true,
        );
      } catch (error: unknown) {
        const delay: number | null = this.retryPolicy.getDelay(
          method,
          retriesPerformed,
          error,
        );

        if (delay === null) {
          throw error;
        }

        // Streaming request bodies cannot safely be sent again.
        const body = requestInit.body;

        if (typeof body === 'object' && body !== null && 'getReader' in body) {
          throw error;
        }

        await new Promise<void>((resolve): void => {
          setTimeout(resolve, delay);
        });
      }
    }
  }

  private createUrl(
    resource: string,
    options: TicketBaiWsHttpRequestOptions,
  ): URL {
    const url: URL = new URL(resource, this.baseUrl);

    if (options.query === undefined) {
      return url;
    }

    for (const [key, value] of Object.entries(options.query)) {
      if (value === null || value === undefined) {
        continue;
      }

      url.searchParams.set(key, String(value));
    }

    return url;
  }

  private createHeaders(): Headers {
    return new Headers({
      Accept: 'application/json',
      Token: this.token,
      Nif: this.issuerNif,
    });
  }

  private async processResponse<T>(
    response: Response,
    allowPending: boolean,
    allowPartial: boolean,
  ): Promise<TicketBaiWsNonErrorResponse<T> | TicketBaiWsPartialResponse<T>> {
    let responseBody: string;

    try {
      responseBody = await response.text();
    } catch (cause: unknown) {
      throw new TicketBaiWsResponseError(
        'Unable to read the TicketBaiWS response body.',
        '',
        {
          cause,
        },
      );
    }

    if (!response.ok) {
      throw new TicketBaiWsHttpError(
        response.status,
        response.statusText,
        responseBody,
        response.headers.get('Retry-After'),
      );
    }

    let parsedResponse: unknown;

    try {
      parsedResponse = JSON.parse(responseBody);
    } catch (cause: unknown) {
      throw new TicketBaiWsResponseError(
        'TicketBaiWS returned an invalid JSON response.',
        responseBody,
        {
          cause,
        },
      );
    }

    if (!this.isTicketBaiWsResponse(parsedResponse)) {
      throw new TicketBaiWsResponseError(
        'TicketBaiWS returned an invalid response structure.',
        responseBody,
      );
    }

    if (parsedResponse.result === 'ERROR') {
      throw new TicketBaiWsApiError(parsedResponse as TicketBaiWsErrorResponse);
    }

    if (parsedResponse.result === 'PENDING' && !allowPending) {
      throw new TicketBaiWsResponseError(
        'TicketBaiWS returned an unexpected PENDING response.',
        responseBody,
      );
    }

    if (parsedResponse.result === 'PARTIAL' && !allowPartial) {
      throw new TicketBaiWsResponseError(
        'TicketBaiWS returned an unexpected PARTIAL response.',
        responseBody,
      );
    }

    return parsedResponse as
      | TicketBaiWsNonErrorResponse<T>
      | TicketBaiWsPartialResponse<T>;
  }

  private isTicketBaiWsResponse(
    value: unknown,
  ): value is TicketBaiWsResponse<unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const response: Record<string, unknown> = value as Record<string, unknown>;

    if (
      !Object.hasOwn(response, 'result') ||
      (response['result'] !== 'OK' &&
        response['result'] !== 'PENDING' &&
        response['result'] !== 'PARTIAL' &&
        response['result'] !== 'ERROR')
    ) {
      return false;
    }

    if (!Object.hasOwn(response, 'return')) {
      return false;
    }

    if (!Object.hasOwn(response, 'msg')) {
      return false;
    }

    return (
      response['msg'] === null ||
      typeof response['msg'] === 'string' ||
      Array.isArray(response['msg'])
    );
  }
}

export default TicketBaiWsHttpClient;
