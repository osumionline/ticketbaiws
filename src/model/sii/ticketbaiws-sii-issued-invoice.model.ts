import type { TicketBaiWsSuccessResponse } from '../common/ticketbaiws-response.model.js';

import type { TicketBaiWsSiiRecord } from './ticketbaiws-sii-record.model.js';

import type { TicketBaiWsSiiStatus } from './ticketbaiws-sii.types.js';

/**
 * Filters accepted when querying the SII issued
 * invoice book.
 *
 * All filters are optional and can be combined.
 */
interface TicketBaiWsListSiiIssuedInvoicesRequest {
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
}

/**
 * Record returned by the SII issued invoice book.
 */
type TicketBaiWsSiiIssuedInvoiceRecord = TicketBaiWsSiiRecord;

/**
 * Successful response from the issued invoice book.
 *
 * Records are returned from newest to oldest.
 */
type TicketBaiWsListSiiIssuedInvoicesResponse = TicketBaiWsSuccessResponse<
  readonly TicketBaiWsSiiIssuedInvoiceRecord[]
>;

export type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
};
