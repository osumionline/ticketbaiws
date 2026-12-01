import type { TicketBaiWsSuccessResponse } from '../common/ticketbaiws-response.model.js';
import type { TicketBaiWsSiiRecord } from './ticketbaiws-sii-record.model.js';
import type {
  TicketBaiWsSiiBook,
  TicketBaiWsSiiStatus,
} from './ticketbaiws-sii.types.js';

/**
 * Common filters accepted by SII invoice queries.
 *
 * All filters are optional and can be combined.
 */
interface TicketBaiWsSiiListFilters {
  /**
   * Invoice series.
   */
  readonly serie?: string;

  /**
   * Invoice number.
   */
  readonly numero?: string;

  /**
   * Complete invoice identifier as declared to the SII.
   */
  readonly factura?: string;

  /**
   * Current SII record status.
   */
  readonly estado?: TicketBaiWsSiiStatus;

  /**
   * Start of the invoice issue date range,
   * in dd/mm/yyyy format.
   */
  readonly desde?: string;

  /**
   * End of the invoice issue date range,
   * in dd/mm/yyyy format.
   */
  readonly hasta?: string;

  /**
   * Maximum number of returned records.
   *
   * TicketBaiWS defaults to 100 and documents
   * a maximum of 1000.
   *
   * @default 100
   */
  readonly limite?: number;

  /**
   * Number of records to skip.
   *
   * Must be a non-negative integer.
   * Used together with limite for pagination.
   */
  readonly offset?: number;
}

/**
 * Filters accepted when querying the SII submission queue.
 */
interface TicketBaiWsListSiiRecordsRequest extends TicketBaiWsSiiListFilters {
  /**
   * Invoice book to query.
   *
   * When omitted, records from both invoice books
   * are returned.
   */
  readonly libro?: TicketBaiWsSiiBook;
}

/**
 * Successful response from an SII submission queue query.
 *
 * Records are returned from newest to oldest.
 */
type TicketBaiWsListSiiRecordsResponse<
  TBook extends TicketBaiWsSiiBook = TicketBaiWsSiiBook,
> = TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiRecord<TBook>[]>;

export type {
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiListFilters,
};
