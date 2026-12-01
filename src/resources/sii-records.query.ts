import type TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';
import type { TicketBaiWsQueryParams } from '../model/common/ticketbaiws-query-params.model.js';
import type {
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiListFilters,
} from '../model/sii/ticketbaiws-sii-list.model.js';
import type { TicketBaiWsSiiRecord } from '../model/sii/ticketbaiws-sii-record.model.js';
import type { TicketBaiWsSiiBook } from '../model/sii/ticketbaiws-sii.types.js';

/**
 * Builds the common query parameters accepted
 * by both SII invoice query endpoints.
 *
 * Only documented query parameters are forwarded.
 *
 * @param filters Common SII query filters.
 * @returns Query parameters for the HTTP client.
 */
function createSiiListQuery(
  filters: TicketBaiWsSiiListFilters,
): TicketBaiWsQueryParams {
  return {
    serie: filters.serie,
    numero: filters.numero,
    factura: filters.factura,
    estado: filters.estado,
    desde: filters.desde,
    hasta: filters.hasta,
    limite: filters.limite,
    offset: filters.offset,
  };
}

/**
 * Queries records from a specific SII invoice book.
 *
 * @param httpClient Shared TicketBaiWS HTTP client.
 * @param filters Query filters including the invoice book.
 * @returns Records from the specified invoice book.
 */
function listSiiRecords<TBook extends TicketBaiWsSiiBook>(
  httpClient: TicketBaiWsHttpClient,
  filters: TicketBaiWsListSiiRecordsRequest & {
    readonly libro: TBook;
  },
): Promise<TicketBaiWsListSiiRecordsResponse<TBook>>;

/**
 * Queries records from the SII submission queue.
 *
 * @param httpClient Shared TicketBaiWS HTTP client.
 * @param filters Optional query filters.
 * @returns Records matching the query filters.
 */
function listSiiRecords(
  httpClient: TicketBaiWsHttpClient,
  filters?: TicketBaiWsListSiiRecordsRequest,
): Promise<TicketBaiWsListSiiRecordsResponse>;

/**
 * Sends a query to the SII submission queue endpoint.
 *
 * @param httpClient Shared TicketBaiWS HTTP client.
 * @param filters Optional query filters.
 * @returns The successful SII query response.
 */
async function listSiiRecords(
  httpClient: TicketBaiWsHttpClient,
  filters: TicketBaiWsListSiiRecordsRequest = {},
): Promise<TicketBaiWsListSiiRecordsResponse> {
  return httpClient.request<readonly TicketBaiWsSiiRecord[]>(
    'GET',
    'sii-envios/',
    {
      query: {
        ...createSiiListQuery(filters),
        libro: filters.libro,
      },
    },
  );
}

export { createSiiListQuery, listSiiRecords };
