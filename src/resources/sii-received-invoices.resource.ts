import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import type {
  TicketBaiWsCancelSiiReceivedInvoicesRequest,
  TicketBaiWsCancelSiiReceivedInvoicesResponse,
  TicketBaiWsListSiiReceivedInvoicesRequest,
  TicketBaiWsListSiiReceivedInvoicesResponse,
  TicketBaiWsSiiReceivedInvoiceOperationResult,
  TicketBaiWsSiiReceivedInvoiceRecord,
  TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  TicketBaiWsSubmitSiiReceivedInvoicesResponse,
} from '../model/sii/ticketbaiws-sii-received-invoice.model.js';

class TicketBaiWsSiiReceivedInvoicesResource {
  constructor(private readonly httpClient: TicketBaiWsHttpClient) {}

  /**
   * Lists records from the SII received invoice book.
   *
   * Records are returned from newest to oldest.
   * All query filters are optional and can be combined.
   *
   * @param filters Optional filters for received invoice records.
   * @returns The SII received invoice query response.
   */
  async list(
    filters: TicketBaiWsListSiiReceivedInvoicesRequest = {},
  ): Promise<TicketBaiWsListSiiReceivedInvoicesResponse> {
    return this.httpClient.request<
      readonly TicketBaiWsSiiReceivedInvoiceRecord[]
    >('GET', 'sii-recibidas/', {
      query: {
        serie: filters.serie,
        numero: filters.numero,
        factura: filters.factura,
        estado: filters.estado,
        desde: filters.desde,
        hasta: filters.hasta,
        limite: filters.limite,
        nif_emisor: filters.nif_emisor,
      },
    });
  }

  /**
   * Submits received invoices to the SII.
   *
   * TicketBaiWS determines whether each invoice must be
   * registered as a new record or sent as a modification.
   *
   * Multiple invoices can be submitted in a single batch.
   * Individual invoice errors are returned as part of the
   * batch response when the general API result is OK.
   *
   * @param data Received invoices and optional synchronous mode.
   * @returns The individual processing results for the invoices.
   */
  async submit(
    data: TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  ): Promise<TicketBaiWsSubmitSiiReceivedInvoicesResponse> {
    return this.httpClient.request<
      readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]
    >('POST', 'sii-recibidas/', {
      json: data,
    });
  }

  /**
   * Cancels received invoices in the SII.
   *
   * TicketBaiWS discards invoices that have not yet been
   * submitted and requests cancellation of invoices already
   * registered by the tax authority.
   *
   * Individual invoice errors are returned as part of the
   * batch response when the general API result is OK.
   *
   * @param data Invoices to cancel and optional synchronous mode.
   * @returns The individual processing results for the invoices.
   */
  async cancel(
    data: TicketBaiWsCancelSiiReceivedInvoicesRequest,
  ): Promise<TicketBaiWsCancelSiiReceivedInvoicesResponse> {
    return this.httpClient.request<
      readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]
    >('DELETE', 'sii-recibidas/', {
      json: data,
    });
  }
}

export default TicketBaiWsSiiReceivedInvoicesResource;
