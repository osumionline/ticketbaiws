# SII — Facturas recibidas

[← Volver a SII](README.md) · [Índice de documentación](../README.md)

## Resumen de métodos

| Método | HTTP | Endpoint |
| --- | --- | --- |
| `client.sii.receivedInvoices.submit(data)` | POST | `/sii-recibidas/` |
| `client.sii.receivedInvoices.list(filters?)` | GET | `/sii-recibidas/` |
| `client.sii.receivedInvoices.cancel(data)` | DELETE | `/sii-recibidas/` |

Los modelos SII son independientes de LROE. El libro de recibidas puede corresponder a AEAT, Gipuzkoa o Araba según el régimen de la empresa. En Bizkaia con normativa foral se utiliza [LROE](../bizkaia/received-invoices.md). Consulta las condiciones de activación en el [índice SII](README.md).

## Enviar facturas recibidas

`submit()` permite alta y modificación mediante POST. Si la factura ya existe en SII, TicketBaiWS tramita una modificación. No se realiza una consulta previa ni una petición PUT adicional.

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

OpenAPI documenta de 1 a 1000 facturas por POST y de 1 a 12 bases por factura. El SDK no divide lotes automáticamente ni valida sus longitudes localmente. `sincrono: true` solicita procesamiento en la misma llamada; omitirlo o indicar `false` permite el procesamiento posterior. Se conserva la diferencia entre omitir un campo y enviarlo explícitamente con `false`.

### Modelo de factura

```ts
interface TicketBaiWsSiiReceivedInvoiceFields {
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
  readonly serie_factura_rectificada?: string;
  readonly clave_rectificativa?: string;
  readonly tipo_rectificativa?: TicketBaiWsSiiRectificationType;
  readonly base_rectificada?: number;
  readonly cuota_rectificada?: number;
  readonly deducir_en_periodo?: string;
}

type TicketBaiWsSiiReceivedInvoiceRectification =
  | {
      readonly rectificativa: true;
      readonly num_factura_rectificada: string;
      readonly fecha_rectificada: string;
    }
  | {
      readonly rectificativa?: false;
      readonly num_factura_rectificada?: string;
      readonly fecha_rectificada?: string;
    };

type TicketBaiWsSiiReceivedInvoice =
  TicketBaiWsSiiReceivedInvoiceFields & TicketBaiWsSiiReceivedInvoiceRectification;
```

| Campo | Descripción |
| --- | --- |
| `fecha` | Expedición, `dd/mm/yyyy` |
| `fecha_registro_contable` | Registro contable, `dd/mm/yyyy`; determina periodo y plazo. El API utiliza fecha de envío si se omite |
| `nombre_social`, `nif` | Identificación del proveedor |
| `pais` | Código ISO del país; ES por defecto según API |
| `tipo_documento` | Identificación de proveedor extranjero; `02` a `07` |
| `serie`, `num_factura` | Identificación de factura |
| `descripcion` | Descripción de la operación |
| `importe_total` | Importe total |
| `bases` | Bases imponibles |
| `prorrata` | Porcentaje de prorrata |
| `simplificada`, `importacion`, `inversion_sujeto_pasivo` | Indicadores fiscales |
| `regimen_iva` | Código de régimen de IVA como texto, p. ej. `'01'` |
| `rectificativa` | Indicador de rectificativa |
| `serie_factura_rectificada` | Serie opcional de factura rectificada |
| `num_factura_rectificada`, `fecha_rectificada` | Obligatorios si `rectificativa: true` |
| `clave_rectificativa` | Clave de rectificación, sin enumeración cerrada en el esquema |
| `tipo_rectificativa` | `'S'` (sustitución) o `'I'` (diferencias) |
| `base_rectificada`, `cuota_rectificada` | Importes de rectificación |
| `deducir_en_periodo` | Periodo posterior de deducción, `yyyy-mm` |

Las seis propiedades generales obligatorias son `fecha`, `nombre_social`, `nif`, `num_factura`, `importe_total` y `bases`. El tipo de documento `07` significa no censado (IDType del SII); `02` corresponde a NIF-IVA, `03` pasaporte, `04` documento oficial de identificación, `05` certificado de residencia y `06` otro documento probatorio. Los códigos se conservan como strings.

### Bases imponibles

```ts
type TicketBaiWsSiiReceivedInvoiceBaseAmount =
  | { readonly base_imponible: number; readonly importe?: number }
  | { readonly importe: number; readonly base_imponible?: number };

interface TicketBaiWsSiiReceivedInvoiceBaseFields {
  readonly tipo_iva: number;
  readonly tipo_req?: number;
  readonly cuota_soportada?: number;
  readonly cuota_deducible?: number;
  readonly tipo?: TicketBaiWsSiiExpenseType;
}

type TicketBaiWsSiiReceivedInvoiceBase =
  TicketBaiWsSiiReceivedInvoiceBaseFields & TicketBaiWsSiiReceivedInvoiceBaseAmount;
```

Cada base necesita `tipo_iva` y al menos `base_imponible` o su alias `importe`. `tipo_req` es opcional. Si se informan ambos importes, el SDK los conserva; no los transforma. Un valor cero es un valor informado, no ausencia del campo. No se admite epígrafe en estas bases SII. El tipo `TicketBaiWsSiiExpenseType` admite `'gasto'`, `'compras'` e `'inversion'`.

```ts
import type { TicketBaiWsSiiReceivedInvoiceBase } from '@osumi/ticketbaiws';

const base: TicketBaiWsSiiReceivedInvoiceBase = {
  importe: 100,
  tipo_iva: 21,
};
```

### Rectificativas

```ts
import type { TicketBaiWsSiiReceivedInvoice } from '@osumi/ticketbaiws';

const rectification: TicketBaiWsSiiReceivedInvoice = {
  fecha: '25/11/2026',
  nombre_social: 'Proveedor de ejemplo S.L.',
  nif: 'B01000012',
  serie: 'A',
  num_factura: '2026-0716',
  rectificativa: true,
  serie_factura_rectificada: 'A',
  num_factura_rectificada: '2026-0715',
  fecha_rectificada: '20/11/2026',
  clave_rectificativa: 'R1',
  tipo_rectificativa: 'I',
  importe_total: -12.1,
  bases: [{ base_imponible: -10, tipo_iva: 21 }],
};
```

El modelo exige número y fecha de la factura rectificada cuando `rectificativa` es true. Si no se trata de una rectificativa, puede omitirse ese indicador. Una nueva factura rectificativa no equivale necesariamente a la modificación de un registro existente. Las condiciones fiscales siguen siendo responsabilidad de TicketBaiWS.

## Consultar facturas recibidas

```ts
const response = await client.sii.receivedInvoices.list({
  nif_emisor: 'B01000012',
  desde: '01/11/2026',
  hasta: '30/11/2026',
  estado: 'CORRECTO',
  limite: 100,
  offset: 0,
});
```

```ts
interface TicketBaiWsListSiiReceivedInvoicesRequest extends TicketBaiWsSiiListFilters {
  readonly nif_emisor?: string;
}

type TicketBaiWsSiiReceivedInvoiceRecord = TicketBaiWsSiiRecord<'recibidas'>;

type TicketBaiWsListSiiReceivedInvoicesResponse =
  TicketBaiWsListSiiRecordsResponse<'recibidas'>;
```

Puede llamarse sin argumentos. Acepta los [filtros comunes](issued-invoices.md#filtros) y `nif_emisor`, pero no `libro`. Los registros usan el esquema común `SiiRegistro`; en recibidas pueden aparecer `nif_emisor` y `nombre_emisor`. Se devuelven del más reciente al más antiguo. Para la paginación consulta [SII](README.md#paginación).

## Anular facturas recibidas

`cancel()` utiliza DELETE con cuerpo JSON. Si el registro ya se envió a Hacienda se tramita una baja (`operacion: 'baja'`, id del registro de baja). Si no se envió, se descarta (`operacion: 'descartada'`, estado del registro `DESCARTADO`); el id puede ser null si no existía nada en cola. El descarte no genera un envío a Hacienda.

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

`nif`, `num_factura` y `fecha` (expedición) son obligatorios. `pais` y `serie` son opcionales. El SDK no decide si procede descartar o dar de baja. Con `sincrono` se devuelve además el estado y CSV conforme al contrato; el modelo los mantiene opcionales por representar conjuntamente ambos modos.

## Resultados de envío y anulación

Ambos métodos utilizan el esquema `SiiResultado`:

```ts
type TicketBaiWsSiiMutationResult = 'OK' | 'ERROR';
type TicketBaiWsSiiMutationOperation = TicketBaiWsSiiOperation | 'descartada';

interface TicketBaiWsSiiReceivedInvoiceOperationResult {
  readonly serie: string;
  readonly num_factura: string;
  readonly nif: string;
  readonly result: TicketBaiWsSiiMutationResult;
  readonly id: number | null;
  readonly operacion: TicketBaiWsSiiMutationOperation | null;
  readonly errores: readonly TicketBaiWsSiiError[];
  readonly avisos?: readonly TicketBaiWsSiiWarning[];
  readonly estado?: TicketBaiWsSiiStatus;
  readonly csv?: string;
  readonly [key: string]: unknown;
}

type TicketBaiWsSubmitSiiReceivedInvoicesResponse =
  TicketBaiWsBatchResponse<readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]>;

type TicketBaiWsCancelSiiReceivedInvoicesResponse =
  TicketBaiWsBatchResponse<readonly TicketBaiWsSiiReceivedInvoiceOperationResult[]>;
```

Los siete primeros campos son obligatorios; `id` y `operacion` pueden ser null, por ejemplo ante errores de datos. `avisos` corresponde a POST y `estado`/`csv` al modo síncrono. El CSV, cuando está presente, es string. Consulta los [tipos comunes de error y aviso](issued-invoices.md#modelo-de-respuesta).

### Resultado general PARTIAL

El API devuelve `OK` (todas correctas), `PARTIAL` (mezcla de correctas y erróneas) o `ERROR` (todas erróneas o fallo de la petición). `PARTIAL` es un resultado válido de ambos métodos y no lanza una excepción.

Ejemplo ilustrativo de POST de dos facturas, una correcta y otra con error:

```json
{
  "result": "PARTIAL",
  "return": [
    {
      "serie": "A",
      "num_factura": "2026-0715",
      "nif": "B01000012",
      "result": "OK",
      "id": 845,
      "operacion": "alta",
      "errores": [],
      "avisos": []
    },
    {
      "serie": "A",
      "num_factura": "2026-0716",
      "nif": "B01000012",
      "result": "ERROR",
      "id": null,
      "operacion": null,
      "errores": [{ "codigo": "DATOS", "descripcion": "Datos de factura no válidos" }],
      "avisos": []
    }
  ],
  "msg": "Error en una factura"
}
```

```ts
const response = await client.sii.receivedInvoices.submit(request);

for (const invoice of response.return) {
  if (invoice.result === 'ERROR') {
    // Inspect invoice.errores and decide how to correct this invoice.
    continue;
  }
  console.log(invoice.id, invoice.estado);
}
```

El resultado individual `OK` no garantiza aceptación fiscal. En modo asíncrono, consulta después los registros o procesa el webhook. No se reenvía automáticamente el lote completo si una parte ha fallado.

### Resultado general ERROR

```ts
import { TicketBaiWsApiError } from '@osumi/ticketbaiws';

try {
  await client.sii.receivedInvoices.submit(request);
} catch (error: unknown) {
  if (!(error instanceof TicketBaiWsApiError)) {
    throw error;
  }
  const detail = error.apiResponse.return;
  if (Array.isArray(detail)) {
    // Validate the individual results before processing them.
  } else {
    // The request may have failed before processing any invoice (null).
  }
  // Apply the application's failure policy; do not retry automatically.
}
```

La excepción conserva la respuesta original. `apiResponse.return` tiene tipo `unknown`, por lo que corresponde al consumidor validar su contenido antes de utilizarlo como array de resultados. El SDK no impone una política de reenvío fiscal.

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
  TicketBaiWsSiiReceivedInvoiceBaseAmount,
  TicketBaiWsSiiReceivedInvoiceBaseFields,
  TicketBaiWsSiiReceivedInvoiceFields,
  TicketBaiWsSiiReceivedInvoiceRectification,
  TicketBaiWsSiiReceivedInvoiceOperationResult,
  TicketBaiWsSiiReceivedInvoiceRecord,
  TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  TicketBaiWsSubmitSiiReceivedInvoicesResponse,
  TicketBaiWsSiiDocumentType,
  TicketBaiWsSiiExpenseType,
  TicketBaiWsSiiMutationOperation,
  TicketBaiWsSiiMutationResult,
  TicketBaiWsSiiRectificationType,
  TicketBaiWsSiiError,
  TicketBaiWsSiiWarning,
} from '@osumi/ticketbaiws';
```

## Errores y referencia

El transporte común gestiona errores de configuración, red, HTTP, formato y errores generales del API. `PENDING` general no está admitido en SII; el estado individual `PENDIENTE` sí. Consulta [Primeros pasos](../getting-started.md#errores) y [Reintentos HTTP](../retries.md).

Referencia: [OpenAPI 1.0.12](https://api.ticketbaiws.eus/openapi.json). Los ejemplos son ilustrativos, no peticiones reales verificadas ni una validación de sus condiciones fiscales.
