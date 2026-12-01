import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
} from '../model/sii/ticketbaiws-sii-issued-invoice.model.js';

import { listSiiRecords } from './sii-records.query.js';

class TicketBaiWsSiiIssuedInvoicesResource {
  constructor(private readonly httpClient: TicketBaiWsHttpClient) {}

  /**
   * Lists records from the SII issued invoice book.
   *
   * TicketBaiWS automatically manages SII reporting for invoices
   * created through the invoicing API when SII is enabled
   * for the company and issued invoice reporting applies.
   *
   * The emitidas book filter is always applied.
   * Records are returned from newest to oldest.
   *
   * @param filters Optional filters for issued invoice records.
   * @returns The SII issued invoice query response.
   */
  async list(
    filters: TicketBaiWsListSiiIssuedInvoicesRequest = {},
  ): Promise<TicketBaiWsListSiiIssuedInvoicesResponse> {
    return listSiiRecords(this.httpClient, {
      ...filters,
      libro: 'emitidas',
    });
  }
}

export default TicketBaiWsSiiIssuedInvoicesResource;
