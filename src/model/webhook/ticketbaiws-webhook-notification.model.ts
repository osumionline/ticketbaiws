import type { TicketBaiWsSiiOperation } from '../sii/ticketbaiws-sii.types.js';
import type { TicketBaiWsWebhookEvent } from './ticketbaiws-webhook.model.js';

type TicketBaiWsWebhookNotificationEnvironment = 'test' | 'real';

/**
 * Headers sent by TicketBaiWS when delivering a webhook.
 *
 * X-TbaiWs-Topic is the canonical event identifier.
 * Header names are case-insensitive when read from Headers.
 *
 * Verify the signature against the exact raw request body
 * before trusting or processing a notification.
 */
interface TicketBaiWsWebhookNotificationHeaders {
  readonly 'X-TbaiWs-Id': string;
  readonly 'X-TbaiWs-Environment': TicketBaiWsWebhookNotificationEnvironment;
  readonly 'X-TbaiWs-Topic': TicketBaiWsWebhookEvent;
  readonly 'X-Tbaiws-Hmac-Sha256'?: string;
}

/**
 * Fields required in all webhook notification bodies.
 *
 * Guaranteed by the TicketBaiWS OpenAPI 1.0.9 contract.
 */
interface TicketBaiWsWebhookNotificationBase {
  readonly codigo_webhook: string;
  readonly nif: string;
}

/**
 * Error returned by the AEAT for an SPFE operation.
 *
 * The nested error schema does not declare required fields.
 */
interface TicketBaiWsWebhookSpfeError {
  readonly codigo?: string;
  readonly descripcion?: string;
}

/**
 * Notification sent after a TicketBAI or Verifactu
 * invoice changes its processing status.
 *
 * All fields are required by OpenAPI 1.0.9.
 */
interface TicketBaiWsInvoiceStatusWebhookNotification extends TicketBaiWsWebhookNotificationBase {
  readonly evento: 'cambio_estado';
  readonly serie: string;
  readonly numero: string;
  readonly fecha_emision: string;
  readonly estado: 'OK' | 'ERROR';
  readonly avisos: string | null;
}

/**
 * Notification containing the result of sending an
 * issued invoice to the AEAT SPFE.
 *
 * All fields are required by OpenAPI 1.0.9.
 */
interface TicketBaiWsSpfeSentWebhookNotification extends TicketBaiWsWebhookNotificationBase {
  readonly evento: 'spfe_envio';
  readonly serie: string;
  readonly numero: string;
  readonly fecha_emision: string;
  readonly nif_cliente: string;
  readonly tipo: string;
  readonly estado: 'OK' | 'ERROR';
  readonly errores: readonly TicketBaiWsWebhookSpfeError[];
  readonly localizador: string;
}

/**
 * Notification containing the processing result of
 * an SPFE payment, collection, rejection or non-payment.
 *
 * Date fields are required but may contain null.
 */
interface TicketBaiWsSpfeStatusWebhookNotification extends TicketBaiWsWebhookNotificationBase {
  readonly evento: 'spfe_estado';
  readonly id: number;
  readonly estado: 'pago' | 'cobro' | 'rechazo' | 'impago';
  readonly baja: boolean;
  readonly factura: string;
  readonly fecha_factura: string;
  readonly nif_emisor: string;
  readonly fecha: string | null;
  readonly vencimiento: string | null;
  readonly result: 'PENDING' | 'OK' | 'ERROR';
  readonly errores: readonly TicketBaiWsWebhookSpfeError[];
}

/**
 * Notification sent when a supplier invoice is received
 * through SPFE.
 *
 * The notification does not contain the UBL document.
 * All declared fields are required by OpenAPI 1.0.9.
 */
interface TicketBaiWsSpfeReceivedWebhookNotification extends TicketBaiWsWebhookNotificationBase {
  readonly evento: 'spfe_recibida';
  readonly id: number;
  readonly factura: string;
  readonly fecha_factura: string;
  readonly tipo_factura: string;
  readonly copia: boolean;
  readonly nif_emisor: string;
  readonly nombre_emisor: string;
  readonly base: number;
  readonly cuota: number;
  readonly total: number;
  readonly vencimiento: string | null;
  readonly estado: 'pendiente' | 'pagada' | 'rechazada';
  readonly localizador: string;
  readonly fecha_descarga: string | null;
}

/**
 * Processing status reported by an SII webhook notification.
 *
 * These values differ from the statuses returned when
 * querying the SII invoice books.
 */
type TicketBaiWsSiiWebhookStatus = 'OK' | 'ACEPTADO_CON_ERRORES' | 'ERROR';

/**
 * Error returned by the tax authority for an SII operation.
 *
 * OpenAPI 1.0.10 does not declare required properties
 * within individual error objects.
 */
interface TicketBaiWsWebhookSiiError {
  readonly codigo?: string;
  readonly descripcion?: string;
}

/**
 * Notification containing the result of submitting
 * an issued invoice to the SII.
 *
 * OpenAPI 1.0.10 contains inconsistencies in its required
 * properties and notification example.
 *
 * Some properties remain optional until their availability
 * and nullability are confirmed by TicketBaiWS.
 */
interface TicketBaiWsSiiSentWebhookNotification extends TicketBaiWsWebhookNotificationBase {
  readonly evento: 'sii_envio';
  readonly serie: string;
  readonly numero: string;

  /**
   * Invoice issue date in dd/mm/yyyy format.
   */
  readonly fecha_emision: string;

  /**
   * Processing status reported by the webhook.
   */
  readonly estado: TicketBaiWsSiiWebhookStatus;

  /**
   * Errors returned by the tax authority.
   */
  readonly errores?: readonly TicketBaiWsWebhookSiiError[];

  /**
   * SII invoice book.
   *
   * The current OpenAPI description only documents
   * notifications for issued invoices.
   */
  readonly libro?: 'emitidas';

  /**
   * Operation performed on the SII invoice record.
   */
  readonly operacion?: TicketBaiWsSiiOperation;

  /**
   * Secure verification code returned by the
   * tax authority.
   *
   * Availability and nullability remain to be confirmed.
   */
  readonly csv?: string | null;
}

/**
 * Associates each webhook topic with its corresponding
 * notification payload.
 */
interface TicketBaiWsWebhookNotificationByEvent {
  readonly cambio_estado: TicketBaiWsInvoiceStatusWebhookNotification;
  readonly spfe_envio: TicketBaiWsSpfeSentWebhookNotification;
  readonly spfe_estado: TicketBaiWsSpfeStatusWebhookNotification;
  readonly spfe_recibida: TicketBaiWsSpfeReceivedWebhookNotification;
  readonly sii_envio: TicketBaiWsSiiSentWebhookNotification;
}

/**
 * Union discriminated by the required evento property.
 */
type TicketBaiWsWebhookNotification =
  TicketBaiWsWebhookNotificationByEvent[TicketBaiWsWebhookEvent];

export type {
  TicketBaiWsInvoiceStatusWebhookNotification,
  TicketBaiWsSiiSentWebhookNotification,
  TicketBaiWsSiiWebhookStatus,
  TicketBaiWsSpfeReceivedWebhookNotification,
  TicketBaiWsSpfeSentWebhookNotification,
  TicketBaiWsSpfeStatusWebhookNotification,
  TicketBaiWsWebhookNotification,
  TicketBaiWsWebhookNotificationByEvent,
  TicketBaiWsWebhookNotificationEnvironment,
  TicketBaiWsWebhookNotificationHeaders,
  TicketBaiWsWebhookSiiError,
  TicketBaiWsWebhookSpfeError,
};
