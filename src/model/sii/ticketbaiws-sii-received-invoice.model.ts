import type { TicketBaiWsBatchResponse } from '../common/ticketbaiws-response.model.js';
import type {
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiListFilters,
} from './ticketbaiws-sii-list.model.js';
import type { TicketBaiWsSiiRecord } from './ticketbaiws-sii-record.model.js';
import type {
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiError,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationOperation,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiRectificationType,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiWarning,
} from './ticketbaiws-sii.types.js';

/**
 * Amount fields accepted for an SII received invoice base.
 *
 * At least one of base_imponible or importe is required.
 * Both may be provided.
 *
 * TicketBaiWS uses importe when base_imponible is omitted.
 * The SDK does not transform either field.
 */
type TicketBaiWsSiiReceivedInvoiceBaseAmount =
  | {
      readonly base_imponible: number;
      readonly importe?: number;
    }
  | {
      readonly importe: number;
      readonly base_imponible?: number;
    };

/**
 * Fields shared by the SII tax base variants.
 */
interface TicketBaiWsSiiReceivedInvoiceBaseFields {
  /**
   * VAT rate.
   */
  readonly tipo_iva: number;

  /**
   * Equivalence surcharge rate.
   *
   * Unlike LROE received invoices, this field is optional.
   */
  readonly tipo_req?: number;

  /**
   * Supported VAT amount.
   */
  readonly cuota_soportada?: number;

  /**
   * Deductible VAT amount.
   */
  readonly cuota_deducible?: number;

  /**
   * Expense classification.
   */
  readonly tipo?: TicketBaiWsSiiExpenseType;
}

/**
 * Tax base of an SII received invoice.
 *
 * Requires a VAT rate and at least one amount field.
 */
type TicketBaiWsSiiReceivedInvoiceBase =
  TicketBaiWsSiiReceivedInvoiceBaseFields &
    TicketBaiWsSiiReceivedInvoiceBaseAmount;

/**
 * Fields shared by received invoice submissions
 * and modifications in the SII.
 */
interface TicketBaiWsSiiReceivedInvoiceFields {
  /**
   * Invoice issue date in dd/mm/yyyy format.
   */
  readonly fecha: string;

  /**
   * Accounting registration date in dd/mm/yyyy format.
   *
   * Determines the tax period and submission deadline.
   * Defaults to the submission date when omitted.
   */
  readonly fecha_registro_contable?: string;

  /**
   * Supplier's legal name.
   */
  readonly nombre_social: string;

  /**
   * Supplier's tax identifier.
   */
  readonly nif: string;

  /**
   * Supplier country ISO code.
   *
   * @default 'ES'
   */
  readonly pais?: string;

  /**
   * Document type for a foreign supplier.
   */
  readonly tipo_documento?: TicketBaiWsSiiDocumentType;

  /**
   * Invoice series.
   */
  readonly serie?: string;

  /**
   * Invoice number.
   */
  readonly num_factura: string;

  /**
   * Description of the invoiced operation.
   */
  readonly descripcion?: string;

  /**
   * Total invoice amount.
   */
  readonly importe_total: number;

  /**
   * Invoice tax bases.
   *
   * TicketBaiWS requires between 1 and 12 entries.
   */
  readonly bases: readonly TicketBaiWsSiiReceivedInvoiceBase[];

  /**
   * VAT deduction pro-rata percentage.
   */
  readonly prorrata?: number;

  /**
   * Whether this is a simplified invoice.
   */
  readonly simplificada?: boolean;

  /**
   * Whether this invoice corresponds to an import.
   */
  readonly importacion?: boolean;

  /**
   * Whether the reverse charge mechanism applies.
   */
  readonly inversion_sujeto_pasivo?: boolean;

  /**
   * VAT regime code.
   *
   * Represented as a string to preserve leading zeros.
   */
  readonly regimen_iva?: string;

  /**
   * Series of the rectified invoice.
   */
  readonly serie_factura_rectificada?: string;

  /**
   * Rectification key.
   *
   * OpenAPI does not declare a closed enumeration.
   */
  readonly clave_rectificativa?: string;

  /**
   * Rectification type.
   */
  readonly tipo_rectificativa?: TicketBaiWsSiiRectificationType;

  /**
   * Rectified taxable amount.
   */
  readonly base_rectificada?: number;

  /**
   * Rectified VAT amount.
   */
  readonly cuota_rectificada?: number;

  /**
   * Later tax period in which the VAT is deducted,
   * represented as yyyy-mm.
   */
  readonly deducir_en_periodo?: string;
}

/**
 * Conditional rectification fields for an SII received invoice.
 *
 * Both the original invoice number and issue date are
 * required when rectificativa is true.
 */
type TicketBaiWsSiiReceivedInvoiceRectification =
  | {
      readonly rectificativa: true;
      readonly num_factura_rectificada: string;
      readonly fecha_rectificada: string;
    }
  | {
      readonly rectificativa?: false;
      readonly num_factura_rectificada?: string;
      readonly fecha_rectificada?: string;
    };

/**
 * Received invoice submitted to the SII.
 *
 * The same model is used for new invoices and
 * modifications of existing invoices.
 */
type TicketBaiWsSiiReceivedInvoice = TicketBaiWsSiiReceivedInvoiceFields &
  TicketBaiWsSiiReceivedInvoiceRectification;

/**
 * Batch of received invoices submitted to the SII.
 */
interface TicketBaiWsSubmitSiiReceivedInvoicesRequest {
  /**
   * Whether invoices should be submitted synchronously.
   *
   * When omitted, the API's default processing
   * behavior applies.
   */
  readonly sincrono?: boolean;

  /**
   * Invoices to submit.
   *
   * TicketBaiWS requires between 1 and 1000 invoices
   * per submission.
   */
  readonly facturas: readonly TicketBaiWsSiiReceivedInvoice[];
}

/**
 * Filters accepted when querying the SII received
 * invoice book.
 */
interface TicketBaiWsListSiiReceivedInvoicesRequest extends TicketBaiWsSiiListFilters {
  /**
   * Supplier's tax identifier.
   */
  readonly nif_emisor?: string;
}

/**
 * Record returned by the SII received invoice book.
 *
 * Uses the shared SiiRegistro schema defined
 * in OpenAPI 1.0.12.
 */
type TicketBaiWsSiiReceivedInvoiceRecord = TicketBaiWsSiiRecord<'recibidas'>;

/**
 * Successful response from the received invoice book.
 *
 * Records are returned from newest to oldest.
 */
type TicketBaiWsListSiiReceivedInvoicesResponse =
  TicketBaiWsListSiiRecordsResponse<'recibidas'>;

/**
 * Identification of a received invoice to cancel.
 */
interface TicketBaiWsCancelSiiReceivedInvoice {
  /**
   * Supplier's tax identifier.
   */
  readonly nif: string;

  /**
   * Supplier country ISO code.
   */
  readonly pais?: string;

  /**
   * Invoice series.
   */
  readonly serie?: string;

  /**
   * Invoice number.
   */
  readonly num_factura: string;

  /**
   * Invoice issue date in dd/mm/yyyy format.
   */
  readonly fecha: string;
}

/**
 * Batch of received invoices to cancel.
 *
 * TicketBaiWS discards invoices that have not yet
 * been submitted and requests cancellation of
 * invoices already registered by the tax authority.
 */
interface TicketBaiWsCancelSiiReceivedInvoicesRequest {
  /**
   * Whether the operation should be processed
   * synchronously.
   */
  readonly sincrono?: boolean;

  /**
   * Invoices to cancel.
   */
  readonly facturas: readonly TicketBaiWsCancelSiiReceivedInvoice[];
}

/**
 * Individual invoice result returned by an SII
 * submission or cancellation operation.
 *
 * Based on the SiiResultado schema in OpenAPI 1.0.12.
 *
 * Individual errors are preserved in PARTIAL batch
 * responses and in the original response attached
 * to TicketBaiWsApiError.
 */
interface TicketBaiWsSiiReceivedInvoiceOperationResult {
  /**
   * Invoice series.
   */
  readonly serie: string;

  /**
   * Invoice number.
   */
  readonly num_factura: string;

  /**
   * Supplier's tax identifier.
   */
  readonly nif: string;

  /**
   * Result of this individual invoice operation.
   */
  readonly result: TicketBaiWsSiiMutationResult;

  /**
   * Internal SII submission record identifier.
   *
   * May be null for invalid invoice data or when
   * discarding an invoice without a queued record.
   */
  readonly id: number | null;

  /**
   * Operation performed by TicketBaiWS.
   *
   * Submission: alta or modificacion.
   * Cancellation: baja or descartada.
   *
   * May be null when invoice data is invalid.
   */
  readonly operacion: TicketBaiWsSiiMutationOperation | null;

  /**
   * Errors associated with this invoice.
   */
  readonly errores: readonly TicketBaiWsSiiError[];

  /**
   * Warnings associated with this invoice.
   *
   * Only returned by POST submissions.
   */
  readonly avisos?: readonly TicketBaiWsSiiWarning[];

  /**
   * SII record status.
   *
   * Returned for synchronous operations.
   */
  readonly estado?: TicketBaiWsSiiStatus;

  /**
   * Secure verification code.
   *
   * Returned for synchronous operations.
   */
  readonly csv?: string;

  /**
   * Additional properties returned by TicketBaiWS.
   */
  readonly [key: string]: unknown;
}

/**
 * API response from an SII received invoice submission.
 *
 * OK indicates that all individual operations succeeded.
 * PARTIAL indicates that some individual operations failed.
 *
 * The response contains an individual result for
 * each invoice in the batch.
 */
type TicketBaiWsSubmitSiiReceivedInvoicesResponse = TicketBaiWsBatchResponse<
  readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]
>;

/**
 * API response from an SII received invoice cancellation.
 *
 * Individual operation results are preserved when the
 * general result is OK or PARTIAL.
 */
type TicketBaiWsCancelSiiReceivedInvoicesResponse = TicketBaiWsBatchResponse<
  readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]
>;

export type {
  TicketBaiWsCancelSiiReceivedInvoice,
  TicketBaiWsCancelSiiReceivedInvoicesRequest,
  TicketBaiWsCancelSiiReceivedInvoicesResponse,
  TicketBaiWsListSiiReceivedInvoicesRequest,
  TicketBaiWsListSiiReceivedInvoicesResponse,
  TicketBaiWsSiiReceivedInvoice,
  TicketBaiWsSiiReceivedInvoiceBase,
  TicketBaiWsSiiReceivedInvoiceBaseAmount,
  TicketBaiWsSiiReceivedInvoiceBaseFields,
  TicketBaiWsSiiReceivedInvoiceFields,
  TicketBaiWsSiiReceivedInvoiceOperationResult,
  TicketBaiWsSiiReceivedInvoiceRecord,
  TicketBaiWsSiiReceivedInvoiceRectification,
  TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  TicketBaiWsSubmitSiiReceivedInvoicesResponse,
};
