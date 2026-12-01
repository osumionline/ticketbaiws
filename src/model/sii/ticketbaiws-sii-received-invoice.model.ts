import type {
  TicketBaiWsBatchResponse,
  TicketBaiWsSuccessResponse,
} from '../common/ticketbaiws-response.model.js';
import type { TicketBaiWsListSiiIssuedInvoicesRequest } from './ticketbaiws-sii-issued-invoice.model.js';
import type { TicketBaiWsSiiRecord } from './ticketbaiws-sii-record.model.js';
import type {
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiRectificationType,
  TicketBaiWsSiiStatus,
} from './ticketbaiws-sii.types.js';

/**
 * Tax base of an SII received invoice.
 *
 * OpenAPI 1.0.11 does not declare any required
 * properties for individual tax bases.
 *
 * The actual field requirements remain subject
 * to the applicable tax rules.
 */
interface TicketBaiWsSiiReceivedInvoiceBase {
  /**
   * Taxable amount.
   */
  readonly base_imponible?: number;

  /**
   * VAT rate.
   */
  readonly tipo_iva?: number;

  /**
   * Equivalence surcharge rate.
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
 * Received invoice submitted to the SII.
 *
 * The same model is used for new invoices and
 * modifications of existing invoices.
 */
interface TicketBaiWsSiiReceivedInvoice {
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
   * TicketBaiWS documents a maximum of 12 entries.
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
   * Whether this is a rectifying invoice.
   */
  readonly rectificativa?: boolean;

  /**
   * Number of the rectified invoice.
   */
  readonly num_factura_rectificada?: string;

  /**
   * Date of the rectified invoice.
   */
  readonly fecha_rectificada?: string;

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
interface TicketBaiWsListSiiReceivedInvoicesRequest extends TicketBaiWsListSiiIssuedInvoicesRequest {
  /**
   * Supplier's tax identifier.
   */
  readonly nif_emisor?: string;
}

/**
 * Record returned by the SII received invoice book.
 *
 * The current OpenAPI example is shared with the
 * issued invoice book. The definitive received
 * invoice record structure remains to be confirmed.
 */
type TicketBaiWsSiiReceivedInvoiceRecord = TicketBaiWsSiiRecord;

/**
 * Successful response from the received invoice book.
 */
type TicketBaiWsListSiiReceivedInvoicesResponse = TicketBaiWsSuccessResponse<
  readonly TicketBaiWsSiiReceivedInvoiceRecord[]
>;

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
 * An individual invoice may fail even when the
 * general TicketBaiWS response result is OK.
 */
interface TicketBaiWsSiiReceivedInvoiceOperationResult {
  /**
   * Invoice series.
   */
  readonly serie?: string | null;

  /**
   * Invoice number.
   */
  readonly num_factura?: string;

  /**
   * Supplier's tax identifier.
   */
  readonly nif?: string;

  /**
   * Result of this individual invoice operation.
   */
  readonly result: TicketBaiWsSiiMutationResult;

  /**
   * Internal SII record identifier.
   *
   * May be unavailable for rejected operations.
   */
  readonly id?: number | null;

  /**
   * Operation performed by TicketBaiWS.
   *
   * The complete set of values returned for
   * cancellations and discarded records remains
   * to be confirmed.
   */
  readonly operacion?: string | null;

  /**
   * Errors associated with this invoice.
   */
  readonly errores?: readonly unknown[];

  /**
   * Warnings associated with this invoice.
   */
  readonly avisos?: readonly unknown[];

  /**
   * SII record status.
   *
   * Documented for synchronous operations.
   */
  readonly estado?: TicketBaiWsSiiStatus | null;

  /**
   * Secure verification code.
   *
   * Documented for synchronous operations.
   */
  readonly csv?: string | null;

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
  TicketBaiWsSiiReceivedInvoiceOperationResult,
  TicketBaiWsSiiReceivedInvoiceRecord,
  TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  TicketBaiWsSubmitSiiReceivedInvoicesResponse,
};
