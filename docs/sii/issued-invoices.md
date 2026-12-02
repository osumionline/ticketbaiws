# SII — Facturas emitidas

[← Volver a SII](README.md) · [Índice de documentación](../README.md)

## Resumen

```ts
client.sii.issuedInvoices.list(filters?)
```

El recurso utiliza `GET /sii-envios/` con `libro=emitidas`, del registro más reciente al más antiguo. El filtro se aplica automáticamente incluso si se proporciona un objeto más amplio. Para consultar ambos libros utiliza `client.sii.list()`.

TicketBaiWS gestiona automáticamente los envíos de emitidas al SII de AEAT cuando corresponde: alta mediante POST `/tbai/`, modificación mediante `zuzendu` y baja mediante la anulación de factura. No existe un método independiente de escritura de emitidas SII. En empresas vascas sujetas a normativa estatal, se espera la aceptación TicketBAI. Las empresas de Araba o Gipuzkoa con normativa foral solo utilizan SII de recibidas; Bizkaia con normativa foral utiliza LROE. Consulta [Facturación](../invoices.md) y el [ámbito territorial](README.md#activación-y-ámbito-territorial).

## Consultar registros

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
  offset: 0,
};

const response = await client.sii.issuedInvoices.list(filters);
```

## Filtros

```ts
interface TicketBaiWsSiiListFilters {
  readonly serie?: string;
  readonly numero?: string;
  readonly factura?: string;
  readonly estado?: TicketBaiWsSiiStatus;
  readonly desde?: string;
  readonly hasta?: string;
  readonly limite?: number;
  readonly offset?: number;
}

type TicketBaiWsListSiiIssuedInvoicesRequest = TicketBaiWsSiiListFilters;
```

| Campo | Descripción |
| --- | --- |
| `serie` | Serie de la factura |
| `numero` | Número de factura |
| `factura` | Serie y número tal como se declaran al SII |
| `estado` | Estado del registro SII |
| `desde` | Fecha inicial de expedición, `dd/mm/yyyy` |
| `hasta` | Fecha final de expedición, `dd/mm/yyyy` |
| `limite` | Número de registros (100 por defecto; máximo 1000) |
| `offset` | Registros que se saltan, entero no negativo |

Todos son opcionales y combinables. El SDK envía query string, conserva ceros iniciales y omite propiedades no proporcionadas. No recorre páginas automáticamente. Consulta [Paginación](README.md#paginación).

## Modelo de respuesta

```ts
type TicketBaiWsSiiIssuedInvoiceRecord = TicketBaiWsSiiRecord<'emitidas'>;

type TicketBaiWsListSiiIssuedInvoicesResponse =
  TicketBaiWsListSiiRecordsResponse<'emitidas'>;
```

El esquema común `SiiRegistro` de OpenAPI 1.0.12 se representa mediante:

```ts
interface TicketBaiWsSiiRecord<
  TBook extends TicketBaiWsSiiBook = TicketBaiWsSiiBook,
> {
  readonly id: number;
  readonly serie: string;
  readonly numero: string;
  readonly factura: string;
  readonly fecha_emision: string;
  readonly periodo: string;
  readonly libro: TBook;
  readonly territorio: TicketBaiWsSiiTerritory;
  readonly operacion: TicketBaiWsSiiOperation;
  readonly estado: TicketBaiWsSiiStatus;
  readonly csv: string;
  readonly errores: readonly TicketBaiWsSiiError[];
  readonly avisos: readonly TicketBaiWsSiiWarning[];
  readonly fecha_limite: string | null;
  readonly fecha_envio: string | null;
  readonly intentos: number;
  readonly nif_emisor?: string;
  readonly nombre_emisor?: string;
  readonly [key: string]: unknown;
}
```

Los dieciséis campos comunes son obligatorios. Los dos campos del proveedor son opcionales y corresponden a recibidas. `fecha_limite` y `fecha_envio` pueden ser null; el CSV es una cadena vacía cuando no está disponible. `fecha_envio` es null si todavía no se ha enviado. El periodo fiscal utiliza `yyyy-mm` y las fechas `dd/mm/yyyy` (la de envío incluye hora).

```ts
type TicketBaiWsSiiBook = 'emitidas' | 'recibidas';
type TicketBaiWsSiiTerritory = 'AEAT' | 'ARABA' | 'GIPUZKOA';
type TicketBaiWsSiiOperation = 'alta' | 'modificacion' | 'baja';

interface TicketBaiWsSiiError {
  readonly codigo: string;
  readonly descripcion: string;
}

interface TicketBaiWsSiiWarning {
  readonly codigo?: string;
  readonly descripcion?: string;
  readonly [key: string]: unknown;
}
```

Los códigos de error pueden proceder de Hacienda o TicketBaiWS. Los avisos de construcción del registro no impiden el envío y pueden contener propiedades adicionales. Consulta los [nueve estados SII](README.md#estados-de-los-registros).

Ejemplo ilustrativo:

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
      "territorio": "AEAT",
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
  console.log(record.id, record.estado);
  if (record.estado === 'CORRECTO') {
    console.log(record.csv || 'CSV no disponible');
  } else {
    // Inspect record.errores and record.avisos in the application.
  }
}
```

`OK` general no significa aceptación fiscal: examina el `estado` de cada registro. Las notificaciones definitivas se reciben mediante [`sii_envio`](../webhooks.md#notificaciones-sii).

## Tipos públicos

```ts
import type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsListSiiIssuedInvoicesResponse,
  TicketBaiWsSiiIssuedInvoiceRecord,
  TicketBaiWsSiiRecord,
  TicketBaiWsSiiListFilters,
  TicketBaiWsSiiStatus,
  TicketBaiWsSiiBook,
  TicketBaiWsSiiTerritory,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiError,
  TicketBaiWsSiiWarning,
} from '@osumi/ticketbaiws';
```

## Errores y referencia

Si SII no está activado, el API documenta `ERROR` con mensaje `SII is not enabled for this company`. El SDK lanza `TicketBaiWsApiError` y conserva la respuesta original. `PENDING` y `PARTIAL` generales no se admiten en consultas. Consulta [Primeros pasos](../getting-started.md#errores).

El contrato de referencia es [OpenAPI 1.0.12](https://api.ticketbaiws.eus/openapi.json). El SDK no valida automáticamente la estructura fiscal de cada elemento de `return`.
