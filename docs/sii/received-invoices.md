# SII — Facturas recibidas

[← Volver a SII](README.md) · [Índice de documentación](../README.md)

## Resumen de métodos

| Método | HTTP | Endpoint |
| --- | --- | --- |
| `client.sii.receivedInvoices.submit(data)` | POST | `/sii-recibidas/` |
| `client.sii.receivedInvoices.list(filters?)` | GET | `/sii-recibidas/` |
| `client.sii.receivedInvoices.cancel(data)` | DELETE | `/sii-recibidas/` |

Se utilizan los modelos propios de SII, no los modelos de LROE. La especificación contempla el libro de recibidas de AEAT, Gipuzkoa y Araba, según la empresa; para Bizkaia indica utilizar [LROE](../bizkaia/received-invoices.md). Consulta las condiciones de activación en el [índice SII](README.md).

## Enviar facturas recibidas

`submit()` permite enviar altas y modificaciones mediante la misma operación POST. Según OpenAPI, si la factura ya existe en SII, TicketBaiWS la tramita como modificación. El SDK no consulta previamente el estado ni crea una operación PUT adicional.

```ts
import type { TicketBaiWsSubmitSiiReceivedInvoicesRequest } from '@osumi/ticketbaiws';

const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
  sincrono: true,
  facturas: [
    {
      fecha: '20/11/2026',
      fecha_registro_contable: '24/11/2026',
      nombre_social: 'Proveedor de ejemplo S.L.',
      nif: 'B01000012',
      pais: 'ES',
      serie: 'A',
      num_factura: '2026-0715',
      descripcion: 'Material de oficina',
      importe_total: 121,
      regimen_iva: '01',
      bases: [
        {
          base_imponible: 100,
          tipo_iva: 21,
          tipo_req: 0,
          cuota_soportada: 21,
          cuota_deducible: 21,
          tipo: 'gasto',
        },
      ],
    },
  ],
};

const response = await client.sii.receivedInvoices.submit(request);
```

### Modelo del lote

```ts
interface TicketBaiWsSubmitSiiReceivedInvoicesRequest {
  readonly sincrono?: boolean;
  readonly facturas: readonly TicketBaiWsSiiReceivedInvoice[];
}
```

OpenAPI documenta entre 1 y 1000 facturas por petición y hasta 12 bases por factura. El SDK no divide lotes automáticamente ni aplica estas restricciones mediante validaciones en tiempo de ejecución.

`sincrono: true` solicita procesamiento en la misma llamada. Si se omite `sincrono` o se utiliza `false`, el envío puede procesarse posteriormente. El SDK conserva la diferencia entre omitir la propiedad y enviar `false` explícitamente. No añade un valor por defecto al JSON.

### Modelo de factura

```ts
interface TicketBaiWsSiiReceivedInvoice {
  readonly fecha: string;
  readonly fecha_registro_contable?: string;
  readonly nombre_social: string;
  readonly nif: string;
  readonly pais?: string;
  readonly tipo_documento?: TicketBaiWsSiiDocumentType;
  readonly serie?: string;
  readonly num_factura: string;
  readonly descripcion?: string;
  readonly importe_total: number;
  readonly bases: readonly TicketBaiWsSiiReceivedInvoiceBase[];
  readonly prorrata?: number;
  readonly simplificada?: boolean;
  readonly importacion?: boolean;
  readonly inversion_sujeto_pasivo?: boolean;
  readonly regimen_iva?: string;
  readonly rectificativa?: boolean;
  readonly num_factura_rectificada?: string;
  readonly fecha_rectificada?: string;
  readonly clave_rectificativa?: string;
  readonly tipo_rectificativa?: TicketBaiWsSiiRectificationType;
  readonly base_rectificada?: number;
  readonly cuota_rectificada?: number;
  readonly deducir_en_periodo?: string;
}
```

| Campo | Descripción |
| --- | --- |
| `fecha` | Fecha de expedición, `dd/mm/yyyy` |
| `fecha_registro_contable` | Fecha de registro contable, `dd/mm/yyyy`; determina periodo y plazo. El API utiliza la fecha de envío si se omite |
| `nombre_social`, `nif` | Identificación del proveedor |
| `pais` | Código ISO del país del proveedor; ES por defecto según el API |
| `tipo_documento` | Identificación de proveedor extranjero; `02` a `07` |
| `serie`, `num_factura` | Identificación de factura |
| `descripcion` | Descripción de la operación |
| `importe_total` | Importe total |
| `bases` | Bases imponibles |
| `prorrata` | Porcentaje de prorrata |
| `simplificada`, `importacion`, `inversion_sujeto_pasivo` | Indicadores de características fiscales de la factura |
| `regimen_iva` | Código de régimen de IVA como texto, p. ej. `'01'` |
| `rectificativa` | Indicador de factura rectificativa |
| `num_factura_rectificada`, `fecha_rectificada` | Identificación de la factura rectificada |
| `clave_rectificativa` | Clave de rectificación, sin enumeración cerrada en el esquema |
| `tipo_rectificativa` | `'S'` (sustitución) o `'I'` (diferencias) |
| `base_rectificada`, `cuota_rectificada` | Importes de rectificación |
| `deducir_en_periodo` | Periodo posterior de deducción, `yyyy-mm` |

El esquema marca seis propiedades como obligatorias: `fecha`, `nombre_social`, `nif`, `num_factura`, `importe_total` y `bases`. Esto no significa que todas las combinaciones posibles de campos opcionales sean fiscalmente válidas.

### Bases imponibles

```ts
interface TicketBaiWsSiiReceivedInvoiceBase {
  readonly base_imponible?: number;
  readonly tipo_iva?: number;
  readonly tipo_req?: number;
  readonly cuota_soportada?: number;
  readonly cuota_deducible?: number;
  readonly tipo?: TicketBaiWsSiiExpenseType;
}
```

`TicketBaiWsSiiExpenseType` admite `'gasto'`, `'compras'` e `'inversion'`.

Aunque OpenAPI no marca como obligatorias las propiedades internas de las bases, proporciona ejemplos con importes y tipos impositivos. Informa los datos que correspondan a la factura. No asumas que una base vacía o un array vacío será aceptado.

El modelo no incluye el alias `importe` que se admite en LROE. La obligatoriedad de las propiedades internas y su equivalencia con LROE están pendientes de confirmación (DISC-023). Las reglas condicionales de las rectificativas también están pendientes.

## Consultar facturas recibidas

```ts
const response = await client.sii.receivedInvoices.list({
  nif_emisor: 'B01000012',
  desde: '01/11/2026',
  hasta: '30/11/2026',
  estado: 'CORRECTO',
  limite: 100,
});
```

También puede llamarse a `list()` sin argumentos.

```ts
interface TicketBaiWsListSiiReceivedInvoicesRequest
  extends TicketBaiWsListSiiIssuedInvoicesRequest {
  readonly nif_emisor?: string;
}
```

Los filtros son `serie`, `numero`, `factura`, `estado`, `desde`, `hasta`, `limite` y `nif_emisor` (NIF del proveedor). Tienen el mismo formato y límites que los descritos en [Facturas emitidas](issued-invoices.md#filtros). Se envían en la query string. Los registros se devuelven del más reciente al más antiguo.

```ts
type TicketBaiWsSiiReceivedInvoiceRecord = TicketBaiWsSiiRecord;

type TicketBaiWsListSiiReceivedInvoicesResponse =
  TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiReceivedInvoiceRecord[]>;
```

La estructura común se explica en [Modelo de respuesta](issued-invoices.md#modelo-de-respuesta). El ejemplo oficial de recibidas reproduce el de emitidas, por lo que la estructura específica de recibidas sigue pendiente de confirmación (DISC-017 y DISC-027). No se garantiza que todos los campos del modelo común estén siempre presentes.

## Anular facturas recibidas

`cancel()` utiliza DELETE con un cuerpo JSON. Si el registro no se ha enviado todavía, TicketBaiWS lo descarta. Si Hacienda ya lo tiene, tramita la baja.

```ts
import type { TicketBaiWsCancelSiiReceivedInvoicesRequest } from '@osumi/ticketbaiws';

const request: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
  sincrono: true,
  facturas: [
    {
      nif: 'B01000012',
      pais: 'ES',
      serie: 'A',
      num_factura: '2026-0715',
      fecha: '20/11/2026',
    },
  ],
};

const response = await client.sii.receivedInvoices.cancel(request);
```

```ts
interface TicketBaiWsCancelSiiReceivedInvoice {
  readonly nif: string;
  readonly pais?: string;
  readonly serie?: string;
  readonly num_factura: string;
  readonly fecha: string;
}

interface TicketBaiWsCancelSiiReceivedInvoicesRequest {
  readonly sincrono?: boolean;
  readonly facturas: readonly TicketBaiWsCancelSiiReceivedInvoice[];
}
```

`nif`, `num_factura` y `fecha` identifican la factura; `pais` y `serie` son opcionales según el esquema. La fecha corresponde a la expedición, no a la fecha de registro contable. El SDK no decide si procede descartar o dar de baja el registro ni transforma el cuerpo en parámetros GET.

El ejemplo oficial de DELETE reutiliza un resultado de alta. Por ello, no se presupone que los resultados de cancelación siempre contengan `operacion: 'baja'`, un CSV o un estado concreto. Consulta DISC-018 y DISC-027.

## Resultados de envío y anulación

Ambos métodos utilizan el mismo modelo de resultado individual, con aliases de respuesta separados:

```ts
interface TicketBaiWsSiiReceivedInvoiceOperationResult {
  readonly serie?: string | null;
  readonly num_factura?: string;
  readonly nif?: string;
  readonly result: TicketBaiWsSiiMutationResult;
  readonly id?: number | null;
  readonly operacion?: string | null;
  readonly errores?: readonly unknown[];
  readonly avisos?: readonly unknown[];
  readonly estado?: TicketBaiWsSiiStatus | null;
  readonly csv?: string | null;
  readonly [key: string]: unknown;
}

type TicketBaiWsSubmitSiiReceivedInvoicesResponse =
  TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]>;

type TicketBaiWsCancelSiiReceivedInvoicesResponse =
  TicketBaiWsSuccessResponse<readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]>;
```

El SDK conserva el sobre general. Ejemplo ilustrativo de un lote con resultado parcial:

```json
{
  "result": "OK",
  "return": [
    {
      "num_factura": "2026-0715",
      "result": "OK",
      "id": 845,
      "operacion": "alta",
      "errores": [],
      "avisos": []
    },
    {
      "num_factura": "2026-0716",
      "result": "ERROR",
      "errores": [{ "codigo": "EXAMPLE", "descripcion": "Error de ejemplo" }]
    }
  ],
  "msg": null
}
```

La segunda factura no provoca una excepción por sí sola, porque el resultado general es `OK`.

```ts
const response = await client.sii.receivedInvoices.submit(request);

for (const invoice of response.return) {
  if (invoice.result === 'ERROR') {
    console.error(invoice.num_factura, invoice.errores ?? []);
    continue;
  }

  console.log(invoice.num_factura, invoice.estado, invoice.csv);
}
```

El resultado individual `OK` no garantiza que el registro ya haya sido aceptado por Hacienda. Para comprobar el estado, utiliza los datos disponibles de la respuesta o una consulta posterior de recibidas. No asumas que el envío asíncrono produce el mismo conjunto de propiedades que el síncrono.

Los elementos de `errores` y `avisos` se representan mediante `unknown`. El ejemplo anterior es ilustrativo; no confirma su estructura real. El SDK no desempaqueta ni transforma estos resultados ni impone una política de reenvío de facturas rechazadas. Las aclaraciones pendientes se registran en [Discrepancias](../discrepancias.md).

## Tipos públicos

```ts
import type {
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
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiRectificationType,
} from '@osumi/ticketbaiws';
```

## Errores y referencia

El transporte común lanza los errores correspondientes ante fallos de configuración, red, HTTP, respuestas inválidas o errores generales del API. Las respuestas generales `PENDING` no están admitidas actualmente por estos métodos. Consulta [Primeros pasos](../getting-started.md#errores) y [Reintentos HTTP](../retries.md).

El contrato de referencia es [OpenAPI 1.0.11](https://api.ticketbaiws.eus/openapi.json). Los ejemplos de esta guía no sustituyen la validación fiscal del servicio ni constituyen peticiones reales verificadas.
