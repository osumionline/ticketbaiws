# Discrepancias de la documentación de TicketBaiWS

Registro histórico de inconsistencias, ambigüedades y dudas
detectadas durante el desarrollo de `@osumi/ticketbaiws`.

El informe original se elaboró tomando como referencia
OpenAPI 1.0.8 y fue enviado a Berein.

Berein revisó las 12 incidencias contra el código del API,
confirmó sus resoluciones y publicó OpenAPI 1.0.9.

Las descripciones de cada incidencia conservan el problema
original. Su resolución definitiva queda recogida en
el apartado 6 para las doce incidencias originales y en los apartados 7 a 9 para las revisiones posteriores.

## Seguimiento

- SDK publicado: 2.0.0
- Fecha de publicación: 02/12/2026
- Inicio del registro: 27/11/2026
- Referencia original: OpenAPI 3.1.0, versión 1.0.8
- Referencia corregida: OpenAPI 3.1.0, versión 1.0.9
- Referencia actual: OpenAPI 3.1.0, versión 1.0.12
- Estado de las 12 discrepancias originales: respondidas y resueltas
- Respuesta de Berein: correcciones confirmadas y publicadas
- Adaptación del SDK 1.1.0: completada
- Revisiones posteriores a la publicación: consultar los apartados 7, 8 y 9
- Segunda revisión de discrepancias: comunicada a Berein el 01/12/2026 (DISC-016 a DISC-028).
- Segunda respuesta de Berein: recibida el 01/12/2026.
- OpenAPI 1.0.12: publicado con las correcciones y aclaraciones de DISC-016 a DISC-028.
- Adaptación del SDK a OpenAPI 1.0.12: completada, validada y publicada.
- Publicación en npm: completada el 02/12/2026.
- Release de GitHub v2.0.0: publicada el 02/12/2026.
- Guía de migración de 1.1.2 a 2.0.0: publicada.
- Estado del registro: DISC-001 a DISC-028 resueltas o aclaradas por Berein; ninguna pendiente de respuesta.
- La versión inicialmente planificada como 1.2.0 se
  ha publicado como 2.0.0 debido a las incompatibilidades
  introducidas en determinados tipos públicos de TypeScript.
- Esta decisión sigue los criterios de Semantic Versioning
  y no implica una reescritura de la arquitectura del SDK.
- Publicación de la versión 2.0.0 comunicada a Berein el 02/12/2026.

### Fuentes principales

- [Documentación oficial](https://ticketbaiws.eus/es/documentacion-api/)
- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)

### Estados posibles

- **Pendiente:** discrepancia identificada, pendiente de comunicar.
- **Por verificar:** requiere una comprobación adicional.
- **Comunicada:** enviada a Berein, pendiente de respuesta.
- **Respondida:** Berein ha contestado, pendiente de aplicar o revisar.
- **Resuelta:** documentación o comportamiento corregidos.
- **Descartada:** se ha confirmado que no existe inconsistencia.

Conservar los identificadores `DISC-XXX`, aunque se resuelva una incidencia.

---

## 1. BATUZ / LROE — Facturas recibidas

### DISC-001 — Tipos de campos con valores alfabéticos

**Estado:** Resuelta

**Endpoints:** POST/PUT `/lroe-recibidas/`

Los campos `bien_afecto_irpf_iva` y `modo_recargo_simplificado`
aparecen definidos como `integer` en la documentación/especificación,
pero sus valores posibles son alfabéticos:

- `bien_afecto_irpf_iva`: `I`, `R`, `N`.
- `modo_recargo_simplificado`: `E`, `N`, `S`.

**Consulta a Berein:** confirmar que ambos campos deben declararse
como `string`, preferiblemente con sus enumeraciones.

**SDK:** actualmente utiliza las uniones de cadenas documentadas.

**Fuente:**
https://ticketbaiws.eus/es/lroe-recibidas-post/

### DISC-002 — Tipo de `referencia_bien`

**Estado:** Resuelta

**Endpoint:** POST `/lroe-recibidas/`

`referencia_bien` aparece descrito como `integer`, pero el ejemplo
de la documentación utiliza `ABC`, que es una cadena.

**Consulta a Berein:** confirmar si el campo admite referencias
alfanuméricas y debe declararse `string`.

**SDK:** utiliza `string`, siguiendo el ejemplo documental.

**Fuente:**
https://ticketbaiws.eus/es/lroe-recibidas-post/

### DISC-003 — Tipo de `epigrafe` en las bases

**Estado:** Resuelta

**Endpoints:** POST/PUT `/lroe-recibidas/`

El campo `epigrafe` se documenta como `integer`, mientras que
los ejemplos JSON muestran valores como `"197210"`.

**Consulta a Berein:** confirmar si se aceptan tanto números como
cadenas o si el tipo correcto es únicamente `string`.

**SDK:** utiliza `string`.

**Fuente:**
https://ticketbaiws.eus/es/lroe-recibidas-post/

### DISC-004 — Alias `importe` frente a `base_imponible`

**Estado:** Resuelta

**Endpoints:** POST/PUT `/lroe-recibidas/`

En la revisión del OpenAPI se identificó `importe` como alternativa
a `base_imponible` dentro de las bases. Sin embargo,
`base_imponible` sigue figurando como obligatorio.

**Consulta a Berein:** confirmar si es posible enviar solamente
`importe`, sin `base_imponible`, y cómo debería expresarse esa
alternativa en el esquema OpenAPI.

**SDK:** por ahora exige `base_imponible`. No se ha incorporado
el alias hasta aclarar el contrato.

**Fuente:** OpenAPI oficial, esquemas de facturas recibidas.

### DISC-005 — `fecha_rectificada` en modificación

**Estado:** Resuelta

**Endpoint:** PUT `/lroe-recibidas/`

En la revisión del OpenAPI, `fecha_rectificada` aparece como
obligatoria sin condición, aunque su descripción la relaciona
con las facturas rectificativas.

**Consulta a Berein:** confirmar si únicamente es obligatoria
cuando `rectificativa = true` y ajustar el esquema en ese caso.

**SDK:** mantiene el campo opcional.

**Fuente:**
https://ticketbaiws.eus/es/lroe-recibidas-put/

---

## 2. BATUZ / LROE — Criterio de caja

### DISC-006 — Campos obligatorios incompatibles entre modalidades

**Estado:** Resuelta

**Endpoints:**

- POST/PUT `/lroe-critcaja-cobros/`
- POST/PUT `/lroe-critcaja-pagos/`

En las listas `required` del OpenAPI aparecen simultáneamente
campos de operaciones `con_factura` y `sin_factura`, pese a que
las dos modalidades tienen requisitos diferentes.

Por ejemplo, se combinan identificadores de factura con campos
específicos como `tipo_ingreso`, `concepto` o `linea`.

**Consulta a Berein:** confirmar los campos obligatorios de cada
modalidad y considerar esquemas discriminados mediante `oneOf`
y `tipo_operacion`.

**SDK:** utiliza uniones discriminadas para representar
las dos modalidades.

**Fuente:** OpenAPI oficial, esquemas de cobros y pagos.

### DISC-007 — Obligatoriedad de `fecha_operacion`

**Estado:** Resuelta

**Endpoints:**

- POST/PUT `/lroe-critcaja-cobros/`
- POST/PUT `/lroe-critcaja-pagos/`

La documentación identifica `fecha_operacion` como obligatoria
cuando `tipo_operacion = sin_factura`, pero las declaraciones
`required` no reflejan correctamente esa condición.

**Consulta a Berein:** confirmar la obligatoriedad condicional
e incorporarla al esquema de cada modalidad.

**SDK:** exige `fecha_operacion` en los tipos sin factura y la
mantiene opcional cuando existe una factura asociada.

**Fuente:** OpenAPI oficial, esquemas de cobros y pagos.

---

## 3. Webhooks

### DISC-008 — Eliminación de webhooks ausente del índice HTML

**Estado:** Resuelta

**Endpoint:** DELETE `/webhooks/{codigo_webhook}/`

La revisión anterior del OpenAPI 1.0.8 identificó la operación
DELETE para eliminar un webhook, pero el índice HTML de métodos
y el listado de herramientas MCP no la incluyen.

**Consulta a Berein:** confirmar la disponibilidad de DELETE
en pruebas y producción, y añadirlo a los índices documentales
y a los ejemplos públicos.

**SDK:** se incorporará `client.webhooks.delete()` en 1.1.0.

**Fuentes:**

- https://api.ticketbaiws.eus/openapi.json
- https://ticketbaiws.eus/es/documentacion-api/
- https://ticketbaiws.eus/es/desarrolladores/mcp/

### DISC-009 — Diferencias entre los ejemplos de notificaciones

**Estado:** Resuelta

**Eventos afectados:** principalmente `cambio_estado`

Algunos ejemplos del cuerpo JSON de `cambio_estado` incluyen
únicamente datos de la factura, mientras que los modelos más
recientes contemplan propiedades adicionales como
`codigo_webhook` o `evento`.

Además, los esquemas de las notificaciones entrantes del
OpenAPI no especifican propiedades obligatorias mediante
`required`.

**Consulta a Berein:** confirmar qué campos están garantizados
en todos los envíos de cada evento y cuáles son opcionales.
Aclarar si `X-TbaiWs-Topic` debe considerarse el identificador
canónico del evento.

**SDK:** los campos de los payloads se mantienen opcionales
y se tipan los cuatro eventos mediante el topic.

**Fuentes:**

- https://ticketbaiws.eus/es/webhooks-get/
- https://ticketbaiws.eus/es/webhooks-put/
- https://api.ticketbaiws.eus/openapi.json

### DISC-010 — Ejemplo Java de modificación de webhook

**Estado:** Resuelta

**Endpoint:** PUT `/webhooks/{codigo_webhook}/`

La operación se identifica como PUT, pero el ejemplo Java
publicado construye la petición mediante `.post(body)`.

**Consulta a Berein:** sustituirlo por el método PUT
correspondiente en el ejemplo Java.

**Fuente:**
https://ticketbaiws.eus/es/webhooks-put/

---

## 4. Clientes y productos de facturación

### DISC-011 — Alias de campos en el alta de clientes

**Estado:** Resuelta

**Endpoint:** POST `/clientes/`

El OpenAPI declara `nombre` como obligatorio mediante
`required: ["nombre"]`, pero la descripción del campo indica
que `nombre_social` es un alias.

De igual manera, el campo `pais` documenta `pais_cliente`
como alias, aunque no lo incluye como propiedad independiente
en el esquema del request.

**Consulta a Berein:** confirmar si el API admite un alta
con `nombre_social` sin enviar `nombre`, y si se acepta
`pais_cliente` en lugar de `pais`.

En caso afirmativo, reflejar las alternativas de forma
explícita en el OpenAPI.

**SDK:** requiere `nombre` en el alta y utiliza `pais`
en el DTO de escritura, siguiendo el esquema publicado.
Los campos devueltos por el API se conservan íntegramente.

**Fuente:**
https://api.ticketbaiws.eus/openapi.json

**Operación:** `POST /clientes/`

### DISC-012 — Endpoints de clientes y productos ausentes del índice HTML

**Estado:** Resuelta

**Endpoints:**

- GET/POST `/clientes/`
- GET/PUT `/clientes/{id}/`
- GET `/productos/`
- GET `/productos/{codigo}/`

El OpenAPI oficial 1.0.8 incluye las seis operaciones de
clientes y productos de la herramienta de facturación.

Sin embargo, el listado general de métodos de la página HTML
de documentación no muestra estas operaciones.

**Consulta a Berein:** incorporar los seis endpoints al índice
de métodos del API y, si existen, enlazar sus páginas de
documentación individual.

**SDK:** implementa las seis operaciones documentadas en
el OpenAPI mediante `client.billing.customers` y
`client.billing.products`.

**Fuentes:**

- https://api.ticketbaiws.eus/openapi.json
- https://ticketbaiws.eus/es/documentacion-api/

---

## 5. Cuestiones históricas

Antes de la versión 1.0.1 del SDK ya se comunicó a Berein un
informe con otras inconsistencias de documentación.

Entre ellas estaban las diferencias de ejemplos GET con body
frente a query string, descripciones copiadas de cobros a pagos
y diferencias entre tipos numéricos y cadenas en determinados
modelos LROE.

No deben duplicarse en el próximo informe salvo que se compruebe
que siguen pendientes y que conviene insistir en ellas.

---

## 6. Resolución de las discrepancias

Berein revisó las 12 discrepancias contra la implementación
del API y confirmó que, salvo los errores funcionales
indicados a continuación, el comportamiento del servicio
era correcto.

La mayoría de los problemas correspondían a la documentación
y al esquema OpenAPI.

Las correcciones se publicaron en OpenAPI 1.0.9.

### BATUZ / LROE — Facturas recibidas

**DISC-001 — Resuelta**

`bien_afecto_irpf_iva` y `modo_recargo_simplificado`
son campos de tipo `string`.

Los tipos utilizados por el SDK eran correctos.

**DISC-002 — Resuelta**

`referencia_bien` es `string` y admite referencias
alfanuméricas.

No fue necesario modificar el SDK.

**DISC-003 — Resuelta**

`epigrafe` es `string`.

El SDK ya utilizaba este tipo.

**DISC-004 — Resuelta**

`importe` es un alias válido de `base_imponible`.

Puede utilizarse uno de los dos campos o ambos,
tanto en POST como en PUT.

El OpenAPI incorpora esta alternativa mediante `anyOf`.

Berein corrigió además un fallo funcional: en el
modelo 240, el alias `importe` no se aplicaba y
provocaba que la base imponible se calculase como cero.

El SDK 1.1.0 admite ambos nombres mediante una
unión de tipos.

**DISC-005 — Resuelta**

`fecha_rectificada` es obligatoria únicamente cuando
`rectificativa` es `true`, tanto en POST como en PUT.

El OpenAPI incorpora la condición correspondiente.

El SDK 1.1.0 refleja esta obligación mediante
uniones discriminadas.

### BATUZ / LROE — Criterio de caja

**DISC-006 — Resuelta**

Los campos obligatorios de cobros y pagos dependen
de `tipo_operacion`.

Las modalidades `con_factura` y `sin_factura`
tienen requisitos diferentes.

Las uniones discriminadas del SDK ya eran correctas.

**DISC-007 — Resuelta**

Para operaciones `sin_factura` son obligatorios
`fecha_operacion` y `linea`, además de:

- `tipo_ingreso` en cobros.
- `concepto` en pagos.

El SDK ya representaba estas condiciones.

### Webhooks

**DISC-008 — Resuelta**

DELETE `/webhooks/{codigo_webhook}/` está disponible
tanto en pruebas como en producción.

Berein publicó su página de documentación y añadió
la operación al índice general.

El servidor MCP no ofrece herramientas de webhooks;
su ausencia en ese listado no era una omisión de
una herramienta concreta.

El SDK 1.1.0 implementa `client.webhooks.delete()`.

**DISC-009 — Resuelta**

Todos los eventos webhook incluyen ahora:

- `codigo_webhook`
- `nif`
- `evento`

Desde la corrección, `cambio_estado` también incluye
`evento` en su JSON.

OpenAPI 1.0.9 declara las propiedades obligatorias
de los cuatro tipos de notificaciones.

La cabecera `X-TbaiWs-Topic` sigue siendo
el identificador canónico del evento.

El SDK 1.1.0 actualiza los modelos de notificación,
sus campos obligatorios y las pruebas de tipos.

**DISC-010 — Resuelta**

Berein corrigió el ejemplo Java de modificación
de webhooks, sustituyendo `.post(body)` por `.put(body)`.

No requirió cambios en el SDK.

### Clientes y productos

**DISC-011 — Resuelta**

POST `/clientes/` admite `nombre_social` como
alternativa a `nombre`.

También admite `pais_cliente` como alias de `pais`.

El OpenAPI incorpora las alternativas y la condición
de obligatoriedad del nombre.

El SDK 1.1.0 admite los alias en creación y modificación.

**DISC-012 — Resuelta**

Berein publicó las páginas de clientes y productos
y las incorporó al índice general.

Documentación:

- [Consultar clientes](https://ticketbaiws.eus/es/clientes-get/)
- [Crear clientes](https://ticketbaiws.eus/es/clientes-post/)
- [Modificar clientes](https://ticketbaiws.eus/es/clientes-put/)
- [Consultar productos](https://ticketbaiws.eus/es/productos-get/)

El SDK 1.1.0 incluye los recursos
`client.billing.customers` y `client.billing.products`.

### Corrección adicional detectada por Berein

Durante la revisión, Berein encontró y corrigió
otro fallo funcional del API:

En GET `/lroe-recibidas/`, el filtro `epigrafe`
se enviaba vacío a BATUZ.

El SDK ya enviaba correctamente ese parámetro
en la query string.

No fue necesario modificar el recurso del SDK.

### Verificación y cierre

Después de recibir la respuesta de Berein se
revisaron y actualizaron los modelos afectados:

- Notificaciones webhook.
- Clientes de la herramienta de facturación.
- Bases imponibles de facturas recibidas LROE.
- Obligatoriedad condicional de fechas rectificadas.

Se actualizaron también sus tests y la documentación.

La versión 1.1.0 superó las comprobaciones de lint,
compilación, tests con cobertura y empaquetado del SDK.

No quedan cambios de código pendientes derivados
de las 12 discrepancias comunicadas.

### Publicación

La versión 1.1.0 se publicó el 29/11/2026 en npm y GitHub. Se conserva este documento como historial técnico de las aclaraciones realizadas por Berein.

## 7. Revisión del SDK posterior a la publicación de la versión 1.1.0

Tras la publicación, Berein señaló tres mejoras del SDK. Son observaciones sobre la librería, no nuevas discrepancias numeradas de la documentación de TicketBaiWS.

| Observación                        | Adaptación prevista para 1.1.1                                                                |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| Verificación de firmas de webhooks | Utilidad pública `verifyWebhookSignature()`, HMAC-SHA256 mediante WebCrypto.                  |
| HTTP 429                           | Política de reintentos configurable y desactivada por defecto; conservación de `Retry-After`. |
| Empresas y licencias               | Documentación de credenciales de cuenta y protección del entorno de producción.               |

Las tres mejoras se implementaron y superaron las comprobaciones de desarrollo y empaquetado. La versión 1.1.1 se publicó en npm y fue revisada posteriormente por Berein. El resultado de esa revisión se recoge en el apartado 8.

### DISC-013 — Entorno de FacturaE

**Estado:** Resuelta.

Berein ha confirmado expresamente que FacturaE solo está disponible en producción. OpenAPI 1.0.10 mantiene correctamente esta restricción tanto en la descripción de la operación como en su declaración de servidores.

En la revisión de 1.1.1 se detectaron ejemplos antiguos con `api-test` para FacturaE. La [página actual de FacturaE](https://ticketbaiws.eus/es/facturae-get/) muestra peticiones contra producción, aunque su encabezado conserva la URL genérica por entorno. La [guía oficial del SDK PHP](https://ticketbaiws.eus/es/desarrolladores/api-ticketbai-php/) indica que FacturaE solo está disponible en producción.

**Decisión del SDK:** `invoices.getFacturaE()` exige producción; no cambia de entorno automáticamente. No se ha realizado una llamada real al servicio para comprobar la disponibilidad en test.

### Revisión adicional de restricciones de entorno

Durante el cierre de la versión 1.1.1 se contrastaron
las restricciones de entorno con la especificación
OpenAPI 1.0.9 y la documentación oficial de TicketBaiWS.

#### Consulta de epígrafes IAE

**Estado:** Revisada posteriormente (consultar DISC-015).

La operación `GET /epigrafes/` declara exclusivamente
el servidor de producción en OpenAPI.

El SDK 1.1.1 incorpora la protección correspondiente
en `client.bizkaia.epigraphs.list()`.

Se han actualizado los tests y la documentación.

#### DISC-014 — Entorno de subida del documento de representación

**Estado:** Resuelta en OpenAPI 1.0.11.

Una versión anterior de la documentación del servidor
MCP identificaba `POST /doc-representante/` como una
operación exclusiva de producción.

La documentación MCP más reciente ya no indica esa
restricción y OpenAPI 1.0.9 no declara servidores
específicos para esta operación.

Los ejemplos de la documentación REST utilizan
producción, aunque la URL documentada sigue el patrón
genérico por entorno.

**Decisión del SDK:** mantener el entorno configurado
en el cliente, sin añadir una protección local hasta
que exista una restricción explícita en el contrato
de referencia.

No se han realizado peticiones reales de subida de
documentos para comprobar esta cuestión.

##### Resolución de Berein — 01/12/2026

Berein confirma que POST, GET y DELETE
`/doc-representante/` están disponibles tanto
en pruebas como en producción.

El documento de representación pertenece a la
empresa y no al entorno.

El documento cargado utilizando el token de
pruebas es el mismo que se utiliza en producción.

Esta aclaración se ha incorporado a las
descripciones de las tres operaciones en
OpenAPI 1.0.11.

Se ha comprobado la corrección mediante la
comparación de las especificaciones 1.0.10
y 1.0.11.

La implementación existente del SDK es correcta:
mantiene el entorno configurado y no restringe
estas operaciones a producción.

En el SDK 1.2.0 se actualizarán los JSDoc,
la documentación y los tests para reflejar
esta confirmación.

Se advertirá expresamente de que modificar o
revocar el documento desde el entorno de pruebas
puede afectar a su utilización en producción.

Fuentes:

- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)
- [Servidor MCP](https://ticketbaiws.eus/es/desarrolladores/mcp/)
- [Listado de epígrafes](https://ticketbaiws.eus/es/epigrafes-get/)
- [Subir documento de representación](https://ticketbaiws.eus/es/doc-representante-post/)

## 8. Revisión de Berein posterior a la publicación de 1.1.1

Berein revisó el paquete 1.1.1 publicado en npm,
comparándolo con la versión 1.1.0 y contrastando
su comportamiento con la implementación del API.

### Funcionalidades verificadas por Berein

- Verificación HMAC-SHA256 de notificaciones webhook.
- Compatibilidad con firmas generadas mediante PHP.
- Rechazo de cuerpos modificados.
- Reintentos automáticos frente a HTTP 429.
- Interpretación de Retry-After.
- Backoff creciente entre intentos.
- Protección local de operaciones exclusivas de producción.

### DISC-015 — Entornos de validaciones y epígrafes

**Estado:** Resuelta. SDK corregido en 1.1.2 y OpenAPI corregido en 1.0.11.

**Operaciones afectadas:**

- POST `/validar-nif/`
- POST `/validar-nif-vies/`
- GET `/epigrafes/`

OpenAPI 1.0.9 identificaba incorrectamente estas
operaciones como exclusivas de producción.

El SDK 1.1.1 incorporó protecciones locales siguiendo
esa especificación.

Berein confirmó que las tres operaciones funcionan
tanto en pruebas como en producción y que dispone
de aproximadamente 62.000 llamadas correctas desde
el entorno de pruebas.

#### Situación en OpenAPI 1.0.10

La descripción general `info.description` indica
correctamente que las validaciones de NIF y la consulta
de epígrafes funcionan en ambos entornos.

Sin embargo, las siguientes propiedades mantienen
la declaración de un único servidor de producción:

- `paths["/validar-nif/"].post.servers`
- `paths["/validar-nif-vies/"].post.servers`
- `paths["/epigrafes/"].get.servers`

Esto contradice la descripción general y la confirmación
directa de Berein.

#### Corrección propuesta a Berein

Eliminar las declaraciones específicas de servidores
de estas tres operaciones para que hereden los servidores
de pruebas y producción definidos en la raíz del OpenAPI.

#### Adaptación del SDK

La versión 1.1.2 elimina las protecciones locales de:

- `validation.aeat()`
- `validation.vies()`
- `bizkaia.epigraphs.list()`

Los tests comprueban expresamente el funcionamiento
de las tres operaciones en ambos entornos.

Se mantienen las protecciones de empresas, licencias
y FacturaE.

#### Resolución de Berein — 01/12/2026

Berein confirma la corrección de las declaraciones
de servidores en OpenAPI 1.0.11.

Se ha verificado mediante la comparación directa
de las especificaciones que se han eliminado
las siguientes propiedades:

- `paths["/validar-nif/"].post.servers`
- `paths["/validar-nif-vies/"].post.servers`
- `paths["/epigrafes/"].get.servers`

Las tres operaciones heredan ahora los servidores
de pruebas y producción definidos en la raíz.

Se mantienen las restricciones exclusivas de
producción de FacturaE, empresas y licencias.

No se requieren modificaciones funcionales
adicionales en el SDK, puesto que la corrección
ya fue publicada en la versión 1.1.2.

### Ampliación de la política de reintentos

Berein ha confirmado que las peticiones que reciben
HTTP 429 son rechazadas antes de ser procesadas.

También ha confirmado la idempotencia del alta de
facturas mediante POST `/tbai/`.

La versión 1.1.2 amplía los métodos elegibles por
defecto a GET, POST, PUT y DELETE cuando el consumidor
activa los reintentos.

La funcionalidad sigue desactivada por defecto y
permite restringir expresamente los métodos elegibles.

No se amplía la política a otros códigos HTTP
ni a errores de red.

### OpenAPI 1.0.10 — SII

La nueva especificación incorpora el dominio SII
(Suministro Inmediato de Información), que contiene
cuatro operaciones:

- GET `/sii-envios/`
- POST `/sii-recibidas/`
- GET `/sii-recibidas/`
- DELETE `/sii-recibidas/`

La auditoría y adaptación de estas funcionalidades
se realizarán en la versión 1.2.0 del SDK.

No forman parte del alcance de la versión correctiva
1.1.2.

### Referencias adicionales

- [OpenAPI oficial](https://api.ticketbaiws.eus/openapi.json)
- [Organización GitHub de TicketBaiWS](https://github.com/ticketbaiws)
- [SDK oficial PHP](https://github.com/ticketbaiws/ticketbaiws-php)

## 9. Auditoría de OpenAPI 1.0.10 para el SDK 1.2.0

### Referencia y alcance

Se toma como referencia OpenAPI 3.1.0, versión 1.0.10,
y el código fuente del SDK publicado con la tag v1.1.2.

La especificación contiene 30 rutas, 56 operaciones
HTTP y cinco eventos webhook.

El SDK 1.1.2 implementa 52 operaciones HTTP y cuatro
eventos webhook.

Las operaciones REST pendientes corresponden al SII.

En el momento de realizar esta auditoría, las
incidencias DISC-014 y DISC-015 estaban pendientes
de respuesta de Berein.

Ambas fueron resueltas posteriormente mediante
OpenAPI 1.0.11, el 01/12/2026.

La comparación completa entre OpenAPI 1.0.10
y 1.0.11 confirma que no existen cambios en
los esquemas, parámetros, respuestas ni eventos
del dominio SII.

Por tanto, las conclusiones de esta auditoría
y las incidencias DISC-016 a DISC-027 continúan
siendo aplicables a OpenAPI 1.0.11 en el momento de la auditoría. La respuesta posterior de Berein y OpenAPI 1.0.12 resuelven o aclaran estas incidencias; se conserva a continuación el problema original y la resolución de cada punto.

### DISC-016 — Definición del webhook sii_envio

**Estado:** Resuelta en OpenAPI 1.0.12.

Ubicación:

`webhooks["sii_envio"].post.requestBody.content["application/json"]`

El esquema declara como obligatorias las propiedades
`nif_cliente`, `tipo` y `localizador`, aunque estas
no existen en su sección `properties`.

Las propiedades específicas del evento SII son
`libro`, `operacion` y `csv`.

El ejemplo corresponde a una notificación SPFE,
incluyendo `evento: "spfe_envio"`.

La descripción de `errores` también hace referencia
a `result`, aunque el estado de la notificación
se representa mediante `estado`.

Se solicita un ejemplo real de la notificación SII
y la confirmación de sus propiedades obligatorias,
estados y posibles valores nulos.

Las descripciones y ejemplos de la propiedad eventos
en POST y PUT de webhooks tampoco incluyen el nuevo
evento sii_envio, aunque sí aparece en la enumeración
de valores admitidos.

#### Adaptación provisional del SDK 1.2.0 (histórica, sustituida por el bloque 9.2D)

El SDK incorpora el evento `sii_envio` en las
suscripciones y en la unión discriminada de
notificaciones webhook.

El modelo utiliza los campos declarados en la
sección properties del esquema de OpenAPI.

No incorpora `nif_cliente`, `tipo` ni `localizador`,
puesto que no aparecen definidos como propiedades
del evento SII.

Los campos `errores`, `libro`, `operacion` y `csv`
se mantienen provisionalmente como opcionales.

Aunque errores aparece en la lista de propiedades
obligatorias, su descripción indica que se incluye
solamente en caso de error.

El campo csv admite provisionalmente null.

Los estados de la notificación son OK,
ACEPTADO_CON_ERRORES y ERROR, y se representan
mediante un tipo independiente de los estados
de los registros REST del SII.

El libro se limita a emitidas, conforme a la
descripción actual del evento.

Los tests utilizan ejemplos ilustrativos basados
en las propiedades declaradas, no el ejemplo
incorrecto de SPFE incluido en OpenAPI.

Estas decisiones se revisarán cuando Berein
confirme el contrato definitivo de la notificación.

#### Resolución de Berein — OpenAPI 1.0.12

Berein confirma el contrato definitivo de `sii_envio` para ambos libros y los territorios AEAT, ARABA y GIPUZKOA. Los trece campos son obligatorios: `codigo_webhook`, `nif`, `evento`, `serie`, `numero`, `fecha_emision`, `libro`, `territorio`, `nif_emisor`, `operacion`, `estado`, `csv` y `errores`. El NIF del proveedor es vacío en emitidas, el CSV nunca es null y los errores utilizan `SiiError` con `codigo` y `descripcion` obligatorios. Solo se notifican resultados definitivos; `solo_errores` incluye ERROR y ACEPTADO_CON_ERRORES. OpenAPI también corrige las descripciones y ejemplos de suscripción POST y PUT. El bloque 9.2D sustituye el modelo provisional, reutiliza el tipo común de error y adapta las pruebas. No cambia la verificación HMAC.

### DISC-017 — Ejemplo de consulta de recibidas SII

**Estado:** Resuelta; enlace a la página común aclarado por Berein.

Operación: GET `/sii-recibidas/`.

El ejemplo de respuesta es idéntico al de
GET `/sii-envios/` e indica `libro: "emitidas"`.

Se solicita un ejemplo representativo del libro de
facturas recibidas y la confirmación de su estructura.

Además, externalDocs.url apunta a la documentación
de POST /sii-recibidas/ en lugar de la correspondiente
a GET.

#### Resolución de Berein — OpenAPI 1.0.12

OpenAPI 1.0.12 incorpora ejemplos de recibidas y el esquema compartido `SiiRegistro`, incluidos `nif_emisor` y `nombre_emisor` opcionales para recibidas. El enlace a POST es deliberado: existe una única página de documentación para POST, GET y DELETE. Los bloques 9.2B y 9.2C adaptan el registro, el tipo especializado de recibidas y sus tests.

### DISC-018 — Ejemplo de baja de recibidas SII

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: DELETE `/sii-recibidas/`.

El ejemplo de respuesta contiene `operacion: "alta"`
y es idéntico al ejemplo de POST.

Se solicita confirmar la respuesta correspondiente
a una baja de una factura ya enviada y al descarte
de una factura pendiente de envío.

También interesa conocer las posibles respuestas
en modo síncrono y asíncrono.

#### Resolución de Berein — OpenAPI 1.0.12

El ejemplo DELETE queda corregido. Una factura ya enviada origina `operacion: "baja"`; una aún no enviada se descarta (`operacion: "descartada"`), sin envío a Hacienda. En el descarte el id puede ser null si no había registro en cola. Con `sincrono`, el resultado incluye `estado` y `csv`. El estado de registro `DESCARTADO` es distinto de la operación de mutación `descartada`. Los bloques 9.2A y 9.2B incorporan `PARTIAL`, el tipo de operación de mutación y los tests de baja y descarte.

### DISC-019 — Campos obligatorios en anulaciones de cobros y pagos LROE

**Estado:** Resuelta en OpenAPI 1.0.12.

Operaciones:

- DELETE `/lroe-critcaja-cobros/`
- DELETE `/lroe-critcaja-pagos/`

Los esquemas mantienen simultáneamente como obligatorios
campos de las modalidades `con_factura` y `sin_factura`.

Además, en la anulación de pagos aparece `tipo_ingreso`,
aunque las operaciones de pagos utilizan `concepto`.

Está relacionada con DISC-006, cuya resolución
introdujo condiciones según `tipo_operacion`.

Se solicita aplicar las condiciones correspondientes
a las operaciones DELETE y confirmar los campos
necesarios para identificar cada registro.

La descripción de DELETE /lroe-critcaja-cobros/
también hace referencia a la anulación de facturas
recibidas (compras), en lugar de cobros.

#### Resolución de Berein — OpenAPI 1.0.12

OpenAPI 1.0.12 aplica condiciones según `tipo_operacion` en ambos DELETE. Cobros: `fecha_cobro` y `tipo_operacion`, más `num_factura` y `fecha_factura` con factura, o `tipo_ingreso`, `fecha_operacion` y `linea` sin factura. Pagos: `fecha_pago` y `tipo_operacion`, más `nif`, `num_factura` y `fecha_factura` con factura, o `fecha_operacion`, `concepto` y `linea` sin factura. `nombre_social` es opcional; se elimina `tipo_ingreso` de pagos y se corrige la descripción de cobros. El bloque 9.2E adapta los modelos y los tests. Los campos históricos `importe_cobrado` e `importe_pagado`, no documentados para DELETE, se conservan como opcionales obsoletos. Los contratos POST/PUT no cambian.

### DISC-020 — Ejemplo de respuesta GET de pagos LROE

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: GET `/lroe-critcaja-pagos/`.

El ejemplo incluye las propiedades raíz `body` y
`status_code_header`.

Las propiedades `result`, `return` y `msg` aparecen
dentro de `body`, incumpliendo el esquema común
`Respuesta` de OpenAPI.

Probablemente se trata de la estructura de respuesta
de un cliente HTTP incluido accidentalmente.

El SDK mantiene el formato común de TicketBaiWS
hasta recibir confirmación.

#### Resolución de Berein — OpenAPI 1.0.12

El ejemplo GET de pagos utiliza el sobre normal `result`, `return`, `msg`. El SDK ya esperaba ese formato; no requiere adaptación funcional.

### DISC-021 — Tipo de autorenovacion

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: PUT `/empresas/{nif}/`.

OpenAPI declara `autorenovacion` como string,
con el ejemplo `"true"`.

El SDK utiliza boolean, en consonancia con los
ejemplos de respuesta y la interpretación reflejada
en la documentación del SDK.

Se solicita confirmar el tipo admitido en escritura
y corregir la definición si corresponde.

#### Resolución de Berein — OpenAPI 1.0.12

El esquema PUT define `autorenovacion` como booleano. El API también admite las cadenas `"true"`/`"false"` y 1/0. El SDK conserva su modelo booleano, sin cambios funcionales.

### DISC-022 — Tipo del filtro epigrafe en LROE

**Estado:** Resuelta en OpenAPI 1.0.12.

OpenAPI declara `epigrafe` como integer en:

- GET `/lroe-recibidas/`
- GET `/lroe-critcaja-cobros/`
- GET `/lroe-critcaja-pagos/`

En GET `/lroe-gastos-sinfactura/` se declara
como string.

El SDK utiliza string en los cuatro casos para
conservar los códigos como identificadores.

Se solicita confirmar el tipo recomendado y
unificar la documentación.

#### Resolución de Berein — OpenAPI 1.0.12

Los cuatro filtros de consulta LROE `epigrafe` pasan a estar declarados como string. El SDK ya empleaba string; no requiere adaptación funcional.

### DISC-023 — Obligatoriedad y tipos de campos en SII

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: POST `/sii-recibidas/`.

La descripción indica que las facturas recibidas
utilizan el mismo formato que `lroe-recibidas`.

Sin embargo, existen diferencias entre los esquemas
de ambas operaciones:

- SII no declara propiedades obligatorias dentro
  de cada elemento de `bases`.
- SII no declara el alias `importe` de
  `base_imponible`.
- SII no establece un número mínimo de bases.
- SII no establece la obligatoriedad condicional
  de `fecha_rectificada` cuando `rectificativa`
  es true.
- La descripción de `tipo_documento` en SII
  incluye el valor adicional `07`.

Se solicita confirmar:

1. Qué propiedades son obligatorias en cada base.
2. Si el alias `importe` también está admitido.
3. Si una factura puede enviarse sin bases.
4. Qué campos son obligatorios en rectificativas.
5. El significado y disponibilidad del tipo de
   documento `07`.

El SDK utilizará modelos independientes para SII
y LROE hasta que se confirme la equivalencia de
sus respectivos campos.

#### Resolución de Berein — OpenAPI 1.0.12

El esquema confirma de 1 a 12 bases, cada una con `tipo_iva` y al menos `base_imponible` o `importe`; `tipo_req` es opcional. Con `rectificativa: true` se requieren `num_factura_rectificada` y `fecha_rectificada`; se admite `serie_factura_rectificada` opcional. El tipo de documento `07` significa no censado. El bloque 9.2B adapta los modelos y las pruebas de tipos. Los límites de tamaño de arrays quedan a cargo del API; no se reutilizan los modelos LROE.

### DISC-024 — Nulabilidad de la respuesta de descarga XML

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: GET `/tbai-xml/`.

OpenAPI 1.0.10 declara tres posibles tipos para
la propiedad `return`:

- Objeto con los documentos XML.
- Array de objetos para facturas con correcciones Zuzendu.
- Null.

El esquema no distingue si el valor null es posible
en respuestas con result OK o únicamente en
respuestas con result ERROR.

Se solicita confirmar si una respuesta correcta
puede contener return null.

El SDK admite actualmente objetos y arrays en las
respuestas correctas. Las respuestas de error
se convierten en TicketBaiWsApiError y conservan
la respuesta original del API.

No se modificará el tipo de respuesta correcta
hasta disponer de una aclaración.

#### Resolución de Berein — OpenAPI 1.0.12

Con `OK`, `return` nunca es null: contiene un objeto o una lista de objetos para correcciones Zuzendu. Solo puede ser null con `ERROR`. `xml_response` sí puede ser null si no existe respuesta de Hacienda guardada. El modelo del SDK ya representa este contrato; se actualiza el ejemplo de documentación.

### DISC-025 — Ejemplo de código postal incorrecto

**Estado:** Resuelta en OpenAPI 1.0.12.

Operación: POST `/tbai-completar/`.

Ubicación:

`requestBody.content["application/json"].schema.properties.cp`

El ejemplo del campo cp contiene el valor
"12:14:00", correspondiente a una hora.

Debería contener un código postal, por ejemplo
"48001".

No requiere modificaciones funcionales en el SDK.

#### Resolución de Berein — OpenAPI 1.0.12

El ejemplo de `cp` se corrige en OpenAPI 1.0.12. No requiere cambios funcionales.

### DISC-026 — Propiedad sii ausente de ejemplos de empresas

**Estado:** Resuelta en OpenAPI 1.0.12.

Operaciones:

- POST `/empresas/`
- PUT `/empresas/{nif}/`

La descripción de la nueva propiedad sii indica
expresamente que la respuesta incluye este campo.

Sin embargo, los ejemplos de respuesta de ambas
operaciones no contienen dicha propiedad.

Se solicita actualizar los ejemplos y confirmar
si sii aparece siempre en las respuestas o únicamente
cuando la empresa tiene disponible esta funcionalidad.

El SDK incorpora provisionalmente la propiedad
sii como boolean opcional en los modelos de empresa.

#### Resolución de Berein — OpenAPI 1.0.12

Berein confirma `sii` y `spfe` como booleanos presentes siempre en POST, PUT y GET de empresas; los ejemplos están actualizados. En el bloque 9.2E ambas propiedades pasan a ser obligatorias en `TicketBaiWsCompany` y siguen siendo opcionales en las peticiones de creación y modificación.

### DISC-027 — Esquemas de respuesta del dominio SII

**Estado:** Resuelta en OpenAPI 1.0.12.

Operaciones:

- GET `/sii-envios/`
- GET `/sii-recibidas/`
- POST `/sii-recibidas/`
- DELETE `/sii-recibidas/`

Las cuatro operaciones utilizan el esquema genérico
`Respuesta`, sin definir modelos específicos para
los elementos de la propiedad `return`.

Los ejemplos permiten identificar los principales
campos, pero no determinar su obligatoriedad,
nulabilidad ni todas sus posibles variantes.

En particular, se solicita confirmar:

- Propiedades obligatorias de los registros.
- Campos disponibles antes del envío a Hacienda.
- Nulabilidad de csv, fecha_envio y otros campos.
- Estructura de los elementos de errores y avisos.
- Campos disponibles cuando una operación
  individual devuelve result ERROR.
- Posibles valores de operacion en registros
  descartados.
- Si las operaciones pueden devolver PENDING
  como resultado general del API.

Se recomienda definir esquemas específicos para
los registros de consulta y los resultados de
las operaciones de envío y anulación.

Esta incidencia complementa DISC-017 y DISC-018,
que recogen errores concretos en los ejemplos.

El SDK 1.2.0 utiliza provisionalmente modelos
basados en los ejemplos y las descripciones
disponibles, con propiedades opcionales cuando
su disponibilidad no está confirmada.

Los elementos de errores y avisos se representan
mediante unknown hasta conocer su estructura.

#### Resolución de Berein — OpenAPI 1.0.12

OpenAPI 1.0.12 define `SiiEstado`, `SiiError`, `SiiAviso`, `SiiRegistro` y `SiiResultado`. El registro declara dieciséis propiedades obligatorias; las fechas de límite y envío admiten null, el CSV es string. Los errores tienen código y descripción obligatorios; los avisos admiten campos adicionales. Los resultados individuales tienen `id` y `operacion` obligatorios y nullable, y `avisos`, `estado` y `csv` opcionales. En POST/DELETE el resultado general es OK, PARTIAL o ERROR, nunca PENDING. El SDK incorpora `allowPartial` solo en las dos mutaciones SII y `TicketBaiWsBatchResponse`, conserva el detalle del lote en `TicketBaiWsApiError.apiResponse` cuando falla y utiliza modelos definitivos (bloques 9.2A y 9.2B). El SDK sigue validando el sobre, no cada DTO en tiempo de ejecución.

### DISC-028 — Ámbito territorial de los recursos SII

**Estado:** Resuelta mediante aclaración y adaptación del SDK.

Operaciones:

- GET `/sii-envios/`
- POST `/sii-recibidas/`

La descripción de GET `/sii-envios/` indica que
en los territorios forales las facturas se declaran
cuando son aceptadas por TicketBAI.

La descripción de POST `/sii-recibidas/` indica
que en Araba y Gipuzkoa las facturas emitidas ya
se declaran mediante TicketBAI y que únicamente
se envían las facturas recibidas.

Ambas descripciones podrían referirse a empresas
sujetas a diferentes regímenes o normativas.

Se solicita aclarar:

- En qué casos se generan registros de emitidas
  SII para empresas de territorios forales.
- En qué casos solo es necesario utilizar
  el recurso de facturas recibidas SII.
- Si GET `/sii-envios/` permite consultar registros
  correspondientes a todos esos supuestos.

El SDK no selecciona automáticamente el régimen
fiscal de la empresa ni establece restricciones
territoriales adicionales.

La documentación de SII advierte de esta
particularidad hasta recibir una aclaración.

#### Resolución de Berein — OpenAPI 1.0.12

El libro de emitidas corresponde solo al SII de AEAT: territorio común y País Vasco sujeto a normativa estatal (tras aceptación TicketBAI). Araba y Gipuzkoa con normativa foral solo utilizan recibidas; Bizkaia utiliza LROE. GET `/sii-envios/` devuelve ambos libros si no se filtra por `libro`. Las dos consultas añaden `offset`. El bloque 9.2C incorpora `client.sii.list()`, mantiene `issuedInvoices.list()` con `libro=emitidas` y `receivedInvoices.list()` con `nif_emisor`, y añade paginación a los tres métodos. El SDK no activa SII ni determina el régimen fiscal.

### Adaptaciones del SDK previstas inicialmente para 1.2.0

Estas adaptaciones corresponden al plan inicial del SDK y no constituyen necesariamente discrepancias de Berein. Las decisiones provisionales quedaron sustituidas por las resoluciones anteriores. Las adaptaciones funcionales están incorporadas en main; queda pendiente la validación y la decisión final de numeración de la release.

- Incorporar las cuatro operaciones REST de SII.
- Incorporar la propiedad opcional `sii` en los
  modelos de empresas.
- Incorporar el evento webhook `sii_envio`.
- Añadir `poblacion` y `provincia` al modelo de
  completar facturas simplificadas.
- Ampliar el modelo de bases imponibles de
  modificación de facturas recibidas LROE.
- Revisar el tipo de respuesta de GET `/status/`.
- Revisar la nulabilidad de la respuesta de
  GET `/tbai-xml/`, distinguiendo las respuestas
  correctas de las respuestas de error.

### Criterios de implementación

Se conservarán los nombres originales de los campos
del API en los DTO.

Los modelos SII serán independientes de los modelos
LROE, compartiendo exclusivamente los tipos cuya
equivalencia esté confirmada.

No se activará SII automáticamente para ninguna empresa.

No se añadirán restricciones de entorno que no estén
respaldadas por el contrato o por una confirmación
directa de Berein.

Se mantendrán las discrepancias numeradas en este
documento y se registrarán las respuestas de Berein
sin eliminar el historial de las incidencias.
