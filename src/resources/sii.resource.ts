import TicketBaiWsHttpClient from '../client/ticketbaiws-http-client.js';

import TicketBaiWsSiiIssuedInvoicesResource from './sii-issued-invoices.resource.js';
import TicketBaiWsSiiReceivedInvoicesResource from './sii-received-invoices.resource.js';

class TicketBaiWsSiiResource {
  readonly issuedInvoices: TicketBaiWsSiiIssuedInvoicesResource;
  readonly receivedInvoices: TicketBaiWsSiiReceivedInvoicesResource;

  constructor(httpClient: TicketBaiWsHttpClient) {
    this.issuedInvoices = new TicketBaiWsSiiIssuedInvoicesResource(httpClient);

    this.receivedInvoices = new TicketBaiWsSiiReceivedInvoicesResource(
      httpClient,
    );
  }
}

export default TicketBaiWsSiiResource;
