export { default as TicketBaiWsClient } from './client/ticketbaiws-client.js';

export { default as TicketBaiWsApiError } from './errors/ticketbaiws-api-error.js';
export { default as TicketBaiWsConfigurationError } from './errors/ticketbaiws-configuration-error.js';
export { default as TicketBaiWsError } from './errors/ticketbaiws-error.js';
export { default as TicketBaiWsHttpError } from './errors/ticketbaiws-http-error.js';
export { default as TicketBaiWsNetworkError } from './errors/ticketbaiws-network-error.js';
export { default as TicketBaiWsResponseError } from './errors/ticketbaiws-response-error.js';

export { verifyWebhookSignature } from './utils/verify-webhook-signature.js';

export type { default as TicketBaiWsClientOptions } from './model/common/ticketbaiws-client-options.model.js';

export type { default as TicketBaiWsRetryOptions } from './model/common/ticketbaiws-retry-options.model.js';

export type { default as TicketBaiWsHttpMethod } from './model/common/ticketbaiws-http-method.type.js';

export type { default as TicketBaiWsEnvironment } from './model/common/ticketbaiws-environment.type.js';

export type {
  TicketBaiWsBatchResponse,
  TicketBaiWsErrorResponse,
  TicketBaiWsMessage,
  TicketBaiWsNonErrorResponse,
  TicketBaiWsPartialResponse,
  TicketBaiWsPendingResponse,
  TicketBaiWsResponse,
  TicketBaiWsResult,
  TicketBaiWsSuccessResponse,
} from './model/common/ticketbaiws-response.model.js';

export type { default as TicketBaiWsStatusResponse } from './model/system/ticketbaiws-status-response.model.js';

export type { default as TicketBaiWsCreateInvoiceRequest } from './model/invoice/ticketbaiws-create-invoice-request.model.js';

export type {
  TicketBaiWsCreateInvoiceResponse,
  TicketBaiWsCreateInvoiceResult,
  TicketBaiWsTicketBaiInvoiceResult,
  TicketBaiWsVerifactuInvoiceResult,
} from './model/invoice/ticketbaiws-create-invoice-response.model.js';

export type {
  TicketBaiWsInvoiceLine,
  TicketBaiWsRectifiedInvoice,
} from './model/invoice/ticketbaiws-invoice.model.js';

export type {
  TicketBaiWsDocumentType,
  TicketBaiWsExemptionCause,
  TicketBaiWsOperationType,
  TicketBaiWsRectificationKey,
  TicketBaiWsRectificationType,
  TicketBaiWsThirdPartyIssue,
} from './model/invoice/ticketbaiws-invoice.types.js';

export type {
  TicketBaiWsCancelInvoiceResponse,
  TicketBaiWsInvoiceActionResult,
  TicketBaiWsResendInvoiceResponse,
} from './model/invoice/ticketbaiws-invoice-action-response.model.js';

export type {
  TicketBaiWsCancelInvoiceRequest,
  TicketBaiWsInvoiceReference,
} from './model/invoice/ticketbaiws-invoice-reference.model.js';

export type {
  TicketBaiWsGetInvoiceResponse,
  TicketBaiWsGetInvoiceResult,
  TicketBaiWsInvoiceStatus,
  TicketBaiWsTicketBaiInvoiceStatusResult,
  TicketBaiWsVerifactuInvoiceStatusResult,
} from './model/invoice/ticketbaiws-get-invoice-response.model.js';

export type {
  default as TicketBaiWsCompleteInvoiceRequest,
  TicketBaiWsSimplifiedInvoiceReference,
} from './model/invoice/ticketbaiws-complete-invoice-request.model.js';

export type { TicketBaiWsCompleteInvoiceResponse } from './model/invoice/ticketbaiws-complete-invoice-response.model.js';

export type { default as TicketBaiWsListInvoicesRequest } from './model/invoice/ticketbaiws-list-invoices-request.model.js';

export type {
  TicketBaiWsInvoiceListItem,
  TicketBaiWsListInvoicesResponse,
} from './model/invoice/ticketbaiws-list-invoices-response.model.js';

export type {
  TicketBaiWsFacturaERequest,
  TicketBaiWsFacturaEResponse,
  TicketBaiWsInvoicePdfResponse,
  TicketBaiWsInvoiceXmlData,
  TicketBaiWsInvoiceXmlResponse,
  TicketBaiWsInvoiceXmlResult,
} from './model/invoice/ticketbaiws-invoice-download.model.js';

export type {
  TicketBaiWsAeatValidationRequest,
  TicketBaiWsAeatValidationResponse,
  TicketBaiWsAeatValidationResult,
  TicketBaiWsAeatValidationStatus,
  TicketBaiWsViesValidationRequest,
  TicketBaiWsViesValidationResponse,
  TicketBaiWsViesValidationResult,
  TicketBaiWsViesValidationStatus,
} from './model/validation/ticketbaiws-validation.model.js';

export type {
  TicketBaiWsCompany,
  TicketBaiWsCompanyResponse,
  TicketBaiWsCompanyTaxAuthority,
  TicketBaiWsCreateCompanyRequest,
  TicketBaiWsListCompaniesRequest,
  TicketBaiWsListCompaniesResponse,
  TicketBaiWsUpdateCompanyRequest,
} from './model/company/ticketbaiws-company.model.js';

export type {
  TicketBaiWsCreateLicenseRequest,
  TicketBaiWsCreateLicenseResponse,
  TicketBaiWsCreateLicenseResult,
  TicketBaiWsLicense,
  TicketBaiWsLicenseModality,
  TicketBaiWsListLicensesRequest,
  TicketBaiWsListLicensesResponse,
} from './model/license/ticketbaiws-license.model.js';

export type {
  TicketBaiWsDeleteWebhookResponse,
  TicketBaiWsGetWebhookResponse,
  TicketBaiWsGetWebhookResult,
  TicketBaiWsListWebhooksRequest,
  TicketBaiWsListWebhooksResponse,
  TicketBaiWsWebhook,
  TicketBaiWsWebhookEvent,
  TicketBaiWsWebhookRequest,
  TicketBaiWsWebhookResponse,
} from './model/webhook/ticketbaiws-webhook.model.js';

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
} from './model/webhook/ticketbaiws-webhook-notification.model.js';

export type {
  TicketBaiWsRepresentationPdfResponse,
  TicketBaiWsRepresentationRevokeResponse,
  TicketBaiWsRepresentationTemplateRequest,
  TicketBaiWsRepresentationUploadRequest,
  TicketBaiWsRepresentationUploadResponse,
} from './model/verifactu/ticketbaiws-representation.model.js';

export type {
  TicketBaiWsEpigraph,
  TicketBaiWsListEpigraphsResponse,
} from './model/bizkaia/ticketbaiws-epigraph.model.js';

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
} from './model/bizkaia/ticketbaiws-lroe-received-invoice.model.js';

export type {
  TicketBaiWsCancelLroeCashCollection,
  TicketBaiWsCancelLroeCashCollectionsRequest,
  TicketBaiWsCancelLroeCashCollectionWithInvoice,
  TicketBaiWsCancelLroeCashCollectionWithoutInvoice,
  TicketBaiWsListLroeCashCollectionsRequest,
  TicketBaiWsListLroeCashCollectionsResponse,
  TicketBaiWsListLroeCashCollectionsResult,
  TicketBaiWsLroeCashCollection,
  TicketBaiWsLroeCashCollectionBase,
  TicketBaiWsLroeCashCollectionIncomeType,
  TicketBaiWsLroeCashCollectionOperationResult,
  TicketBaiWsLroeCashCollectionOperationType,
  TicketBaiWsLroeCashCollectionPaymentMethod,
  TicketBaiWsLroeCashCollectionQueryItem,
  TicketBaiWsLroeCashCollectionResultStatus,
  TicketBaiWsLroeCashCollectionsBatchStatus,
  TicketBaiWsLroeCashCollectionsMutationResponse,
  TicketBaiWsLroeCashCollectionsMutationResult,
  TicketBaiWsLroeCashCollectionWithInvoice,
  TicketBaiWsLroeCashCollectionWithoutInvoice,
  TicketBaiWsMutateLroeCashCollectionsRequest,
} from './model/bizkaia/ticketbaiws-lroe-cash-collection.model.js';

export type {
  TicketBaiWsCancelLroeCashPayment,
  TicketBaiWsCancelLroeCashPaymentBase,
  TicketBaiWsCancelLroeCashPaymentsRequest,
  TicketBaiWsCancelLroeCashPaymentWithInvoice,
  TicketBaiWsCancelLroeCashPaymentWithoutInvoice,
  TicketBaiWsListLroeCashPaymentsRequest,
  TicketBaiWsListLroeCashPaymentsResponse,
  TicketBaiWsListLroeCashPaymentsResult,
  TicketBaiWsLroeCashPayment,
  TicketBaiWsLroeCashPaymentBase,
  TicketBaiWsLroeCashPaymentConcept,
  TicketBaiWsLroeCashPaymentMethod,
  TicketBaiWsLroeCashPaymentOperationResult,
  TicketBaiWsLroeCashPaymentOperationType,
  TicketBaiWsLroeCashPaymentQueryItem,
  TicketBaiWsLroeCashPaymentResultStatus,
  TicketBaiWsLroeCashPaymentsBatchStatus,
  TicketBaiWsLroeCashPaymentsMutationResponse,
  TicketBaiWsLroeCashPaymentsMutationResult,
  TicketBaiWsLroeCashPaymentWithInvoice,
  TicketBaiWsLroeCashPaymentWithoutInvoice,
  TicketBaiWsMutateLroeCashPaymentsRequest,
} from './model/bizkaia/ticketbaiws-lroe-cash-payment.model.js';

export type {
  TicketBaiWsCancelLroeExpensesWithoutInvoiceRequest,
  TicketBaiWsListLroeExpensesWithoutInvoiceRequest,
  TicketBaiWsListLroeExpensesWithoutInvoiceResponse,
  TicketBaiWsListLroeExpensesWithoutInvoiceResult,
  TicketBaiWsLroeExpensesWithoutInvoiceBatchStatus,
  TicketBaiWsLroeExpensesWithoutInvoiceMutationResponse,
  TicketBaiWsLroeExpensesWithoutInvoiceMutationResult,
  TicketBaiWsLroeExpenseWithoutInvoice,
  TicketBaiWsLroeExpenseWithoutInvoiceConcept,
  TicketBaiWsLroeExpenseWithoutInvoiceKey,
  TicketBaiWsLroeExpenseWithoutInvoiceOperationResult,
  TicketBaiWsLroeExpenseWithoutInvoiceQueryItem,
  TicketBaiWsLroeExpenseWithoutInvoiceQueryStatus,
  TicketBaiWsLroeExpenseWithoutInvoiceResultStatus,
  TicketBaiWsLroeExpenseWithoutInvoiceTerritory,
  TicketBaiWsMutateLroeExpensesWithoutInvoiceRequest,
} from './model/bizkaia/ticketbaiws-lroe-expense-without-invoice.model.js';

export type {
  TicketBaiWsListSpfeStatusesRequest,
  TicketBaiWsListSpfeStatusesResponse,
  TicketBaiWsSpfeCollectionRequest,
  TicketBaiWsSpfeIssuedInvoiceStatus,
  TicketBaiWsSpfeNonPaymentRequest,
  TicketBaiWsSpfePaymentRequest,
  TicketBaiWsSpfeReceivedInvoiceStatus,
  TicketBaiWsSpfeRejectionReason,
  TicketBaiWsSpfeRejectionRequest,
  TicketBaiWsSpfeStatusError,
  TicketBaiWsSpfeStatusKind,
  TicketBaiWsSpfeStatusRecord,
  TicketBaiWsSpfeStatusRequest,
  TicketBaiWsSpfeStatusResponse,
  TicketBaiWsSpfeStatusResult,
} from './model/spfe/ticketbaiws-spfe-status.model.js';

export type {
  TicketBaiWsListSpfeReceivedInvoicesRequest,
  TicketBaiWsListSpfeReceivedInvoicesResponse,
  TicketBaiWsSpfeReceivedInvoice,
  TicketBaiWsSpfeReceivedInvoiceState,
} from './model/spfe/ticketbaiws-spfe-received-invoice.model.js';

export type {
  TicketBaiWsBillingCustomer,
  TicketBaiWsBillingCustomerFields,
  TicketBaiWsBillingCustomerResponse,
  TicketBaiWsCreateBillingCustomerRequest,
  TicketBaiWsListBillingCustomersRequest,
  TicketBaiWsListBillingCustomersResponse,
  TicketBaiWsUpdateBillingCustomerRequest,
} from './model/billing/ticketbaiws-billing-customer.model.js';

export type {
  TicketBaiWsBillingProduct,
  TicketBaiWsBillingProductResponse,
  TicketBaiWsListBillingProductsRequest,
  TicketBaiWsListBillingProductsResponse,
} from './model/billing/ticketbaiws-billing-product.model.js';

export type {
  TicketBaiWsSiiBook,
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiError,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationOperation,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiRectificationType,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiTerritory,
  TicketBaiWsSiiWarning,
} from './model/sii/ticketbaiws-sii.types.js';

export type { TicketBaiWsSiiRecord } from './model/sii/ticketbaiws-sii-record.model.js';

export type {
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiListFilters,
} from './model/sii/ticketbaiws-sii-list.model.js';

export type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
} from './model/sii/ticketbaiws-sii-issued-invoice.model.js';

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
} from './model/sii/ticketbaiws-sii-received-invoice.model.js';
