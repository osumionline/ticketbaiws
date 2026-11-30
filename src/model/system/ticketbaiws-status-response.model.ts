import type { TicketBaiWsSuccessResponse } from '../common/ticketbaiws-response.model.js';

/**
 * Successful system status response.
 *
 * TicketBaiWS returns null in the return property.
 * The service status is communicated through result and msg.
 */
type TicketBaiWsStatusResponse = TicketBaiWsSuccessResponse<null>;

export type { TicketBaiWsStatusResponse as default };
