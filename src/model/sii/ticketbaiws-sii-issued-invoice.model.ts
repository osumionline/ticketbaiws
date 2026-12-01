import type {
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiListFilters,
} from './ticketbaiws-sii-list.model.js';
import type { TicketBaiWsSiiRecord } from './ticketbaiws-sii-record.model.js';

/**
 * Filters accepted when querying the SII issued
 * invoice book.
 *
 * The issued invoice resource automatically
 * applies the emitidas book filter.
 */
type TicketBaiWsListSiiIssuedInvoicesRequest = TicketBaiWsSiiListFilters;

/**
 * Record returned by the SII issued invoice book.
 */
type TicketBaiWsSiiIssuedInvoiceRecord = TicketBaiWsSiiRecord<'emitidas'>;

/**
 * Successful response from the issued invoice book.
 *
 * Records are returned from newest to oldest.
 */
type TicketBaiWsListSiiIssuedInvoicesResponse =
  TicketBaiWsListSiiRecordsResponse<'emitidas'>;

export type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
};
