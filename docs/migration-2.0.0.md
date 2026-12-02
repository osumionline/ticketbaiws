# Migración de 1.1.2 a 2.0.0

[← Volver al índice de documentación](README.md)

La versión 2.0.0 de `@osumi/ticketbaiws` incorpora el dominio
SII y adapta los modelos públicos al contrato confirmado
por Berein en OpenAPI 1.0.12.

Aunque se conserva la arquitectura del SDK, algunos cambios
en los tipos públicos son incompatibles con versiones
anteriores. Por ello se incrementa la versión mayor
siguiendo Semantic Versioning.

## Instalación

```bash
npm install @osumi/ticketbaiws@2.0.0
```

## Estado del servicio

El método `client.system.status()` devuelve `return: null`,
en lugar del array declarado en versiones anteriores.

El estado debe comprobarse mediante `result` y `msg`.

```ts
const response = await client.system.status();

console.log(response.result);
console.log(response.msg);
```

Este cambio corrige el tipo de la respuesta, sin transformar
los datos devueltos por TicketBaiWS.

## Resultado PARTIAL

`TicketBaiWsResult` admite ahora cuatro valores:

- `OK`
- `PENDING`
- `PARTIAL`
- `ERROR`

Las comprobaciones exhaustivas de este tipo deben contemplar
el nuevo valor.

`PARTIAL` se admite en las operaciones de envío y anulación
de facturas recibidas SII.

Los modelos existentes basados en
`TicketBaiWsNonErrorResponse<T>` conservan su unión
`OK | PENDING`.

Consulta [Facturas recibidas SII](sii/received-invoices.md).

## Empresas

`TicketBaiWsCompany` incluye dos propiedades booleanas
obligatorias:

```ts
readonly spfe: boolean;
readonly sii: boolean;
```

Los objetos de respuesta construidos manualmente y los
datos simulados de los tests deben incluirlas.

Ambas propiedades siguen siendo opcionales en las peticiones
de creación y modificación de empresas.

El SDK no activa automáticamente ninguna funcionalidad.

## Anulaciones de cobros LROE

`tipo_operacion` es obligatorio.

Ejemplo con factura:

```ts
await client.bizkaia.lroe.cashCollections.cancel({
  ejercicio: 2026,
  cobros: [
    {
      tipo_operacion: 'con_factura',
      fecha_cobro: '26/11/2026',
      num_factura: '123',
      fecha_factura: '20/11/2026',
    },
  ],
});
```

En las anulaciones sin factura deben informarse
`tipo_ingreso`, `fecha_operacion` y `linea`.

## Anulaciones de pagos LROE

`tipo_operacion` también es obligatorio.

Las anulaciones con factura requieren el NIF del proveedor,
el número de factura y la fecha de factura.

Las anulaciones sin factura requieren `fecha_operacion`,
`concepto` y `linea`.

```ts
await client.bizkaia.lroe.cashPayments.cancel({
  ejercicio: 2026,
  pagos: [
    {
      tipo_operacion: 'sin_factura',
      fecha_pago: '26/11/2026',
      fecha_operacion: '20/11/2026',
      concepto: '626',
      linea: 1,
    },
  ],
});
```

`nombre_social` deja de ser obligatorio en las anulaciones.
`nif` solo es obligatorio en las operaciones con factura.

Los campos `importe_cobrado` e `importe_pagado` se mantienen
como propiedades opcionales obsoletas de las peticiones de
anulación.

Consulta [Cobros](bizkaia/cash-collections.md) y
[Pagos](bizkaia/cash-payments.md).

## Webhooks

El nuevo evento `sii_envio` forma parte de
`TicketBaiWsWebhookEvent` y de la unión discriminada
`TicketBaiWsWebhookNotification`.

Las comprobaciones exhaustivas y los mapas de manejadores
de eventos deben incorporar esta nueva variante.

La verificación de firmas HMAC no cambia.

El SDK no modifica las suscripciones existentes de forma
automática.

Consulta [Webhooks](webhooks.md).

## Nuevas funcionalidades compatibles

- Cinco métodos públicos para las cuatro operaciones REST SII.
- Consultas generales y específicas de los libros SII.
- Paginación mediante `limite` y `offset`.
- Configuración SII de empresas.
- Nuevos campos `poblacion` y `provincia` al completar
  facturas simplificadas.
- Ampliación del modelo de bases imponibles al modificar
  facturas recibidas LROE.

## Aspectos que no cambian

- Configuración de TicketBaiWsClient.
- Credenciales y selección de entorno.
- Estructura general de recursos.
- Nombres de los métodos existentes.
- Política de reintentos HTTP 429.
- Jerarquía de errores.
- Verificación de firmas webhook.
- Distribución ESM y ausencia de dependencias de ejecución.

El SDK sigue delegando en TicketBaiWS las validaciones
fiscales y las reglas de negocio.

## Referencias

- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)
- [Documentación SII](sii/README.md)
- [Registro de discrepancias](discrepancias.md)
- [Semantic Versioning](https://semver.org/)
