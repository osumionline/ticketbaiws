import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';
import type {
  TicketBaiWsCancelLroeCashCollectionsRequest,
  TicketBaiWsListLroeCashCollectionsRequest,
  TicketBaiWsListLroeCashCollectionsResponse,
  TicketBaiWsListLroeCashCollectionsResult,
  TicketBaiWsLroeCashCollectionsMutationResponse,
  TicketBaiWsLroeCashCollectionsMutationResult,
  TicketBaiWsMutateLroeCashCollectionsRequest,
} from '../model/bizkaia/ticketbaiws-lroe-cash-collection.model.js';

class TicketBaiWsBizkaiaLroeCashCollectionsResource {
  constructor(private readonly httpClient: TicketBaiWsHttpClient) {}

  /**
   * Creates cash-collection records in the Bizkaia LROE.
   *
   * The batch may contain operations with or without an associated
   * invoice.
   *
   * @param data Fiscal year and cash collections to submit.
   * @returns The batch processing response for the submitted collections.
   */
  async create(
    data: TicketBaiWsMutateLroeCashCollectionsRequest,
  ): Promise<TicketBaiWsLroeCashCollectionsMutationResponse> {
    return this.httpClient.request<TicketBaiWsLroeCashCollectionsMutationResult>(
      'POST',
      'lroe-critcaja-cobros/',
      {
        json: data,
      },
    );
  }

  /**
   * Updates cash-collection records in the Bizkaia LROE.
   *
   * @param data Fiscal year and cash collections to update.
   * @returns The batch processing response for the updated collections.
   */
  async update(
    data: TicketBaiWsMutateLroeCashCollectionsRequest,
  ): Promise<TicketBaiWsLroeCashCollectionsMutationResponse> {
    return this.httpClient.request<TicketBaiWsLroeCashCollectionsMutationResult>(
      'PUT',
      'lroe-critcaja-cobros/',
      {
        json: data,
      },
    );
  }

  /**
   * Lists cash-collection records from the Bizkaia LROE.
   *
   * Monetary values returned by TicketBaiWS may be represented as
   * strings even when their write models use numbers.
   *
   * @param filters Fiscal year and optional query filters.
   * @returns The cash-collection query response.
   */
  async list(
    filters: TicketBaiWsListLroeCashCollectionsRequest,
  ): Promise<TicketBaiWsListLroeCashCollectionsResponse> {
    return this.httpClient.request<TicketBaiWsListLroeCashCollectionsResult>(
      'GET',
      'lroe-critcaja-cobros/',
      {
        query: {
          ejercicio: filters.ejercicio,
          fecha_factura_desde: filters.fecha_factura_desde,
          fecha_factura_hasta: filters.fecha_factura_hasta,
          fecha_operacion_desde: filters.fecha_operacion_desde,
          fecha_operacion_hasta: filters.fecha_operacion_hasta,
          fecha_cobro_desde: filters.fecha_cobro_desde,
          fecha_cobro_hasta: filters.fecha_cobro_hasta,
          tipo_ingreso: filters.tipo_ingreso,
          num_factura: filters.num_factura,
          epigrafe: filters.epigrafe,
          estado: filters.estado,
          pagina: filters.pagina,
        },
      },
    );
  }

  /**
   * Cancels cash-collection records in the Bizkaia LROE.
   *
   * The operation type must be explicitly specified.
   *
   * Invoice-related collections require the invoice number
   * and issue date.
   *
   * Collections without an invoice require the income type,
   * original operation date and line number.
   *
   * @param data Fiscal year and cash collections to cancel.
   * @returns The batch processing response for the cancelled collections.
   */
  async cancel(
    data: TicketBaiWsCancelLroeCashCollectionsRequest,
  ): Promise<TicketBaiWsLroeCashCollectionsMutationResponse> {
    return this.httpClient.request<TicketBaiWsLroeCashCollectionsMutationResult>(
      'DELETE',
      'lroe-critcaja-cobros/',
      {
        json: data,
      },
    );
  }
}

export default TicketBaiWsBizkaiaLroeCashCollectionsResource;
