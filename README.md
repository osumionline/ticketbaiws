# @osumi/ticketbaiws

SDK TypeScript universal para la API REST de TicketBaiWS de Berein.

Permite integrar TicketBAI, Verifactu, FacturaE, la facturación electrónica B2B mediante SPFE, el Suministro Inmediato de Información (SII), la herramienta de facturación de Berein y las operaciones específicas de BATUZ / LROE Bizkaia mediante una API tipada y orientada a TypeScript.

## Características

- TypeScript con tipado estricto.
- ESM only.
- Sin dependencias en tiempo de ejecución.
- Basado en APIs Web estándar como `fetch`, `Headers`, `FormData` y `Blob`.
- Compatible con entornos de prueba y producción de TicketBaiWS.
- Errores tipados y acceso a la cabecera `Retry-After`.
- Reintentos configurables para HTTP 429, desactivados por defecto.
- Verificación HMAC-SHA256 de webhooks mediante WebCrypto.
- Soporte para inyección de `fetch`.
- Compatible con Node.js moderno y aplicaciones web.
- Conserva la nomenclatura original de TicketBaiWS en los DTO para facilitar la comparación con su documentación.
- Cobertura de las 56 operaciones REST y los cinco eventos webhook de OpenAPI 1.0.12.

## Instalación

```bash
npm install @osumi/ticketbaiws
```

## Uso básico

```ts
import { TicketBaiWsClient } from '@osumi/ticketbaiws';

const client = new TicketBaiWsClient({
  token: '...',
  issuerNif: '...',
  environment: 'test',
});

const status = await client.system.status();

console.log(status);
```

Los entornos disponibles son:

```ts
'test';
'production';
```

El consumidor de la librería es responsable de gestionar y proteger las credenciales utilizadas para acceder a TicketBaiWS.

Las operaciones de empresas y licencias requieren un cliente independiente cuando se utilizan también credenciales de empresa: `token` debe contener el token de desarrollador, `issuerNif` el NIF de la cuenta y `environment` debe ser `'production'`.

La descarga de FacturaE también es exclusiva de producción, pero utiliza credenciales de empresa. Las validaciones AEAT y VIES y la consulta de epígrafes IAE están disponibles tanto en pruebas como en producción.

El SDK rechaza las operaciones exclusivas de producción en test sin enviar ninguna petición ni cambiar de entorno automáticamente. Consulta [Primeros pasos](https://github.com/osumionline/ticketbaiws/blob/main/docs/getting-started.md).

## Recursos disponibles

La API pública se organiza por dominios:

```text
client.system

client.invoices

client.validation

client.companies

client.licenses

client.webhooks

client.billing
├── customers
└── products

client.sii
├── list()
├── issuedInvoices
└── receivedInvoices

client.spfe
├── statuses
└── receivedInvoices

client.verifactu
└── representation

client.bizkaia
├── epigraphs
└── lroe
    ├── receivedInvoices
    ├── expensesWithoutInvoice
    ├── cashCollections
    └── cashPayments
```

### Facturación

Incluye operaciones para:

- Crear facturas TicketBAI / Verifactu.
- Completar facturas simplificadas.
- Consultar facturas.
- Listar facturas.
- Anular facturas.
- Forzar reenvíos.
- Descargar XML.
- Descargar PDF.
- Obtener FacturaE.

Los envíos de factura pueden procesarse de forma asíncrona. En ese caso, `create()` puede devolver `result: 'PENDING'` como respuesta válida, conservando la huella fiscal, el QR y la URL de verificación cuando TicketBaiWS los proporciona.

El request de creación admite `sincrono?: boolean` para solicitar procesamiento síncrono cuando proceda.

### Herramienta de facturación

- Buscar, consultar, crear y modificar clientes.
- Buscar y consultar productos.

Los clientes y productos de la herramienta de facturación
se comparten entre los entornos de pruebas y producción
de TicketBaiWS.

### Validaciones

- Validación de NIF mediante AEAT.
- Validación de NIF mediante VIES.

### Administración

- Empresas.
- Licencias.
- Webhooks: configuración, suscripción a eventos, consulta, eliminación y verificación de firmas entrantes con `verifyWebhookSignature()`.

### Facturación electrónica B2B — SPFE

- Comunicar pagos, cobros, rechazos e impagos.
- Anular estados comunicados.
- Consultar los estados enviados.
- Consultar facturas electrónicas recibidas.
- Recuperar el XML UBL original de las facturas.
- Realizar consultas incrementales mediante `desde_id`.

Los estados enviados pueden procesarse de forma
asíncrona y devolver `result: 'PENDING'`.

### Suministro Inmediato de Información — SII

- Consulta general de registros de ambos libros, con filtros y paginación.
- Consulta específica de registros de facturas emitidas.
- Envío y modificación de facturas recibidas.
- Consulta de facturas recibidas.
- Anulación de facturas recibidas.
- Configuración de SII en empresas.
- Suscripción al evento webhook `sii_envio`.

```ts
const response = await client.sii.list({
  libro: 'emitidas',
  estado: 'INCORRECTO',
  limite: 100,
  offset: 0,
});

console.log(response.return);
```

Las operaciones requieren que la empresa tenga SII activado.
El SDK no activa automáticamente esta funcionalidad. Las mutaciones de recibidas pueden devolver `PARTIAL`: examina los resultados individuales antes de decidir cómo tratar los errores. El webhook `sii_envio` notifica resultados definitivos de ambos libros.

### Verifactu

Gestión del documento de representación:

- Descargar modelo.
- Subir documento firmado.
- Recuperar documento almacenado.
- Revocar documento.

El documento de representación pertenece a la empresa y se comparte entre los entornos de pruebas y producción. Su modificación o revocación desde test puede afectar a los envíos reales.

### BATUZ / LROE Bizkaia

- Consulta de epígrafes IAE.
- Facturas recibidas.
- Gastos sin factura.
- Cobros por criterio de caja.
- Pagos por criterio de caja.

## Errores

La librería expone una jerarquía de errores tipados:

```text
TicketBaiWsError
├── TicketBaiWsConfigurationError
├── TicketBaiWsApiError
├── TicketBaiWsHttpError
├── TicketBaiWsNetworkError
└── TicketBaiWsResponseError
```

Esto permite distinguir errores de configuración, respuestas del API, errores HTTP, problemas de red y respuestas no válidas.

`TicketBaiWsHttpError.retryAfter` conserva el valor original de la cabecera `Retry-After` (`string | null`). Para activar reintentos automáticos de HTTP 429 basta con añadir `retry: { maxRetries: 3 }` a las opciones del cliente. Desde la versión 1.1.2, todos los métodos HTTP admitidos son elegibles por defecto cuando se activan los reintentos. Es posible restringirlos mediante la propiedad `methods`. Consulta [Reintentos HTTP](https://github.com/osumionline/ticketbaiws/blob/main/docs/retries.md).

## Documentación

El README ofrece únicamente una introducción general al paquete.

La documentación completa incluye configuración, respuestas, errores, ejemplos TypeScript y una referencia detallada de cada dominio:

- [Índice de documentación](https://github.com/osumionline/ticketbaiws/blob/main/docs/README.md)
- [Primeros pasos](https://github.com/osumionline/ticketbaiws/blob/main/docs/getting-started.md)
- [Reintentos HTTP](https://github.com/osumionline/ticketbaiws/blob/main/docs/retries.md)
- [Facturación](https://github.com/osumionline/ticketbaiws/blob/main/docs/invoices.md)
- [Clientes de la herramienta de facturación](https://github.com/osumionline/ticketbaiws/blob/main/docs/billing/customers.md)
- [Productos de la herramienta de facturación](https://github.com/osumionline/ticketbaiws/blob/main/docs/billing/products.md)
- [Estados SPFE](https://github.com/osumionline/ticketbaiws/blob/main/docs/spfe/statuses.md)
- [Facturas recibidas SPFE](https://github.com/osumionline/ticketbaiws/blob/main/docs/spfe/received-invoices.md)
- [Suministro Inmediato de Información (SII)](https://github.com/osumionline/ticketbaiws/blob/main/docs/sii/README.md)
- [Validaciones AEAT y VIES](https://github.com/osumionline/ticketbaiws/blob/main/docs/validation.md)
- [Empresas](https://github.com/osumionline/ticketbaiws/blob/main/docs/companies.md)
- [Licencias](https://github.com/osumionline/ticketbaiws/blob/main/docs/licenses.md)
- [Webhooks](https://github.com/osumionline/ticketbaiws/blob/main/docs/webhooks.md)
- [Documento de representación Verifactu](https://github.com/osumionline/ticketbaiws/blob/main/docs/verifactu.md)
- [BATUZ / LROE Bizkaia](https://github.com/osumionline/ticketbaiws/blob/main/docs/bizkaia/README.md)
- [Gastos sin factura LROE](https://github.com/osumionline/ticketbaiws/blob/main/docs/bizkaia/expenses-without-invoice.md)
- [Migración de 1.1.2 a 2.0.0](https://github.com/osumionline/ticketbaiws/blob/main/docs/migration-2.0.0.md)

La carpeta `docs/` se mantiene en el repositorio y no forma parte del paquete publicado en npm.

## Compatibilidad

`@osumi/ticketbaiws` utiliza APIs Web estándar y no depende de APIs específicas de Node.js en su interfaz pública.

Para utilizar todas las funcionalidades, el entorno debe proporcionar las APIs Web necesarias: `fetch`, `Headers`, `FormData` y `Blob` según la operación, y WebCrypto (`crypto.subtle`), `TextEncoder` y `atob` para verificar firmas de webhooks. En navegadores, WebCrypto requiere un contexto seguro.

Es posible proporcionar una implementación personalizada de `fetch` mediante la configuración del cliente.

## Alcance

Esta librería es un cliente para la API de TicketBaiWS.

No implementa por sí misma TicketBAI, Verifactu, BATUZ, SII ni las reglas fiscales asociadas a estos sistemas. Las validaciones fiscales y las condiciones de aceptación de los datos corresponden al servicio TicketBaiWS y a las administraciones competentes.

Los modelos del SDK están diseñados para representar el contrato del API sin duplicar innecesariamente sus reglas de negocio o fiscales.

## TicketBaiWS

TicketBaiWS es un servicio de Berein que permite conectar aplicaciones con las haciendas vascas, Verifactu y otros servicios relacionados mediante una API REST.

`@osumi/ticketbaiws` es un SDK independiente para consumir dicha API y no forma parte del servicio TicketBaiWS.

Para conocer las reglas fiscales, requisitos y comportamiento específico del servicio debe consultarse la documentación oficial de TicketBaiWS.

## Licencia

MIT
