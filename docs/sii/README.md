# SII — Suministro Inmediato de Información

[← Volver al índice de documentación](../README.md)

Desde la versión 1.2.0, `@osumi/ticketbaiws` incorpora las operaciones SII de TicketBaiWS. Esta documentación toma como referencia OpenAPI 3.1.0, versión 1.0.11.

## Índice

- [Facturas emitidas](issued-invoices.md)
- [Facturas recibidas](received-invoices.md)
- [Notificaciones webhook](../webhooks.md)
- [Configuración de empresas](../companies.md)

## Recursos disponibles

```text
client.sii
├── issuedInvoices
│   └── list()
└── receivedInvoices
    ├── list()
    ├── submit()
    └── cancel()
```

| Método | HTTP | Endpoint |
| --- | --- | --- |
| `issuedInvoices.list()` | GET | `/sii-envios/` |
| `receivedInvoices.list()` | GET | `/sii-recibidas/` |
| `receivedInvoices.submit()` | POST | `/sii-recibidas/` |
| `receivedInvoices.cancel()` | DELETE | `/sii-recibidas/` |

## Credenciales y entornos

Utiliza una instancia de `TicketBaiWsClient` con el token de la empresa para el entorno seleccionado y su NIF:

```ts
import { TicketBaiWsClient } from '@osumi/ticketbaiws';

const client = new TicketBaiWsClient({
  token: companyTestToken,
  issuerNif: companyNif,
  environment: 'test',
});
```

Las cuatro operaciones heredan los servidores generales del OpenAPI. El SDK no aplica una restricción exclusiva de producción ni cambia automáticamente de entorno. La disponibilidad efectiva depende de la empresa y de la configuración del servicio.

Para gestionar la activación del SII se utiliza el recurso `companies`, con un cliente independiente que emplea el token de desarrollador, el NIF de la cuenta y el entorno de producción. Consulta [Empresas](../companies.md).

El SDK nunca activa el SII automáticamente.

## Activación y ámbito territorial

La especificación indica que el SII debe estar activado para utilizar estos recursos. En territorio común, cuando se activa, las facturas expedidas desde la fecha de activación dejan de remitirse a Verifactu y se declaran mediante SII. Para empresas del País Vasco sujetas a normativa estatal, TicketBaiWS indica que la activación se solicita a soporte.

Para facturas recibidas, la especificación contempla AEAT, Gipuzkoa y Araba. En Araba indica que debe autorizarse a Berein como representante (nivel 2.D). En Bizkaia las recibidas se gestionan mediante [LROE](../bizkaia/received-invoices.md).

Las descripciones de emitidas y recibidas no delimitan de la misma manera el tratamiento de las emitidas en territorios forales. Consulta la configuración aplicable con TicketBaiWS antes de asumir que una empresa concreta necesita ambos recursos. El SDK no selecciona automáticamente el régimen ni la administración tributaria.

## Estados de los registros

El tipo público `TicketBaiWsSiiStatus` representa los nueve estados documentados para los registros de los libros:

| Estado | Interpretación orientativa |
| --- | --- |
| `PENDIENTE` | Pendiente de envío |
| `CORRECTO` | Registro correcto |
| `ACEPTADO_CON_ERRORES` | Aceptado con incidencias |
| `INCORRECTO` | Registro incorrecto |
| `ERROR_TEMPORAL` | Error temporal |
| `BAJA` | Baja del registro |
| `ESPERANDO_HACIENDA` | Pendiente de tramitación de Hacienda |
| `SUSTITUIDO` | Registro sustituido |
| `DESCARTADO` | Registro descartado |

El SDK no interpreta estos estados como instrucciones para reenviar, modificar o anular facturas.

## Resultados y errores

Hay tres conceptos independientes:

- `result` de la respuesta general: el SDK devuelve respuestas `OK` y transforma los errores generales del API en `TicketBaiWsApiError` cuando corresponde.
- `return[n].result` en las mutaciones de recibidas: resultado individual `OK` o `ERROR` de cada factura. Un lote con resultado general `OK` puede contener errores individuales.
- `return[n].estado`: estado del registro SII, que puede indicar que el envío a Hacienda aún está pendiente.

Los métodos SII no admiten actualmente `PENDING` como resultado general de la respuesta. Si aparece, el SDK lo trata como una respuesta inesperada. Esto no impide devolver registros con estado `PENDIENTE` dentro de una respuesta `OK`.

Los errores de configuración, HTTP, red y formato de respuesta se gestionan con el transporte común del SDK. Los reintentos HTTP 429 son opcionales y están desactivados por defecto. Consulta [Primeros pasos](../getting-started.md) y [Reintentos HTTP](../retries.md).

## Notificaciones

El evento `sii_envio` comunica el resultado del envío de una factura al libro de emitidas del SII de la AEAT, según la descripción actual del API. No presupongas que también cubre las facturas recibidas.

```ts
await client.webhooks.create({
  url: 'https://example.com/webhook',
  secret: webhookSecret,
  eventos: ['sii_envio'],
});
```

Los estados de esta notificación son `OK`, `ACEPTADO_CON_ERRORES` y `ERROR`. Se representan mediante `TicketBaiWsSiiWebhookStatus`, distinto de `TicketBaiWsSiiStatus`.

Consulta [Webhooks](../webhooks.md) para verificar la firma y validar el cuerpo recibido.

## Alcance del tipado

OpenAPI 1.0.11 define esquemas detallados para las peticiones, pero usa un esquema general de respuesta y ejemplos para los resultados SII. Los modelos de respuesta del SDK son provisionales en cuanto a ciertos campos opcionales, nulabilidad, operaciones y estructura de errores y avisos.

Los ejemplos de esta documentación ilustran la API del SDK; no son pruebas de aceptación fiscal ni resultados obtenidos de una llamada real. Las limitaciones conocidas se registran en [Discrepancias](../discrepancias.md), especialmente DISC-016, DISC-017, DISC-018, DISC-023 y DISC-027.

El SDK conserva la nomenclatura y los valores del API, sin implementar un motor de validación fiscal.

## Documentación oficial

- [Documentación de TicketBaiWS](https://ticketbaiws.eus/es/documentacion-api/)
- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)
