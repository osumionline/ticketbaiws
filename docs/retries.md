# Reintentos HTTP

[← Volver al índice de documentación](README.md)

Desde la versión 1.1.1, `@osumi/ticketbaiws` permite configurar reintentos automáticos de peticiones que reciben HTTP 429 (límite de peticiones excedido). Esta funcionalidad es opcional y está desactivada por defecto.

Desde la versión 1.1.2, los clientes que hayan activado los reintentos sin especificar los métodos elegibles reintentarán también las operaciones POST, PUT y DELETE. Los clientes que no hayan activado los reintentos mantienen su comportamiento anterior.

## Activación

```ts
import { TicketBaiWsClient } from '@osumi/ticketbaiws';

const client = new TicketBaiWsClient({
  token: companyTestToken,
  issuerNif: companyNif,
  environment: 'test',
  retry: {
    maxRetries: 3,
  },
});

const response = await client.system.status();
```

Esta configuración permite hasta tres reintentos adicionales (cuatro peticiones en total) para una petición que reciba HTTP 429.

Desde la versión 1.1.2, todos los métodos HTTP admitidos son elegibles por defecto cuando se activa la política: GET, POST, PUT y DELETE.

Los reintentos se detienen cuando la operación devuelve una respuesta válida o se produce un error no elegible. Cada petición tiene su propio contador y la política se configura por instancia.

## Configuración completa

```ts
import type {
  TicketBaiWsHttpMethod,
  TicketBaiWsRetryOptions,
} from '@osumi/ticketbaiws';

const methods: readonly TicketBaiWsHttpMethod[] = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
];

const retry: TicketBaiWsRetryOptions = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffFactor: 2,
  jitter: 0.2,
  methods,
};
```

Todas las propiedades son opcionales. Pueden reutilizarse en la opción `retry` de distintos clientes.

| Propiedad        | Por defecto                        | Significado                                                                                                           |
| ---------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `maxRetries`     | `0`                                | Número máximo de reintentos adicionales, entero seguro no negativo.                                                   |
| `initialDelayMs` | `1000`                             | Espera inicial en ms, entero positivo.                                                                                |
| `maxDelayMs`     | `30000`                            | Límite por reintento en ms, entero mayor o igual que la espera inicial.                                               |
| `backoffFactor`  | `2`                                | Factor exponencial finito, mayor o igual que 1.                                                                       |
| `jitter`         | `0.2`                              | Fracción finita entre 0 y 1 de espera aleatoria adicional.                                                            |
| `methods`        | `['GET', 'POST', 'PUT', 'DELETE']` | Métodos elegibles para reintentos. Permite restringir los métodos o utilizar un array vacío para desactivarlos todos. |

Las esperas admiten como máximo `2_147_483_647` ms por los límites de los temporizadores. Una configuración inválida provoca `TicketBaiWsConfigurationError` al construir el cliente. El SDK copia la lista de métodos y no modifica las opciones originales.

## Cálculo de la espera

Para el reintento de índice `n`, empezando en cero:

1. Calcula `initialDelayMs * backoffFactor ** n`, limitado a `maxDelayMs`.
2. Si existe un `Retry-After` válido, utiliza el mayor entre la espera anterior y la indicada por el servidor.
3. Añade una variación aleatoria no negativa de hasta `jitter` veces esa espera.
4. Redondea hacia arriba a milisegundos y limita el resultado a `maxDelayMs`.

Si `Retry-After` supera `maxDelayMs`, no se reintenta: se devuelve el error HTTP. No se reduce la espera solicitada por el servidor.

Con `initialDelayMs: 1000`, `backoffFactor: 2`, `jitter: 0` y sin cabecera `Retry-After`, las esperas para tres reintentos son 1, 2 y 4 segundos. El tiempo acumulado es de 7 segundos, sin contar las propias peticiones HTTP.

El límite `maxDelayMs` se aplica a cada espera, no al tiempo total de la operación. La política no añade un timeout de red global ni una cola de limitación de peticiones entre instancias.

## Cabecera Retry-After

El SDK admite valores en segundos enteros no negativos y fechas HTTP (incluidos los formatos históricos reconocidos por el parser). Una fecha pasada o el valor `0` no reduce la espera exponencial. Una cabecera ausente o no reconocida deja actuar el backoff configurado. Si la respuesta en segundos excede el límite, se propaga el error en lugar de reintentar prematuramente.

Ejemplo: con una espera calculada de 1 segundo y `Retry-After: 5`, se esperan al menos 5 segundos, siempre que el máximo configurado lo permita.

El error conserva la cabecera original sin modificar:

```ts
import { TicketBaiWsHttpError } from '@osumi/ticketbaiws';

try {
  await client.system.status();
} catch (error: unknown) {
  if (error instanceof TicketBaiWsHttpError && error.status === 429) {
    console.warn('Rate limit exceeded', error.retryAfter);
    // Schedule a later attempt according to the application policy.
    // Do not immediately repeat a request if Retry-After requires a wait.
  } else {
    throw error;
  }
}
```

`retryAfter` es `string | null`, no un tiempo en milisegundos. La propiedad está disponible incluso cuando los reintentos están desactivados y en otros errores HTTP que incluyan la cabecera. Si se agotan los reintentos, el SDK propaga el último error conservando su código, mensaje, cuerpo y cabecera.

En navegadores, si la API no expone la cabecera `Retry-After` mediante CORS, `fetch` podría no permitir leerla. En ese caso el SDK aplica el backoff como si la cabecera estuviera ausente.

## Errores y métodos elegibles

Solo se reintentan instancias de `TicketBaiWsHttpError` con estado 429, siempre que el método esté habilitado y la respuesta pueda procesarse. No se reintentan otros errores HTTP (incluido 503 aunque lleve `Retry-After`), errores de red, errores de negocio de TicketBaiWS, respuestas inválidas ni errores de configuración.

Una respuesta `PENDING` o `PARTIAL` válida no es un error de transporte y no genera un reintento. En SII, examina el resultado individual de cada factura; no reenvíes automáticamente un lote completo que ya contiene operaciones correctas. Consulta el estado mediante los mecanismos de TicketBaiWS, preferiblemente con webhooks cuando resulte apropiado.

## Operaciones de escritura

Berein ha confirmado que las peticiones que reciben HTTP 429
desde TicketBaiWS son rechazadas antes de ser procesadas.

Por ello, desde la versión 1.1.2, todos los métodos HTTP
admitidos por el SDK son elegibles por defecto cuando se
activan los reintentos.

```ts
retry: {
    maxRetries: 3,
}
```

No es necesario especificar expresamente POST, PUT o DELETE.

### Idempotencia de la creación de facturas

La especificación OpenAPI 1.0.10 de TicketBaiWS documenta
que POST `/tbai/` es idempotente por empresa, fecha,
serie y número.

Si se reenvía una factura existente con los mismos datos,
TicketBaiWS devuelve la factura original sin duplicarla.

Esta garantía es específica de la operación de alta de
facturas. No debe interpretarse como una garantía general
de idempotencia de todas las operaciones del API.

La política de reintentos del SDK continúa limitada
exclusivamente a HTTP 429. No reintenta automáticamente
errores de red, timeouts, errores HTTP 5xx ni errores
funcionales de TicketBaiWS.

### Compatibilidad con la versión 1.1.1

En la versión 1.1.1, al activar los reintentos sin indicar
los métodos, únicamente se reintentaban peticiones GET.

Para mantener expresamente ese comportamiento:

```ts
retry: {
    maxRetries: 3,
    methods: ['GET'],
}
```

También es posible seleccionar cualquier combinación de
los métodos admitidos.

### Conservación de la petición original

El SDK conserva el método, URL, credenciales y cuerpo
JSON serializado al repetir la petición.

Los cuerpos de tipo `ReadableStream` no se reintentan
porque pueden haberse consumido.

El SDK no introduce una clave de idempotencia automática
ni garantiza la ejecución exactamente una vez.

Las garantías de procesamiento e idempotencia corresponden
al servicio TicketBaiWS. La aplicación consumidora sigue
siendo responsable de gestionar correctamente sus
operaciones fiscales.

## Desactivar los reintentos

Omite `retry` o utiliza `retry: { maxRetries: 0 }`. En ambos casos se conserva el comportamiento de la versión 1.1.0: se propaga el error y el consumidor decide si desea realizar otra petición.

## Documentación relacionada

- [Primeros pasos y errores](getting-started.md#errores)
- [Webhooks](webhooks.md)
- [Documentación oficial de TicketBaiWS](https://ticketbaiws.eus/es/documentacion-api/)
