# Webhooks

[← Volver al índice de documentación](README.md)

Este documento describe el recurso de webhooks de `@osumi/ticketbaiws`.

La API pública se encuentra en:

```ts
client.webhooks;
```

y permite crear, modificar, consultar, listar y eliminar webhooks configurados en TicketBaiWS.

## Resumen de métodos

```ts
client.webhooks.create(...)
client.webhooks.update(...)
client.webhooks.get(...)
client.webhooks.delete(...)
client.webhooks.list(...)
```

Correspondencia con TicketBaiWS:

| Método del SDK | HTTP     | Recurso              |
| -------------- | -------- | -------------------- |
| `create()`     | `POST`   | `webhooks/`          |
| `update()`     | `PUT`    | `webhooks/{codigo}/` |
| `get()`        | `GET`    | `webhooks/{codigo}/` |
| `delete()`     | `DELETE` | `webhooks/{codigo}/` |
| `list()`       | `GET`    | `webhooks/`          |

Las operaciones GET se separan en consulta individual y listado.

La creación y modificación permiten seleccionar los eventos de
notificación mediante la propiedad opcional `eventos`.

## Crear un webhook

```ts
const response = await client.webhooks.create({
  url: 'https://example.com/ticketbai/webhook',
  secret: 'una-clave-secreta',
  solo_errores: true,
  activo: true,
});
```

El request utiliza:

```ts
interface TicketBaiWsWebhookRequest {
  readonly url: string;
  readonly secret: string;
  readonly solo_errores?: boolean;
  readonly activo?: boolean;
  readonly eventos?: readonly TicketBaiWsWebhookEvent[];
}
```

## `url`

URL a la que TicketBaiWS enviará las notificaciones.

Ejemplo:

```ts
url: 'https://example.com/ticketbai/webhook';
```

La aplicación consumidora debe asegurarse de que la URL sea accesible para TicketBaiWS.

## `secret`

Clave utilizada para verificar la autenticidad del webhook.

Ejemplo:

```ts
secret: 'una-clave-secreta';
```

Debe almacenarse de forma segura.

La documentación de TicketBaiWS indica que la firma se calcula mediante HMAC-SHA256 sobre el cuerpo recibido y se transmite codificada en Base64 mediante la cabecera:

```text
X-Tbaiws-Hmac-Sha256
```

La clave `secret` es necesaria para verificar la firma en el receptor. El SDK proporciona la utilidad pública `verifyWebhookSignature()` para ello.

## `solo_errores`

```ts
solo_errores?: boolean;
```

Permite pedir que el webhook se envíe únicamente cuando se produzcan errores o resultados aceptados con errores/avisos. Para `sii_envio`, se notifican `ERROR` y `ACEPTADO_CON_ERRORES`; `spfe_recibida` se notifica aunque `solo_errores` esté activo.

Ejemplo:

```ts
solo_errores: true;
```

## `activo`

```ts
activo?: boolean;
```

Permite activar o desactivar temporalmente el webhook.

Ejemplo:

```ts
activo: true;
```

## `eventos`

Permite seleccionar qué notificaciones debe recibir el webhook.

```ts
type TicketBaiWsWebhookEvent =
  | 'cambio_estado'
  | 'spfe_envio'
  | 'spfe_estado'
  | 'spfe_recibida'
  | 'sii_envio';
```

| Evento          | Descripción                                                     |
| --------------- | --------------------------------------------------------------- |
| `cambio_estado` | Cambios de estado de facturas TicketBAI o Verifactu             |
| `spfe_envio`    | Resultado del envío de una factura a SPFE                       |
| `spfe_estado`   | Resultado de comunicar pagos, cobros, rechazos o impagos a SPFE |
| `spfe_recibida` | Recepción de una factura electrónica a través de SPFE           |
| `sii_envio`     | Resultado definitivo de un registro SII (emitidas o recibidas)               |

Ejemplo:

```ts
await client.webhooks.create({
  url: 'https://example.com/webhook',
  secret: 'una-clave-secreta',
  eventos: ['cambio_estado', 'spfe_recibida'],
});
```

Cuando se omite `eventos` al crear, Berein utiliza
`['cambio_estado']` como valor predeterminado.

Cuando se omite al modificar, Berein conserva las
suscripciones existentes.

El SDK no introduce ni modifica automáticamente
esos valores.

## Respuesta

Un webhook utiliza:

```ts
interface TicketBaiWsWebhook {
  readonly codigo: string;
  readonly url: string;
  readonly entorno: string;
  readonly secret: string;
  readonly solo_errores: boolean;
  readonly activo: boolean;
  readonly fecha_creado: string;
  readonly fecha_modificado: string;
  readonly nif?: string;
  readonly eventos?: readonly TicketBaiWsWebhookEvent[];
}
```

Ejemplo:

```ts
const response = await client.webhooks.create({
  url: 'https://example.com/webhook',
  secret: 'secret',
  activo: true,
});

console.log(response.return.codigo);
```

### `codigo`

Identificador del webhook.

Se utiliza posteriormente para:

```ts
client.webhooks.get(codigo)
client.webhooks.update(codigo, ...)
client.webhooks.delete(codigo)
```

### `entorno`

El SDK lo mantiene como:

```ts
string;
```

y no como una unión cerrada.

La documentación muestra valores como:

```text
test
```

en respuestas de configuración, mientras las notificaciones documentan también una cabecera de entorno con valores diferentes.

Para evitar imponer un catálogo no suficientemente definido, el SDK conserva el valor recibido como string.

### `nif`

```ts
nif?: string;
```

Aparece en la respuesta documentada de listado, pero no está presente de forma uniforme en todos los ejemplos.

Por ello se mantiene opcional.

## Modificar un webhook

La modificación recibe el código por separado:

```ts
await client.webhooks.update('6904a3501884e', {
  url: 'https://example.com/new-webhook',
  secret: 'nuevo-secret',
  solo_errores: false,
  activo: true,
});
```

El SDK construye:

```text
PUT /webhooks/6904a3501884e/
```

El body utiliza de nuevo:

```ts
TicketBaiWsWebhookRequest;
```

Actualmente `url` y `secret` son obligatorios en ese modelo, siguiendo la tabla oficial de modificación.

## Consultar un webhook por código

```ts
const response = await client.webhooks.get('6904a3501884e');
```

La petición es:

```text
GET /webhooks/6904a3501884e/
```

Tipo de respuesta:

```ts
type TicketBaiWsGetWebhookResult = TicketBaiWsWebhook;

type TicketBaiWsGetWebhookResponse =
  TicketBaiWsSuccessResponse<TicketBaiWsGetWebhookResult>;
```

El resultado contiene un único objeto de configuración:

```ts
const response = await client.webhooks.get('6904a3501884e');

console.log(response.return.codigo);
console.log(response.return.url);
console.log(response.return.eventos);
```

A diferencia de `list()`, no devuelve un array.

## Eliminar un webhook

```ts
const response = await client.webhooks.delete('6904a3501884e');
```

El SDK realiza:

```text
DELETE /webhooks/6904a3501884e/
```

No envía cuerpo JSON.

La respuesta satisfactoria documentada por Berein contiene
un array vacío dentro de `return`:

```ts
{
    result: 'OK',
    return: [],
    msg: null
}
```

El tipo público es:

```ts
type TicketBaiWsDeleteWebhookResponse = TicketBaiWsSuccessResponse<
  readonly unknown[]
>;
```

La eliminación afecta al webhook identificado por su código
en el entorno configurado en el cliente.

## Listar webhooks

Sin filtros:

```ts
const response = await client.webhooks.list();
```

Con filtros:

```ts
const response = await client.webhooks.list({
  solo_errores: true,
  activo: true,
});
```

Modelo:

```ts
interface TicketBaiWsListWebhooksRequest {
  readonly solo_errores?: boolean;
  readonly activo?: boolean;
}
```

El SDK construye query parameters:

```text
GET /webhooks/?solo_errores=true&activo=true
```

No envía JSON en el body del GET.

La respuesta es:

```ts
TicketBaiWsListWebhooksResponse;
```

con:

```ts
readonly TicketBaiWsWebhook[]
```

dentro de `return`.

## Notificaciones entrantes

TicketBaiWS envía notificaciones HTTP POST a la URL configurada
en cada webhook.

El SDK publica los tipos TypeScript de los cinco eventos,
pero no implementa un servidor receptor ni interpreta
automáticamente los mensajes entrantes.

### Identificación del evento

La cabecera `X-TbaiWs-Topic` identifica el evento:

```ts
type TicketBaiWsWebhookEvent =
  | 'cambio_estado'
  | 'spfe_envio'
  | 'spfe_estado'
  | 'spfe_recibida'
  | 'sii_envio';
```

Los cuatro eventos anteriores a SII incluyen la propiedad
`evento` desde OpenAPI 1.0.9.

El esquema de `sii_envio`, incorporado en OpenAPI 1.0.10 y corregido en 1.0.12, declara `evento` y el resto de sus campos como obligatorios.

También son obligatorios en todos los eventos:

- `codigo_webhook`
- `nif`
- `evento`

La cabecera `X-TbaiWs-Topic` continúa siendo el
identificador canónico del evento.

La propiedad `evento` permite además discriminar
los modelos TypeScript cuando el contenido ya
se ha validado.

### Cabeceras

El SDK expone:

```ts
interface TicketBaiWsWebhookNotificationHeaders {
  readonly 'X-TbaiWs-Id': string;
  readonly 'X-TbaiWs-Environment': 'test' | 'real';
  readonly 'X-TbaiWs-Topic': TicketBaiWsWebhookEvent;
  readonly 'X-Tbaiws-Hmac-Sha256'?: string;
}
```

Los nombres de cabeceras HTTP no distinguen entre mayúsculas
y minúsculas. En una aplicación web pueden obtenerse mediante
`Headers.get()`.

La cabecera de firma es opcional en el contrato documentado. Si la integración requiere notificaciones autenticadas, una firma ausente debe rechazarse; la utilidad del SDK devuelve `false` en ese caso.

### Tipos de los cinco eventos

| Evento          | Tipo público                                  |
| --------------- | --------------------------------------------- |
| `cambio_estado` | `TicketBaiWsInvoiceStatusWebhookNotification` |
| `spfe_envio`    | `TicketBaiWsSpfeSentWebhookNotification`      |
| `spfe_estado`   | `TicketBaiWsSpfeStatusWebhookNotification`    |
| `spfe_recibida` | `TicketBaiWsSpfeReceivedWebhookNotification`  |
| `sii_envio`     | `TicketBaiWsSiiSentWebhookNotification`       |

También están disponibles:

```ts
TicketBaiWsWebhookNotification;
TicketBaiWsWebhookNotificationByEvent;
TicketBaiWsWebhookNotificationEnvironment;
TicketBaiWsWebhookNotificationHeaders;
TicketBaiWsWebhookSpfeError;
TicketBaiWsSiiWebhookStatus;
TicketBaiWsWebhookSiiError;
```

`TicketBaiWsWebhookNotificationByEvent` permite relacionar
cada nombre de evento con su tipo correspondiente:

```ts
import type { TicketBaiWsWebhookNotificationByEvent } from '@osumi/ticketbaiws';

type ReceivedInvoiceNotification =
  TicketBaiWsWebhookNotificationByEvent['spfe_recibida'];
```

Desde OpenAPI 1.0.9, los cuatro modelos de
notificación reflejan los campos obligatorios
declarados en el esquema de cada evento.

Algunos campos son obligatorios, pero admiten `null`;
por ejemplo, `avisos` en `cambio_estado` y determinadas
fechas de los eventos SPFE.

Los campos internos de los elementos de `errores` de SPFE siguen siendo opcionales cuando su esquema no declara una lista `required`. En SII, `codigo` y `descripcion` son obligatorios y utilizan el esquema compartido `SiiError`.

Estos tipos representan el contrato publicado,
pero no validan automáticamente el JSON recibido.

### Notificaciones SII

```ts
await client.webhooks.create({
  url: 'https://example.com/webhook',
  secret: webhookSecret,
  eventos: ['sii_envio'],
});
```

OpenAPI 1.0.12 define el resultado definitivo de un registro de ambos libros, para AEAT, Araba o Gipuzkoa. Solo se envía al aceptar, aceptar con errores o rechazar definitivamente un registro; no se notifican estados intermedios ni reintentos. Con `solo_errores: true`, se reciben `ERROR` y `ACEPTADO_CON_ERRORES`.

#### Estados

```ts
type TicketBaiWsSiiWebhookStatus = 'OK' | 'ACEPTADO_CON_ERRORES' | 'ERROR';
```

Estos tres estados son independientes de los nueve estados de registros REST. La operación `descartada` es un resultado de anulación local, no una operación de envío del webhook.

#### Modelo de notificación

```ts
type TicketBaiWsWebhookSiiError = TicketBaiWsSiiError;

interface TicketBaiWsSiiSentWebhookNotification {
  readonly codigo_webhook: string;
  readonly nif: string;
  readonly evento: 'sii_envio';
  readonly serie: string;
  readonly numero: string;
  readonly fecha_emision: string;
  readonly libro: TicketBaiWsSiiBook;
  readonly territorio: TicketBaiWsSiiTerritory;
  readonly nif_emisor: string;
  readonly operacion: TicketBaiWsSiiOperation;
  readonly estado: TicketBaiWsSiiWebhookStatus;
  readonly csv: string;
  readonly errores: readonly TicketBaiWsWebhookSiiError[];
}
```

Los trece campos son obligatorios. `nif_emisor` es la cadena vacía en emitidas y el NIF del proveedor en recibidas. `csv` es la cadena vacía si no existe, nunca `null`. `errores` contiene objetos con `codigo` y `descripcion`, ambos strings obligatorios; se devuelve vacío con `OK` y puede incluir errores o avisos de Hacienda.

Ejemplo de emitida aceptada (datos ilustrativos):

```json
{
  "codigo_webhook": "hook-01",
  "nif": "B01000012",
  "evento": "sii_envio",
  "serie": "A",
  "numero": "2026000245",
  "fecha_emision": "24/11/2026",
  "libro": "emitidas",
  "territorio": "AEAT",
  "nif_emisor": "",
  "operacion": "alta",
  "estado": "OK",
  "csv": "EXAMPLE-CSV",
  "errores": []
}
```

Ejemplo de recibida rechazada:

```json
{
  "codigo_webhook": "hook-01",
  "nif": "B01000012",
  "evento": "sii_envio",
  "serie": "A",
  "numero": "2026-0717",
  "fecha_emision": "20/11/2026",
  "libro": "recibidas",
  "territorio": "GIPUZKOA",
  "nif_emisor": "B01000017",
  "operacion": "alta",
  "estado": "ERROR",
  "csv": "",
  "errores": [{ "codigo": "1104", "descripcion": "Valor del campo NumSerieFacturaEmisor no es válido" }]
}
```

#### Procesamiento tipado

Una vez verificada la firma y validado el cuerpo, utiliza la unión discriminada:

```ts
import type { TicketBaiWsWebhookNotification } from '@osumi/ticketbaiws';

function processNotification(notification: TicketBaiWsWebhookNotification): void {
  if (notification.evento !== 'sii_envio') {
    return;
  }

  // Process the result in your application without logging fiscal data.
  const { libro, territorio, estado, csv, errores } = notification;
  // Use nif_emisor to identify received invoices.
  if (libro === 'recibidas') {
    const supplierNif = notification.nif_emisor;
    // Associate the notification with the supplier invoice.
    void supplierNif;
  }
  void territorio;
  void estado;
  void csv;
  void errores;
}
```

No se requiere ninguna adaptación en `verifyWebhookSignature()`. Los tipos no validan por sí mismos los datos en tiempo de ejecución. Consulta [SII](sii/README.md) y el historial de DISC-016 en [Discrepancias](discrepancias.md).

### Seguridad y validación

El receptor debe verificar la firma HMAC, cuando corresponda,
utilizando los bytes originales del cuerpo recibido.

Después debe validar el contenido antes de tratarlo como
uno de los modelos públicos del SDK.

La existencia de un tipo TypeScript no demuestra que una
notificación sea auténtica ni que sus datos sean válidos.

Los eventos SPFE y SII pueden incluir información fiscal y
personal, por lo que deben procesarse y almacenarse
con las medidas de seguridad correspondientes.

## Verificación de la firma HMAC

Desde la versión 1.1.1, el SDK proporciona `verifyWebhookSignature()`. La función verifica mediante WebCrypto el HMAC-SHA256 del cuerpo original, utilizando el secreto del webhook y la firma Base64 recibida en `X-Tbaiws-Hmac-Sha256`. No requiere dependencias adicionales, llamadas HTTP ni una instancia de `TicketBaiWsClient`.

### Firma pública

```ts
import { verifyWebhookSignature } from '@osumi/ticketbaiws';

const valid = await verifyWebhookSignature(rawBody, signature, secret);
```

```ts
function verifyWebhookSignature(
  rawBody: string | Uint8Array,
  signature: string | null | undefined,
  secret: string,
): Promise<boolean>;
```

| Parámetro   | Descripción                                                       |
| ----------- | ----------------------------------------------------------------- |
| `rawBody`   | Cuerpo original como bytes o texto UTF-8 sin modificaciones.      |
| `signature` | Valor Base64 de la cabecera HTTP de firma.                        |
| `secret`    | Secreto configurado para ese webhook, sin normalizar ni recortar. |

Devuelve `true` si la firma coincide. Devuelve `false` si está ausente, vacía, malformada, no es Base64 canónico, no coincide o si el secreto es vacío. Si se necesita realizar la comprobación criptográfica y no existe `crypto.subtle`, lanza `TicketBaiWsConfigurationError`. Otros errores inesperados de WebCrypto se propagan.

### Ejemplo en un receptor HTTP

El siguiente ejemplo utiliza las APIs estándar `Request` y `Response`. La función `processNotification` es responsabilidad de la aplicación: debe validar la estructura del evento, comprobar el contexto esperado y procesarlo de forma idempotente.

```ts
import { verifyWebhookSignature } from '@osumi/ticketbaiws';

async function handleWebhook(
  request: Request,
  secret: string,
  processNotification: (notification: unknown) => Promise<void>,
): Promise<Response> {
  const rawBody = new Uint8Array(await request.arrayBuffer());
  const signature = request.headers.get('X-Tbaiws-Hmac-Sha256');

  if (!(await verifyWebhookSignature(rawBody, signature, secret))) {
    return new Response('Invalid signature', { status: 401 });
  }

  let notification: unknown;

  try {
    notification = JSON.parse(new TextDecoder().decode(rawBody));
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  await processNotification(notification);

  return new Response(null, { status: 200 });
}
```

El ejemplo debe adaptarse al framework utilizado. Configura el receptor para limitar el tamaño del cuerpo y para que sus middlewares no consuman o modifiquen los bytes antes de la verificación. En Node.js también puedes proporcionar un `Buffer`, que es un `Uint8Array`.

### Preservar el cuerpo original

No utilices `JSON.stringify()` sobre un objeto JSON ya parseado. Los espacios, saltos de línea, escapes y orden de las propiedades pueden cambiar aunque el contenido lógico sea equivalente. Es preferible verificar directamente los bytes del cuerpo recibido. La firma se compara mediante `crypto.subtle.verify()`.

### Qué garantiza la comprobación

La verificación acredita la integridad del cuerpo y el conocimiento del secreto compartido. No valida la estructura del JSON, no autentica independientemente las demás cabeceras y no evita por sí sola la repetición de una notificación válida. Comprueba el evento, el webhook, el NIF y el contexto esperado antes de actuar, y aplica deduplicación o procesamiento idempotente cuando corresponda. Nunca continúes procesando una notificación si la verificación falla o lanza una excepción.

## Seguridad

Los webhooks implican datos sensibles y una clave compartida.

Recomendaciones para la aplicación consumidora:

- usar HTTPS;
- utilizar secretos suficientemente aleatorios;
- no guardar `secret` en logs;
- verificar la firma antes de procesar el contenido;
- preservar el body original para calcular el HMAC;
- responder con rapidez y procesar tareas pesadas después si la arquitectura lo permite;
- distinguir correctamente los entornos de test y producción.

## Entornos

Los endpoints de webhooks sí se documentan explícitamente mediante:

```text
https://{entorno}.ticketbaiws.eus/webhooks/
```

Por ello respetan directamente:

```ts
environment: 'test';
```

o:

```ts
environment: 'production';
```

del cliente.

## Tipos públicos

```ts
import type {
  TicketBaiWsDeleteWebhookResponse,
  TicketBaiWsGetWebhookResponse,
  TicketBaiWsGetWebhookResult,
  TicketBaiWsInvoiceStatusWebhookNotification,
  TicketBaiWsListWebhooksRequest,
  TicketBaiWsListWebhooksResponse,
  TicketBaiWsSpfeReceivedWebhookNotification,
  TicketBaiWsSpfeSentWebhookNotification,
  TicketBaiWsSpfeStatusWebhookNotification,
  TicketBaiWsWebhook,
  TicketBaiWsWebhookEvent,
  TicketBaiWsWebhookNotification,
  TicketBaiWsWebhookNotificationByEvent,
  TicketBaiWsWebhookNotificationEnvironment,
  TicketBaiWsWebhookNotificationHeaders,
  TicketBaiWsWebhookRequest,
  TicketBaiWsWebhookResponse,
  TicketBaiWsWebhookSpfeError,
  TicketBaiWsSiiSentWebhookNotification,
  TicketBaiWsSiiWebhookStatus,
  TicketBaiWsWebhookSiiError,
} from '@osumi/ticketbaiws';
```

## Errores

Las operaciones REST pueden lanzar:

```text
TicketBaiWsApiError
TicketBaiWsHttpError
TicketBaiWsNetworkError
TicketBaiWsResponseError
```

Consulta [Primeros pasos](getting-started.md).

## Notas sobre la documentación oficial

Hay dos puntos especialmente relevantes:

### GET con body o query string

Algunos ejemplos cURL/PHP utilizan un body JSON para filtrar un GET, mientras otros ejemplos construyen:

```text
?activo=true
```

`@osumi/ticketbaiws` utiliza siempre query string en operaciones GET.

### Respuesta del GET individual

`GET /webhooks/{codigo_webhook}/` devuelve un único
objeto de configuración.

El SDK utiliza `TicketBaiWsWebhook` como tipo de `return`.

El listado `GET /webhooks/` continúa devolviendo un array.

## Documentación oficial

- [Crear webhook](https://ticketbaiws.eus/es/webhooks-post/)
- [Modificar webhook](https://ticketbaiws.eus/es/webhooks-put/)
- [Consultar webhooks](https://ticketbaiws.eus/es/webhooks-get/)
- [Eliminar webhook](https://ticketbaiws.eus/es/webhooks-delete/)
- [Documentación general](https://ticketbaiws.eus/es/documentacion-api/)

---

[← Volver al índice de documentación](README.md)
