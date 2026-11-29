import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import type {
  TicketBaiWsEpigraph,
  TicketBaiWsListEpigraphsResponse,
} from '../model/bizkaia/ticketbaiws-epigraph.model.js';

class TicketBaiWsBizkaiaEpigraphsResource {
  constructor(private readonly httpClient: TicketBaiWsHttpClient) {}

  /**
   * Lists the IAE epigraphs available for BATUZ/LROE Bizkaia.
   *
   * This operation is only available in production.
   *
   * @returns The TicketBaiWS epigraph list response.
   * @throws {TicketBaiWsConfigurationError} If production is not configured.
   */
  async list(): Promise<TicketBaiWsListEpigraphsResponse> {
    return this.httpClient.request<readonly TicketBaiWsEpigraph[]>(
      'GET',
      'epigrafes/',
      {
        productionOnly: true,
      },
    );
  }
}

export default TicketBaiWsBizkaiaEpigraphsResource;
