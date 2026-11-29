import type { TicketBaiWsSuccessResponse } from '../common/ticketbaiws-response.model.js';

type TicketBaiWsLroeReceivedInvoiceType = 'compras' | 'inversion' | 'gasto';

type TicketBaiWsLroeReceivedInvoiceDocumentType =
  | '02'
  | '03'
  | '04'
  | '05'
  | '06';

type TicketBaiWsLroeReceivedInvoiceRectificationKey =
  | 'R1'
  | 'R2'
  | 'R3'
  | 'R4'
  | 'R5';

type TicketBaiWsLroeReceivedInvoiceRectificationType = 'S' | 'I';

type TicketBaiWsLroeReceivedInvoiceKey =
  | 'F1'
  | 'F2'
  | 'F3'
  | 'F4'
  | 'F5'
  | 'F6'
  | 'LC';

type TicketBaiWsLroeReceivedInvoiceIrpfVatAssetType = 'I' | 'R' | 'N';

type TicketBaiWsLroeReceivedInvoiceSimplifiedSurchargeMode = 'E' | 'N' | 'S';

/**
 * Amount fields accepted for an LROE received-invoice base.
 *
 * OpenAPI 1.0.9 allows base_imponible or importe.
 * Providing both is also accepted.
 *
 * The SDK does not transform either field.
 */
type TicketBaiWsLroeReceivedInvoiceBaseAmount =
  | {
      readonly base_imponible: number;
      readonly importe?: number;
    }
  | {
      readonly importe: number;
      readonly base_imponible?: number;
    };

/**
 * Fields shared by the received-invoice base variants.
 */
interface TicketBaiWsLroeReceivedInvoiceBaseFields {
  readonly tipo_iva: number;
  readonly tipo_req: number;
  readonly tipo?: TicketBaiWsLroeReceivedInvoiceType;
  readonly cuota_soportada?: number;
  readonly cuota_deducible?: number;
  readonly epigrafe?: string;
  readonly bien_afecto_irpf_iva?: TicketBaiWsLroeReceivedInvoiceIrpfVatAssetType;
  readonly importe_gasto_irpf?: number;
  readonly concepto_contable?: number;
  readonly referencia_bien?: string;
  readonly modo_recargo_simplificado?: TicketBaiWsLroeReceivedInvoiceSimplifiedSurchargeMode;
}

/**
 * Tax base used when creating an LROE received invoice.
 *
 * Requires at least one amount field.
 */
type TicketBaiWsLroeReceivedInvoiceBase =
  TicketBaiWsLroeReceivedInvoiceBaseFields &
    TicketBaiWsLroeReceivedInvoiceBaseAmount;

/**
 * Conditional rectification fields shared by creation
 * and modification.
 *
 * fecha_rectificada is required only when
 * rectificativa is true.
 */
type TicketBaiWsLroeReceivedInvoiceRectification =
  | {
      readonly rectificativa: true;
      readonly fecha_rectificada: string;
    }
  | {
      readonly rectificativa: false;
      readonly fecha_rectificada?: string;
    };

/**
 * Fields accepted when creating an LROE received invoice.
 */
interface TicketBaiWsLroeReceivedInvoiceFields {
  readonly fecha: string;
  readonly fecha_operacion?: string;
  readonly fecha_recepcion?: string;
  readonly nif: string;
  readonly tipo_documento?: TicketBaiWsLroeReceivedInvoiceDocumentType;
  readonly pais?: string;
  readonly nombre_social: string;
  readonly serie?: string;
  readonly num_factura: string;
  readonly descripcion: string;
  readonly importacion: boolean;
  readonly tipo_factura: TicketBaiWsLroeReceivedInvoiceType;

  /**
   * Whether the received invoice is simplified.
   */
  readonly simplificada?: boolean;

  /**
   * Whether it is an intra-community acquisition.
   */
  readonly intracomunitaria?: boolean;

  readonly importe_total: number;
  readonly bases: readonly TicketBaiWsLroeReceivedInvoiceBase[];
  readonly regimen_iva?: number;
  readonly regimen_iva_2?: number;
  readonly regimen_iva_3?: number;
  readonly inversion_sujeto_pasivo?: boolean;
  readonly serie_factura_rectificada?: string;
  readonly num_factura_rectificada?: string;
  readonly clave_rectificativa?: TicketBaiWsLroeReceivedInvoiceRectificationKey;
  readonly tipo_rectificativa?: TicketBaiWsLroeReceivedInvoiceRectificationType;
  readonly base_rectificada?: number;
  readonly cuota_rectificada?: number;
  readonly prorrata?: number;
  readonly clave_factura?: TicketBaiWsLroeReceivedInvoiceKey;
}

/**
 * Received invoice submitted to the Bizkaia LROE.
 *
 * Rectifying invoices require fecha_rectificada.
 */
type TicketBaiWsLroeReceivedInvoice = TicketBaiWsLroeReceivedInvoiceFields &
  TicketBaiWsLroeReceivedInvoiceRectification;

interface TicketBaiWsCreateLroeReceivedInvoicesRequest {
  readonly ejercicio: number;
  readonly facturas: readonly TicketBaiWsLroeReceivedInvoice[];
}

/**
 * Tax base used when modifying an LROE received invoice.
 *
 * PUT accepts the same amount aliases as POST.
 */
type TicketBaiWsLroeReceivedInvoiceUpdateBase = Pick<
  TicketBaiWsLroeReceivedInvoiceBaseFields,
  'tipo_iva' | 'tipo_req' | 'epigrafe'
> &
  TicketBaiWsLroeReceivedInvoiceBaseAmount;

/**
 * Fields accepted when modifying an LROE received invoice.
 */
interface TicketBaiWsLroeReceivedInvoiceUpdateFields {
  readonly fecha: string;
  readonly fecha_operacion?: string;
  readonly fecha_recepcion?: string;
  readonly nif: string;
  readonly pais?: string;
  readonly nombre_social: string;
  readonly num_factura: string;
  readonly descripcion: string;
  readonly importacion: boolean;
  readonly tipo_factura: TicketBaiWsLroeReceivedInvoiceType;

  /**
   * Whether the received invoice is simplified.
   */
  readonly simplificada?: boolean;

  /**
   * Whether it is an intra-community acquisition.
   */
  readonly intracomunitaria?: boolean;

  readonly importe_total: number;
  readonly bases: readonly TicketBaiWsLroeReceivedInvoiceUpdateBase[];
  readonly regimen_iva?: number;
  readonly regimen_iva_2?: number;
  readonly regimen_iva_3?: number;
  readonly inversion_sujeto_pasivo?: boolean;
  readonly num_factura_rectificada?: string;
  readonly clave_rectificativa?: TicketBaiWsLroeReceivedInvoiceRectificationKey;
  readonly tipo_rectificativa?: TicketBaiWsLroeReceivedInvoiceRectificationType;
  readonly base_rectificada?: number;
  readonly cuota_rectificada?: number;
  readonly prorrata?: number;
}

/**
 * Received invoice submitted for modification.
 *
 * Rectifying invoices require fecha_rectificada.
 */
type TicketBaiWsLroeReceivedInvoiceUpdate =
  TicketBaiWsLroeReceivedInvoiceUpdateFields &
    TicketBaiWsLroeReceivedInvoiceRectification;

interface TicketBaiWsUpdateLroeReceivedInvoicesRequest {
  readonly ejercicio: number;
  readonly facturas: readonly TicketBaiWsLroeReceivedInvoiceUpdate[];
}

type TicketBaiWsLroeReceivedInvoiceResultStatus =
  | 'Correcto'
  | 'AceptadoConErrores'
  | 'Incorrecto';

type TicketBaiWsLroeReceivedInvoicesBatchStatus = 'OK' | 'ERROR';

interface TicketBaiWsLroeReceivedInvoiceOperationResult {
  readonly fecha: string;
  readonly num_factura: string;
  readonly estado: TicketBaiWsLroeReceivedInvoiceResultStatus;
  readonly nif: string;
  readonly codigo_error?: string;
  readonly descripcion_error?: string;
}

interface TicketBaiWsLroeReceivedInvoicesMutationResult {
  readonly response: readonly TicketBaiWsLroeReceivedInvoiceOperationResult[];
  readonly status: TicketBaiWsLroeReceivedInvoicesBatchStatus;
}

type TicketBaiWsLroeReceivedInvoicesMutationResponse =
  TicketBaiWsSuccessResponse<TicketBaiWsLroeReceivedInvoicesMutationResult>;

interface TicketBaiWsListLroeReceivedInvoicesRequest {
  readonly ejercicio: number;
  readonly fecha_factura_desde?: string;
  readonly fecha_factura_hasta?: string;
  readonly fecha_recepcion_desde?: string;
  readonly fecha_recepcion_hasta?: string;
  readonly pais_emisor?: string;
  readonly tipo_documento?: TicketBaiWsLroeReceivedInvoiceDocumentType;
  readonly nif?: string;
  readonly num_factura?: string;
  readonly epigrafe?: string;
  readonly estado?: TicketBaiWsLroeReceivedInvoiceResultStatus;
  readonly pagina?: number;
}

interface TicketBaiWsLroeReceivedInvoiceQueryBase {
  readonly base_imponible: string;
  readonly tipo_iva: string;
}

interface TicketBaiWsLroeReceivedInvoiceQueryItem {
  readonly fecha: string;
  readonly fecha_operacion: string;
  readonly fecha_recepcion: string;
  readonly num_factura: string;
  readonly descripcion: string;
  readonly nif: string;
  readonly nombre_social: string;
  readonly bases: readonly TicketBaiWsLroeReceivedInvoiceQueryBase[];
  readonly importe_total: string;
  readonly inversion_sujeto_pasivo: boolean;
  readonly regimen_iva: string;
  readonly fecha_presentacion: string;
  readonly fecha_modificacion: string;
  readonly estado: TicketBaiWsLroeReceivedInvoiceResultStatus;
}

interface TicketBaiWsListLroeReceivedInvoicesResult {
  readonly response: readonly TicketBaiWsLroeReceivedInvoiceQueryItem[];
}

type TicketBaiWsListLroeReceivedInvoicesResponse =
  TicketBaiWsSuccessResponse<TicketBaiWsListLroeReceivedInvoicesResult>;

interface TicketBaiWsCancelLroeReceivedInvoice {
  readonly nif: string;
  readonly pais?: string;
  readonly num_factura: string;
}

interface TicketBaiWsCancelLroeReceivedInvoicesRequest {
  readonly ejercicio: number;
  readonly facturas: readonly TicketBaiWsCancelLroeReceivedInvoice[];
}

export type {
  TicketBaiWsCancelLroeReceivedInvoice,
  TicketBaiWsCancelLroeReceivedInvoicesRequest,
  TicketBaiWsCreateLroeReceivedInvoicesRequest,
  TicketBaiWsListLroeReceivedInvoicesRequest,
  TicketBaiWsListLroeReceivedInvoicesResponse,
  TicketBaiWsListLroeReceivedInvoicesResult,
  TicketBaiWsLroeReceivedInvoice,
  TicketBaiWsLroeReceivedInvoiceBase,
  TicketBaiWsLroeReceivedInvoiceDocumentType,
  TicketBaiWsLroeReceivedInvoiceIrpfVatAssetType,
  TicketBaiWsLroeReceivedInvoiceKey,
  TicketBaiWsLroeReceivedInvoiceOperationResult,
  TicketBaiWsLroeReceivedInvoiceQueryBase,
  TicketBaiWsLroeReceivedInvoiceQueryItem,
  TicketBaiWsLroeReceivedInvoiceRectificationKey,
  TicketBaiWsLroeReceivedInvoiceRectificationType,
  TicketBaiWsLroeReceivedInvoiceResultStatus,
  TicketBaiWsLroeReceivedInvoicesBatchStatus,
  TicketBaiWsLroeReceivedInvoiceSimplifiedSurchargeMode,
  TicketBaiWsLroeReceivedInvoicesMutationResponse,
  TicketBaiWsLroeReceivedInvoicesMutationResult,
  TicketBaiWsLroeReceivedInvoiceType,
  TicketBaiWsLroeReceivedInvoiceUpdate,
  TicketBaiWsLroeReceivedInvoiceUpdateBase,
  TicketBaiWsUpdateLroeReceivedInvoicesRequest,
};
