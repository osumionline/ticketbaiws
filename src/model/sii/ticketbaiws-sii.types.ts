/**
 * Status of a record in the SII invoice books.
 *
 * These values are independent of the general
 * TicketBaiWS response result.
 */
type TicketBaiWsSiiStatus =
  | 'PENDIENTE'
  | 'CORRECTO'
  | 'ACEPTADO_CON_ERRORES'
  | 'INCORRECTO'
  | 'ERROR_TEMPORAL'
  | 'BAJA'
  | 'ESPERANDO_HACIENDA'
  | 'SUSTITUIDO'
  | 'DESCARTADO';

/**
 * SII invoice books supported by TicketBaiWS.
 */
type TicketBaiWsSiiBook = 'emitidas' | 'recibidas';

/**
 * Known operations used to communicate invoice
 * changes to the SII.
 */
type TicketBaiWsSiiOperation = 'alta' | 'modificacion' | 'baja';

/**
 * Result of an individual invoice operation
 * within an SII batch.
 */
type TicketBaiWsSiiMutationResult = 'OK' | 'ERROR';

/**
 * Document types supported for foreign suppliers
 * in SII received invoices.
 *
 * Unlike other TicketBaiWS domains, SII also
 * documents the value 07.
 */
type TicketBaiWsSiiDocumentType = '02' | '03' | '04' | '05' | '06' | '07';

/**
 * Expense classification of a received invoice
 * tax base.
 */
type TicketBaiWsSiiExpenseType = 'gasto' | 'compras' | 'inversion';

/**
 * Rectification type.
 *
 * S: substitution.
 * I: differences.
 */
type TicketBaiWsSiiRectificationType = 'S' | 'I';

export type {
  TicketBaiWsSiiBook,
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiRectificationType,
  TicketBaiWsSiiStatus,
};
