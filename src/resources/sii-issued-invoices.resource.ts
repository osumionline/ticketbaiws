import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
} from '../model/sii/ticketbaiws-sii-issued-invoice.model.js';

class TicketBaiWsSiiIssuedInvoicesResource {
  constructor(private readonly httpClient: TicketBaiWsHttpClient) {}

  /**
   * Lists records from the SII issued invoice book.
   *
   * TicketBaiWS automatically manages SII reporting for invoices
   * created through the invoicing API when SII is enabled
   * for the company.
   *
   * Records are returned from newest to oldest.
   * All query filters are optional and can be combined.
   *
   * @param filters Optional filters for issued invoice records.
   * @returns The SII issued invoice query response.
   */
  async list(
    filters: TicketBaiWsListSiiIssuedInvoicesRequest = {},
  ): Promise<TicketBaiWsListSiiIssuedInvoicesResponse> {
    return this.httpClient.request<
      readonly TicketBaiWsSiiIssuedInvoiceRecord[]
    >('GET', 'sii-envios/', {
      query: {
        serie: filters.serie,
        numero: filters.numero,
        factura: filters.factura,
        estado: filters.estado,
        desde: filters.desde,
        hasta: filters.hasta,
        limite: filters.limite,
      },
    });
  }
}

export default TicketBaiWsSiiIssuedInvoicesResource;
