# Empresas

[← Volver al índice de documentación](README.md)

Este documento describe el recurso de empresas de `@osumi/ticketbaiws`.

La API pública se encuentra en:

```ts
client.companies;
```

y permite crear empresas, modificar sus datos y consultar las empresas asociadas a la cuenta de TicketBaiWS.

Todas las operaciones de este recurso requieren el token de desarrollador y el NIF de la cuenta, y solo están disponibles en producción. Los ejemplos de este documento utilizan un cliente de cuenta configurado de esta forma:

```ts
import { TicketBaiWsClient } from '@osumi/ticketbaiws';

const client = new TicketBaiWsClient({
  token: developerToken,
  issuerNif: accountNif,
  environment: 'production',
});
```

Las credenciales deben proceder de la configuración segura del backend.

## Resumen de métodos

```ts
client.companies.create(...)
client.companies.update(...)
client.companies.list(...)
```

Correspondencia con TicketBaiWS:

| Método del SDK | Método HTTP | Recurso           |
| -------------- | ----------- | ----------------- |
| `create()`     | `POST`      | `empresas/`       |
| `update()`     | `PUT`       | `empresas/{NIF}/` |
| `list()`       | `GET`       | `empresas/`       |

## Crear una empresa

```ts
const response = await client.companies.create({
  nombre_social: 'Empresa de ejemplo S.L.',
  nombre_comercial: 'Comercio de ejemplo',
  nif: 'B01000012',
  direccion: 'Calle de ejemplo 1',
  poblacion: 'Bilbao',
  provincia: 'Bizkaia',
  cp: '48001',
  email: 'info@example.com',
  web: 'https://example.com',
  diputacion: 2,
  epigrafe: '301800',
});
```

El request utiliza:

```ts
interface TicketBaiWsCreateCompanyRequest {
  readonly id_licencia?: number;
  readonly nombre_social: string;
  readonly nombre_comercial?: string;
  readonly nif: string;
  readonly direccion: string;
  readonly poblacion: string;
  readonly provincia: string;
  readonly cp: string;
  readonly email?: string;
  readonly web?: string;
  readonly diputacion: TicketBaiWsCompanyTaxAuthority;
  readonly epigrafe?: string;
  readonly spfe?: boolean;
  readonly sii?: boolean;
}
```

### `id_licencia`

ID de la licencia a la que se asociará la empresa.

Es opcional en el SDK porque TicketBaiWS documenta que, si no se informa, utilizará una licencia disponible o creará una nueva según las condiciones de la cuenta.

### `diputacion`

El SDK expone:

```ts
type TicketBaiWsCompanyTaxAuthority = 1 | 2 | 3 | 4;
```

Códigos documentados por TicketBaiWS:

```text
1 → Álava
2 → Bizkaia
3 → Gipuzkoa
4 → Veri*Factu
```

Ejemplo:

```ts
diputacion: 2;
```

para una empresa que presenta en Bizkaia.

### `epigrafe`

El campo:

```ts
epigrafe?: string;
```

se mantiene opcional en el modelo.

TicketBaiWS documenta que es obligatorio en determinados casos de Bizkaia, concretamente para ciertos tipos de contribuyente.

El SDK no intenta determinar automáticamente si una empresa está obligada a informarlo.

Ejemplo:

```ts
epigrafe: '301800';
```

### `spfe`

Permite activar o desactivar la facturación electrónica
B2B mediante la Solución Pública de Facturación Electrónica
de la AEAT.

El SDK utiliza:

```ts
spfe?: boolean;
```

Puede enviarse al crear una empresa:

```ts
spfe: true;
```

o al modificarla:

```ts
await client.companies.update('B01000012', {
  spfe: false,
});
```

Desde OpenAPI 1.0.12, `spfe` se devuelve siempre como booleano en las respuestas de creación, modificación y listado de empresas.

Si se omite durante la creación, Berein aplica su
comportamiento predeterminado.

Si se omite durante la modificación, se conserva
la configuración existente.

El SDK no activa SPFE automáticamente.

### `sii`

Permite activar o desactivar el Suministro Inmediato de Información
para la empresa.

```ts
sii?: boolean;
```

Está disponible en las operaciones de creación y modificación
de empresas.

Por ejemplo:

```ts
await accountClient.companies.update('B01000012', {
  sii: true,
});
```

`accountClient` representa un cliente configurado con el token
de desarrollador, el NIF de la cuenta y el entorno de producción.

Si se omite durante la creación, se aplica el comportamiento
predeterminado de TicketBaiWS.

Si se omite durante la modificación, se conserva la configuración
existente.

**Importante:** según OpenAPI 1.0.12, para empresas de territorio
común la activación del SII implica que las facturas expedidas
desde la fecha de activación dejan de enviarse a Verifactu y
se declaran mediante SII.

Las empresas del País Vasco sujetas a normativa estatal deben
solicitar la activación a soporte de TicketBaiWS.

El SDK no determina si una empresa está obligada a utilizar SII
ni activa automáticamente esta funcionalidad.

Berein ha confirmado que `sii` y `spfe` se devuelven siempre como booleanos en POST, PUT y GET de empresas (DISC-026, resuelta en OpenAPI 1.0.12). Ambas propiedades siguen siendo opcionales en las peticiones; el SDK no añade valores por defecto ni acopla su configuración.

Para utilizar los recursos SII deben emplearse las credenciales
de empresa, no las credenciales de administración de la cuenta.

Consulta la [documentación SII](sii/README.md).

## Respuesta

Las operaciones de empresa utilizan:

```ts
TicketBaiWsCompanyResponse;
```

y devuelven un:

```ts
TicketBaiWsCompany;
```

Modelo público:

```ts
interface TicketBaiWsCompany {
  readonly id: string;
  readonly id_licencia: string;
  readonly epigrafe: string;
  readonly nombre_social: string;
  readonly nombre_comercial: string;
  readonly nif: string;
  readonly direccion: string;
  readonly poblacion: string;
  readonly provincia: string;
  readonly cp: string;
  readonly email: string;
  readonly web: string;
  readonly diputacion?: TicketBaiWsCompanyTaxAuthority;
  readonly token: string;
  readonly token_test: string;
  readonly autorenovacion?: boolean;
  readonly spfe: boolean;
  readonly sii: boolean;
}
```

Ejemplo:

```ts
const response = await client.companies.create({
  nombre_social: 'Empresa de ejemplo S.L.',
  nif: 'B01000012',
  direccion: 'Calle 1',
  poblacion: 'Bilbao',
  provincia: 'Bizkaia',
  cp: '48001',
  diputacion: 2,
});

console.log(response.return.id);
// Store the company tokens securely without logging them.
```

### Tokens

La respuesta puede incluir:

```ts
token;
token_test;
```

Estos valores son credenciales de empresa y deben tratarse como información sensible por la aplicación consumidora. `token` corresponde a producción y `token_test` a pruebas; no sustituyen al token de desarrollador de la cuenta.

No deben registrarse en logs ni incluirse en repositorios.

## Modificar una empresa

La modificación utiliza el NIF en la URL:

```ts
await client.companies.update('B01000012', {
  nombre_comercial: 'Nuevo nombre comercial',
  email: 'nuevo@example.com',
  autorenovacion: true,
});
```

Firma conceptual:

```ts
update(
    nif: string,
    company: TicketBaiWsUpdateCompanyRequest
)
```

Modelo:

```ts
interface TicketBaiWsUpdateCompanyRequest {
  readonly nombre_social?: string;
  readonly nombre_comercial?: string;
  readonly direccion?: string;
  readonly poblacion?: string;
  readonly provincia?: string;
  readonly cp?: string;
  readonly email?: string;
  readonly web?: string;
  readonly epigrafe?: string;
  readonly autorenovacion?: boolean;
  readonly spfe?: boolean;
  readonly sii?: boolean;
}
```

Todos los campos son opcionales porque TicketBaiWS indica que solo deben enviarse los datos que se quieran modificar.

El NIF no forma parte del body: se proporciona como primer argumento y se utiliza para construir:

```text
PUT /empresas/{NIF}/
```

El SDK codifica correctamente el valor al construir la URL.

### `autorenovacion`

El SDK lo modela como:

```ts
autorenovacion?: boolean;
```

Ejemplo:

```ts
await client.companies.update('B01000012', {
  autorenovacion: true,
});
```

OpenAPI 1.0.12 confirma `autorenovacion` como booleano. El API también admite `"true"`/`"false"` y 1/0, pero el SDK conserva `boolean` como único tipo de escritura. No se requiere ningún cambio en las peticiones existentes.

## Listar empresas

```ts
const response = await client.companies.list();
```

Sin filtros devuelve las empresas disponibles para la cuenta.

También se pueden aplicar:

```ts
interface TicketBaiWsListCompaniesRequest {
  readonly id_licencia?: string;
  readonly nif?: string;
}
```

### Por licencia

```ts
const response = await client.companies.list({
  id_licencia: '999',
});
```

### Por NIF

```ts
const response = await client.companies.list({
  nif: 'B01000012',
});
```

### Combinando filtros

```ts
const response = await client.companies.list({
  id_licencia: '999',
  nif: 'B01000012',
});
```

El SDK envía estos filtros mediante query string:

```text
GET /empresas/?id_licencia=999&nif=B01000012
```

No envía un body JSON en la petición GET.

La respuesta es:

```ts
TicketBaiWsListCompaniesResponse;
```

con:

```ts
readonly TicketBaiWsCompany[]
```

dentro de `return`.

## Entorno

El recurso solo está disponible en producción:

```text
https://api.ticketbaiws.eus/empresas/
```

Utiliza `environment: 'production'` con las credenciales de cuenta indicadas al comienzo de este documento. Si el cliente está configurado en `test`, el SDK lanza `TicketBaiWsConfigurationError` antes de llamar a `fetch`. Nunca cambia automáticamente de entorno.

Si la aplicación también realiza operaciones de facturación, utiliza otra instancia de `TicketBaiWsClient` con el token y NIF de la empresa. Consulta [Credenciales y entornos](getting-started.md#credenciales).

El SDK no puede comprobar localmente si el token es de desarrollador ni sus permisos; esa comprobación corresponde al servicio.

## Tipos públicos

```ts
import type {
  TicketBaiWsCompany,
  TicketBaiWsCompanyResponse,
  TicketBaiWsCompanyTaxAuthority,
  TicketBaiWsCreateCompanyRequest,
  TicketBaiWsListCompaniesRequest,
  TicketBaiWsListCompaniesResponse,
  TicketBaiWsUpdateCompanyRequest,
} from '@osumi/ticketbaiws';
```

## Errores

Las operaciones pueden lanzar los errores comunes del SDK:

```text
TicketBaiWsConfigurationError
TicketBaiWsApiError
TicketBaiWsHttpError
TicketBaiWsNetworkError
TicketBaiWsResponseError
```

Consulta [Primeros pasos](getting-started.md) para más detalles.

## Notas sobre la documentación oficial

Hay varias diferencias relevantes entre tablas y ejemplos:

- `id_licencia` se documenta como `integer`, pero algunos ejemplos JSON lo muestran como string.
- `autorenovacion` es booleano conforme a OpenAPI 1.0.12 (DISC-021 resuelta).
- `sii` y `spfe` son obligatorios en las respuestas y opcionales en las peticiones (DISC-026 resuelta).
- la disponibilidad exclusiva en producción y el uso de credenciales de cuenta han sido aclarados por Berein y se reflejan en el SDK desde la versión 1.1.1.
- algunos ejemplos GET envían un body JSON, mientras el SDK utiliza query string.

El SDK intenta seguir el contrato más coherente y predecible sin transformar innecesariamente la respuesta del servicio.

## Documentación oficial

Nueva empresa:

https://ticketbaiws.eus/es/empresas-post/

Editar empresa:

https://ticketbaiws.eus/es/documentacion-api/empresas-put/

Consulta de empresas:

https://ticketbaiws.eus/es/empresas-get/

---

[← Volver al índice de documentación](README.md)
