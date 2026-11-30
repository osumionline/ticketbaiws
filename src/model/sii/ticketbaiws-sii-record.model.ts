import type {
  TicketBaiWsSiiBook,
  TicketBaiWsSiiStatus,
} from './ticketbaiws-sii.types.js';

/**
 * Record returned when querying an SII invoice book.
 *
 * The current OpenAPI specification provides response
 * examples but does not define a complete record schema.
 *
 * Some properties are therefore optional until their
 * availability and nullability are confirmed.
 */
interface TicketBaiWsSiiRecord {
  /**
   * Internal TicketBaiWS record identifier.
   */
  readonly id: number;

  /**
   * Invoice series.
   */
  readonly serie?: string | null;

  /**
   * Invoice number.
   */
  readonly numero?: string | null;

  /**
   * Complete invoice identifier as declared to the SII.
   */
  readonly factura: string;

  /**
   * Invoice issue date in dd/mm/yyyy format.
   */
  readonly fecha_emision?: string | null;

  /**
   * Tax period, usually represented as yyyy-mm.
   */
  readonly periodo?: string | null;

  /**
   * SII invoice book.
   */
  readonly libro?: TicketBaiWsSiiBook;

  /**
   * Operation associated with the record.
   *
   * Known values include alta, modificacion and baja.
   * Additional values may be returned for discarded
   * or replaced records.
   */
  readonly operacion?: string | null;

  /**
   * Current SII record status.
   */
  readonly estado: TicketBaiWsSiiStatus;

  /**
   * Secure verification code returned by the
   * tax authority.
   */
  readonly csv?: string | null;

  /**
   * Errors associated with the record.
   *
   * The structure of individual errors is not
   * currently defined by OpenAPI.
   */
  readonly errores?: readonly unknown[];

  /**
   * Warnings associated with the record.
   *
   * The structure of individual warnings is not
   * currently defined by OpenAPI.
   */
  readonly avisos?: readonly unknown[];

  /**
   * Submission deadline in dd/mm/yyyy format.
   */
  readonly fecha_limite?: string | null;

  /**
   * Submission date and time.
   */
  readonly fecha_envio?: string | null;

  /**
   * Number of submission attempts.
   */
  readonly intentos?: number;

  /**
   * Additional properties returned by TicketBaiWS.
   */
  readonly [key: string]: unknown;
}

export type { TicketBaiWsSiiRecord };
