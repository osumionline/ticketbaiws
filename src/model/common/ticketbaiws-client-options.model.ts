import type TicketBaiWsEnvironment from './ticketbaiws-environment.type.js';
import type TicketBaiWsRetryOptions from './ticketbaiws-retry-options.model.js';

export default interface TicketBaiWsClientOptions {
  readonly token: string;
  readonly issuerNif: string;
  readonly environment: TicketBaiWsEnvironment;
  readonly fetch?: typeof globalThis.fetch;
  readonly retry?: TicketBaiWsRetryOptions;
}
