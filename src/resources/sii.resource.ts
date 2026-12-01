import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import type {
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsListSiiRecordsResponse,
} from '../model/sii/ticketbaiws-sii-list.model.js';

import TicketBaiWsSiiIssuedInvoicesResource from './sii-issued-invoices.resource.js';
import TicketBaiWsSiiReceivedInvoicesResource from './sii-received-invoices.resource.js';
import { listSiiRecords } from './sii-records.query.js';

/**
 * Provides access to the SII submission queue
 * and its invoice book resources.
 */
class TicketBaiWsSiiResource {
  readonly issuedInvoices: TicketBaiWsSiiIssuedInvoicesResource;
  readonly receivedInvoices: TicketBaiWsSiiReceivedInvoicesResource;

  constructor(private readonly httpClient: TicketBaiWsHttpClient) {
    this.issuedInvoices = new TicketBaiWsSiiIssuedInvoicesResource(httpClient);

    this.receivedInvoices = new TicketBaiWsSiiReceivedInvoicesResource(
      httpClient,
    );
  }

  /**
   * Lists records from the SII submission queue.
   *
   * Includes both invoice books unless the libro
   * filter is provided.
   *
   * Records are returned from newest to oldest.
   * Pagination is controlled using limite and offset.
   *
   * @param filters Optional SII record filters.
   * @returns The SII submission queue query response.
   */
  async list(
    filters: TicketBaiWsListSiiRecordsRequest = {},
  ): Promise<TicketBaiWsListSiiRecordsResponse> {
    return listSiiRecords(this.httpClient, filters);
  }
}

export default TicketBaiWsSiiResource;
