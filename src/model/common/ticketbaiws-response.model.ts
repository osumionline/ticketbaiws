type TicketBaiWsResult = 'OK' | 'PENDING' | 'PARTIAL' | 'ERROR';

type TicketBaiWsMessage = string | readonly unknown[] | null;

interface TicketBaiWsResponse<T = unknown> {
  readonly result: TicketBaiWsResult;
  readonly return: T;
  readonly msg: TicketBaiWsMessage;
  readonly [key: string]: unknown;
}

interface TicketBaiWsSuccessResponse<
  T = unknown,
> extends TicketBaiWsResponse<T> {
  readonly result: 'OK';
}

interface TicketBaiWsPendingResponse<
  T = unknown,
> extends TicketBaiWsResponse<T> {
  readonly result: 'PENDING';
}

/**
 * Response from an operation that completed with
 * individual errors in part of the submitted batch.
 *
 * Introduced for SII received invoice submissions
 * and cancellations in OpenAPI 1.0.12.
 */
interface TicketBaiWsPartialResponse<
  T = unknown,
> extends TicketBaiWsResponse<T> {
  readonly result: 'PARTIAL';
}

/**
 * Response from an operation that supports both
 * successful and pending results.
 *
 * Preserves the existing OK and PENDING contract.
 */
type TicketBaiWsNonErrorResponse<T = unknown> =
  | TicketBaiWsSuccessResponse<T>
  | TicketBaiWsPendingResponse<T>;

/**
 * Response from a batch operation that supports
 * partial completion.
 *
 * Individual operation results must be inspected
 * to determine which entries completed successfully.
 */
type TicketBaiWsBatchResponse<T = unknown> =
  | TicketBaiWsSuccessResponse<T>
  | TicketBaiWsPartialResponse<T>;

interface TicketBaiWsErrorResponse extends TicketBaiWsResponse<unknown> {
  readonly result: 'ERROR';
}

export type {
  TicketBaiWsBatchResponse,
  TicketBaiWsErrorResponse,
  TicketBaiWsMessage,
  TicketBaiWsNonErrorResponse,
  TicketBaiWsPartialResponse,
  TicketBaiWsPendingResponse,
  TicketBaiWsResponse,
  TicketBaiWsResult,
  TicketBaiWsSuccessResponse,
};
