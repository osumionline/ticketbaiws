import type {
  TicketBaiWsSiiBook,
  TicketBaiWsSiiError,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiTerritory,
  TicketBaiWsSiiWarning,
} from './ticketbaiws-sii.types.js';

/**
 * Record returned when querying the SII submission queue.
 *
 * Based on the SiiRegistro schema in OpenAPI 1.0.12.
 * Shared by the issued and received invoice books.
 */
interface TicketBaiWsSiiRecord<
  TBook extends TicketBaiWsSiiBook = TicketBaiWsSiiBook,
> {
  /**
   * Internal TicketBaiWS record identifier.
   */
  readonly id: number;

  /**
   * Invoice series.
   */
  readonly serie: string;

  /**
   * Invoice number.
   */
  readonly numero: string;

  /**
   * Complete invoice identifier as declared to the SII.
   */
  readonly factura: string;

  /**
   * Invoice issue date in dd/mm/yyyy format.
   */
  readonly fecha_emision: string;

  /**
   * Declared tax period in yyyy-mm format.
   */
  readonly periodo: string;

  /**
   * SII invoice book.
   */
  readonly libro: TBook;

  /**
   * Tax authority receiving the SII declaration.
   */
  readonly territorio: TicketBaiWsSiiTerritory;

  /**
   * Operation associated with the submission record.
   */
  readonly operacion: TicketBaiWsSiiOperation;

  /**
   * Current SII record status.
   */
  readonly estado: TicketBaiWsSiiStatus;

  /**
   * Secure verification code returned by the tax authority.
   *
   * An empty string is returned when no CSV is available.
   * This property is never null.
   */
  readonly csv: string;

  /**
   * Errors associated with the record.
   */
  readonly errores: readonly TicketBaiWsSiiError[];

  /**
   * Warnings generated while building the record.
   */
  readonly avisos: readonly TicketBaiWsSiiWarning[];

  /**
   * Submission deadline in dd/mm/yyyy format.
   */
  readonly fecha_limite: string | null;

  /**
   * Submission date and time in dd/mm/yyyy hh:mm:ss format.
   *
   * Null when the record has not yet been submitted.
   */
  readonly fecha_envio: string | null;

  /**
   * Number of submission attempts.
   */
  readonly intentos: number;

  /**
   * Supplier's tax identifier.
   *
   * Only returned for received invoice records.
   */
  readonly nif_emisor?: string;

  /**
   * Supplier's legal name.
   *
   * Only returned for received invoice records.
   */
  readonly nombre_emisor?: string;

  /**
   * Additional properties returned by TicketBaiWS.
   */
  readonly [key: string]: unknown;
}

export type { TicketBaiWsSiiRecord };
