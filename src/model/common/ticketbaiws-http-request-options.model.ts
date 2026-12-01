import type { TicketBaiWsQueryParams } from './ticketbaiws-query-params.model.js';

export default interface TicketBaiWsHttpRequestOptions {
  readonly query?: TicketBaiWsQueryParams;
  readonly json?: unknown;
  readonly body?: BodyInit;
  readonly allowPending?: boolean;

  /**
   * Allows PARTIAL responses for operations supporting
   * partial batch completion.
   *
   * Individual operation results are preserved without
   * throwing an API error for partial completion.
   *
   * @default false
   */
  readonly allowPartial?: boolean;

  /**
   * Restricts the request to the production environment.
   *
   * If enabled, the HTTP client rejects the request before
   * contacting the API when using any other environment.
   *
   * @default false
   */
  readonly productionOnly?: boolean;
}
