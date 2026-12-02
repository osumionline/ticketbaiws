# SII — Suministro Inmediato de Información

[← Volver al índice de documentación](../README.md)

`@osumi/ticketbaiws` incorpora las operaciones SII de TicketBaiWS. Esta documentación toma como referencia OpenAPI 3.1.0, versión 1.0.12.

## Índice

- [Facturas emitidas y modelo común de registros](issued-invoices.md)
- [Facturas recibidas](received-invoices.md)
- [Notificaciones webhook](../webhooks.md#notificaciones-sii)
- [Configuración de empresas](../companies.md)

## Recursos disponibles

```text
client.sii
├── list()
├── issuedInvoices
│   └── list()
└── receivedInvoices
    ├── list()
    ├── submit()
    └── cancel()
```

| Método | HTTP | Endpoint |
| --- | --- | --- |
| `list()` | GET | `/sii-envios/` (ambos libros o filtro `libro`) |
| `issuedInvoices.list()` | GET | `/sii-envios/?libro=emitidas` |
| `receivedInvoices.list()` | GET | `/sii-recibidas/` (admite `nif_emisor`) |
| `receivedInvoices.submit()` | POST | `/sii-recibidas/` |
| `receivedInvoices.cancel()` | DELETE | `/sii-recibidas/` |

Son cinco métodos públicos sobre cuatro operaciones REST distintas.

## Credenciales y entornos

Utiliza una instancia de `TicketBaiWsClient` con el token de empresa y su NIF:

```ts
import { TicketBaiWsClient } from '@osumi/ticketbaiws';

const client = new TicketBaiWsClient({
  token: companyTestToken,
  issuerNif: companyNif,
  environment: 'test',
});
```

Las cuatro operaciones heredan los dos servidores generales del OpenAPI. El SDK no añade una restricción exclusiva de producción ni cambia automáticamente de entorno. La disponibilidad efectiva depende de la empresa y de la configuración del servicio.

Para gestionar la activación SII, utiliza `companies` con otro cliente, el token de desarrollador, el NIF de la cuenta y el entorno de producción. Consulta [Empresas](../companies.md). El SDK nunca activa el SII automáticamente.

## Activación y ámbito territorial

| Régimen | Emitidas SII | Recibidas SII |
| --- | --- | --- |
| Territorio común | AEAT | AEAT |
| País Vasco, normativa estatal | AEAT, tras aceptación TicketBAI | AEAT |
| Araba, normativa foral | No: TicketBAI | ARABA |
| Gipuzkoa, normativa foral | No: TicketBAI | GIPUZKOA |
| Bizkaia, normativa foral | No: TicketBAI/LROE | No: LROE |

En territorio común, la activación sustituye Verifactu para las facturas expedidas desde esa fecha. Las empresas del País Vasco sujetas a normativa estatal solicitan la activación a soporte; sus emitidas esperan a la aceptación de TicketBAI en Hacienda foral. Las empresas de Araba con normativa foral deben autorizar a Berein como representante (nivel 2.D) para recibidas. En Bizkaia con normativa foral se utiliza [LROE](../bizkaia/README.md).

La empresa debe tener SII activado. El SDK no determina el régimen fiscal, ni valida localmente las condiciones de activación o territorio.

## Consulta general de registros

```ts
import type { TicketBaiWsListSiiRecordsRequest } from '@osumi/ticketbaiws';

const filters: TicketBaiWsListSiiRecordsRequest = {
  libro: 'recibidas',
  estado: 'INCORRECTO',
  limite: 100,
  offset: 0,
};

const response = await client.sii.list(filters);
```

Si se omite `libro`, se consultan ambos libros. Los filtros comunes son `serie`, `numero`, `factura`, `estado`, `desde`, `hasta`, `limite` y `offset`. `nif_emisor` solo se admite en `receivedInvoices.list()`.

```ts
interface TicketBaiWsListSiiRecordsRequest extends TicketBaiWsSiiListFilters {
  readonly libro?: TicketBaiWsSiiBook;
}

type TicketBaiWsListSiiRecordsResponse<
  TBook extends TicketBaiWsSiiBook = TicketBaiWsSiiBook,
> = TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiRecord<TBook>[]>;
```

El método general devuelve registros de ambos libros a nivel de tipos, incluso cuando se especifica un filtro `libro`; los recursos específicos devuelven un tipo especializado en su libro. Consulta el [modelo común](issued-invoices.md#modelo-de-respuesta).

### Paginación

Las tres consultas devuelven los registros del más reciente al más antiguo. `limite` tiene valor predeterminado 100 y máximo 1000 según el API. `offset` es un entero no negativo que indica cuántos registros saltar.

```ts
const firstPage = await client.sii.list({ limite: 100, offset: 0 });
const secondPage = await client.sii.list({ limite: 100, offset: 100 });
```

El SDK no recorre páginas automáticamente ni inserta valores predeterminados en la query. Conserva el valor cero. Las nuevas incorporaciones entre peticiones pueden desplazar registros; el API no documenta una paginación por cursor ni una instantánea estable.

## Estados de los registros

| Estado | Significado según OpenAPI |
| --- | --- |
| `PENDIENTE` | En cola |
| `CORRECTO` | Aceptado |
| `ACEPTADO_CON_ERRORES` | Aceptado con errores |
| `INCORRECTO` | Rechazado, sin reintento |
| `ERROR_TEMPORAL` | Pendiente de reintento |
| `BAJA` | Dado de baja |
| `ESPERANDO_HACIENDA` | Emitida pendiente de aceptación TicketBAI por Hacienda foral |
| `SUSTITUIDO` | Sustituido por un registro posterior |
| `DESCARTADO` | No enviado (p. ej. anulado antes del envío) |

Los nueve estados pertenecen a `TicketBaiWsSiiStatus`. No equivalen al resultado general del API ni provocan reenvíos automáticos por el SDK.

## Resultados y errores

- Las consultas devuelven `OK` o lanzan un error. El resultado `OK` no implica que todos los registros hayan sido aceptados por Hacienda.
- POST y DELETE de recibidas devuelven `OK` si todas las operaciones individuales son correctas, `PARTIAL` cuando hay resultados mixtos o `ERROR` si todas fallan o falla la petición.
- El resultado individual `return[n].result` es `OK` o `ERROR`; `estado` indica la situación del registro SII. Envío asíncrono aceptado por el API no equivale a aceptación fiscal.

El SDK utiliza `TicketBaiWsBatchResponse<T>` para `OK | PARTIAL`. Si el resultado general es `ERROR`, lanza `TicketBaiWsApiError` conservando el array de resultados o `null` en `apiResponse.return`. No se admite `PENDING` general en SII. Un `PARTIAL` general tampoco es válido para las consultas.

Los reintentos HTTP 429 son opcionales y están desactivados por defecto. Un resultado `PARTIAL` no reenvía automáticamente el lote. Consulta [Primeros pasos](../getting-started.md) y [Reintentos HTTP](../retries.md).

## Notificaciones

El evento `sii_envio` comunica resultados definitivos de ambos libros (AEAT, Araba o Gipuzkoa). No notifica estados intermedios ni reintentos. Con `solo_errores` solo notifica `ERROR` y `ACEPTADO_CON_ERRORES`.

```ts
await client.webhooks.create({
  url: 'https://example.com/webhook',
  secret: webhookSecret,
  eventos: ['sii_envio'],
});
```

Los tres estados del webhook (`OK`, `ACEPTADO_CON_ERRORES`, `ERROR`) se representan mediante `TicketBaiWsSiiWebhookStatus`. Consulta [Webhooks](../webhooks.md#notificaciones-sii) para los campos obligatorios y la verificación de firma.

## Tipos públicos

```ts
import type {
  TicketBaiWsSiiListFilters,
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsListSiiRecordsResponse,
  TicketBaiWsSiiRecord,
  TicketBaiWsSiiBook,
  TicketBaiWsSiiTerritory,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiError,
  TicketBaiWsSiiWarning,
  TicketBaiWsBatchResponse,
  TicketBaiWsPartialResponse,
} from '@osumi/ticketbaiws';
```

## Alcance del tipado

OpenAPI 1.0.12 incorpora esquemas específicos de registros, resultados, errores, avisos y estados. Los modelos del SDK reflejan ese contrato. El SDK valida el sobre de la respuesta, no todos los DTO ni la validez fiscal de los datos. Los ejemplos son ilustrativos y no constituyen envíos fiscales reales verificados.

El historial de las aclaraciones de Berein se conserva en [Discrepancias](../discrepancias.md).

## Documentación oficial

- [Documentación de TicketBaiWS](https://ticketbaiws.eus/es/documentacion-api/)
- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)
