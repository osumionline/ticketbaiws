# SII — Facturas emitidas

[← Volver a SII](README.md) · [Índice de documentación](../README.md)

## Resumen

```ts
client.sii.issuedInvoices.list(filters?)
```

El recurso utiliza `GET /sii-envios/`. Consulta los registros de facturas emitidas del SII, del más reciente al más antiguo.

No existe un método independiente de alta, modificación o baja de emitidas en este recurso. TicketBaiWS gestiona los envíos asociados a las operaciones de facturación existentes: el alta mediante `POST /tbai/`, las correcciones mediante `zuzendu` y las anulaciones mediante la operación correspondiente de facturación, cuando proceda según la configuración de la empresa. Consulta [Facturación](../invoices.md) y las consideraciones territoriales del [índice SII](README.md).

## Consultar registros

Sin filtros:

```ts
const response = await client.sii.issuedInvoices.list();
```

Con filtros:

```ts
import type { TicketBaiWsListSiiIssuedInvoicesRequest } from '@osumi/ticketbaiws';

const filters: TicketBaiWsListSiiIssuedInvoicesRequest = {
  desde: '01/11/2026',
  hasta: '30/11/2026',
  estado: 'INCORRECTO',
  limite: 100,
};

const response = await client.sii.issuedInvoices.list(filters);
```

## Filtros

```ts
interface TicketBaiWsListSiiIssuedInvoicesRequest {
  readonly serie?: string;
  readonly numero?: string;
  readonly factura?: string;
  readonly estado?: TicketBaiWsSiiStatus;
  readonly desde?: string;
  readonly hasta?: string;
  readonly limite?: number;
}
```

| Campo | Descripción |
| --- | --- |
| `serie` | Serie de la factura |
| `numero` | Número de la factura |
| `factura` | Serie y número tal como se declaran en SII |
| `estado` | Estado del registro SII |
| `desde` | Fecha inicial de expedición, `dd/mm/yyyy` |
| `hasta` | Fecha final de expedición, `dd/mm/yyyy` |
| `limite` | Número de registros (100 por defecto; máximo 1000) |

Todos son opcionales y pueden combinarse. El SDK los envía mediante query string, conserva los ceros iniciales de los identificadores y omite los campos no proporcionados. Si se omite `limite`, el servidor aplica su valor predeterminado.

No se documenta un parámetro de paginación para este endpoint. El SDK no recorre páginas automáticamente ni garantiza que una sola consulta devuelva todos los registros de un periodo. Utiliza filtros adecuados y evita las consultas en bucle sin espera.

## Modelo de respuesta

```ts
type TicketBaiWsSiiIssuedInvoiceRecord = TicketBaiWsSiiRecord;

type TicketBaiWsListSiiIssuedInvoicesResponse =
  TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiIssuedInvoiceRecord[]>;
```

El registro común del SDK tiene la siguiente estructura:

```ts
interface TicketBaiWsSiiRecord {
  readonly id: number;
  readonly serie?: string | null;
  readonly numero?: string | null;
  readonly factura: string;
  readonly fecha_emision?: string | null;
  readonly periodo?: string | null;
  readonly libro?: TicketBaiWsSiiBook;
  readonly operacion?: string | null;
  readonly estado: TicketBaiWsSiiStatus;
  readonly csv?: string | null;
  readonly errores?: readonly unknown[];
  readonly avisos?: readonly unknown[];
  readonly fecha_limite?: string | null;
  readonly fecha_envio?: string | null;
  readonly intentos?: number;
  readonly [key: string]: unknown;
}
```

| Campo | Significado |
| --- | --- |
| `id` | Identificador interno del registro |
| `serie`, `numero`, `factura` | Identificación de la factura |
| `fecha_emision`, `periodo` | Fecha de emisión y periodo fiscal |
| `libro` | `emitidas` o `recibidas` en el modelo común |
| `operacion` | Operación asociada al registro; valores conocidos: alta, modificacion y baja |
| `estado` | Estado SII del registro |
| `csv` | Código seguro de verificación |
| `errores`, `avisos` | Incidencias del registro |
| `fecha_limite`, `fecha_envio` | Plazo y fecha de envío |
| `intentos` | Número de intentos |

Ejemplo ilustrativo de respuesta:

```json
{
  "result": "OK",
  "return": [
    {
      "id": 512,
      "serie": "A",
      "numero": "2026000245",
      "factura": "A2026000245",
      "fecha_emision": "24/11/2026",
      "periodo": "2026-11",
      "libro": "emitidas",
      "operacion": "alta",
      "estado": "CORRECTO",
      "csv": "EXAMPLE-CSV",
      "errores": [],
      "avisos": [],
      "fecha_limite": "30/11/2026",
      "fecha_envio": "24/11/2026 10:12:03",
      "intentos": 1
    }
  ],
  "msg": null
}
```

## Consultar el resultado del envío

```ts
const response = await client.sii.issuedInvoices.list({
  serie: 'A',
  numero: '2026000245',
});

for (const record of response.return) {
  console.log(record.factura, record.estado);

  if (record.estado === 'CORRECTO') {
    console.log(record.csv ?? 'CSV no disponible');
  } else {
    console.log(record.errores ?? [], record.avisos ?? []);
  }
}
```

Una respuesta general `OK` no garantiza que los registros hayan sido aceptados por Hacienda. Examina `estado` individualmente. Un registro con `estado: 'PENDIENTE'` puede formar parte de una respuesta correcta.

Para las notificaciones de resultado existe el evento `sii_envio`; consulta [Webhooks](../webhooks.md).

## Limitaciones del contrato

La especificación proporciona ejemplos y no un esquema completo del contenido de `return`. Las propiedades opcionales y la nulabilidad del modelo son decisiones provisionales. Incluso la obligatoriedad de `id`, `factura` y `estado` deberá confirmarse con Berein. La propiedad `operacion` utiliza `string | null` en los registros, en lugar de limitarla a los valores conocidos del webhook. Los elementos de `errores` y `avisos` utilizan `unknown`; comprueba su estructura antes de acceder a sus propiedades.

Consulta DISC-027 en [Discrepancias](../discrepancias.md). El SDK no valida automáticamente la estructura fiscal de los elementos de la respuesta.

## Tipos públicos

```ts
import type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
  TicketBaiWsSiiRecord,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiBook,
  TicketBaiWsSiiOperation,
} from '@osumi/ticketbaiws';
```

## Errores y referencia

Si la empresa no tiene el SII activado, la especificación documenta `result: 'ERROR'` con el mensaje `SII is not enabled for this company`. El SDK lo convierte en `TicketBaiWsApiError` cuando se recibe una respuesta válida del API con ese resultado. Consulta [Primeros pasos](../getting-started.md#errores) para el tratamiento de errores.

Referencia: [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json), versión 1.0.11.
