---
title: Crear una app CAP desde cero
description: "Una app de solicitudes de compra con SAP CAP y Node.js, paso a paso: proyecto, modelo de dominio, servicio, autorización, handlers, tests y lo que genera el despliegue en SAP BTP. Todo el código ejecutado."
lang: es
slug: crear-una-app-cap-desde-cero
translationKey: building-a-cap-app-from-scratch
status: draft
date: 2026-12-10
author: editor
topic: extensions
readMinutes: 17
level: beginner
technologies:
  - "CAP"
  - "Node.js"
  - "CDS"
  - "OData"
  - "SAP BTP"
prerequisites:
  - "SAP para ingenieros de software, o experiencia equivalente"
  - "Node.js y JavaScript básico"
objectives:
  - "Crear un proyecto CAP y modelar entidades, asociaciones y composiciones"
  - "Exponer un servicio con autorización por rol y por instancia, y acciones bound"
  - "Probar la app por HTTP y ver qué añade el despliegue en SAP BTP"
references:
  - { title: "CAP: primeros pasos (Getting Started)", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "CAP: modelado del dominio", url: "https://cap.cloud.sap/docs/guides/domain-modeling" }
  - { title: "CAP: proporcionar servicios", url: "https://cap.cloud.sap/docs/guides/providing-services" }
  - { title: "CAP: autorización basada en CDS", url: "https://cap.cloud.sap/docs/guides/security/authorization" }
  - { title: "CAP Node.js: tests con cds.test", url: "https://cap.cloud.sap/docs/node.js/cds-test" }
  - { title: "CAP: desplegar en Cloud Foundry", url: "https://cap.cloud.sap/docs/guides/deployment/to-cf" }
  - { title: "Ejemplo de sapfde: purchase-requests (CAP, probado)", url: "https://github.com/labruna289/sapfde/tree/main/examples/purchase-requests" }
sapVersions:
  - "@sap/cds 10.2"
history:
  - date: 2026-12-10
    note: Primer borrador.
---

Esta guía construye una app pequeña pero completa con el SAP Cloud Application Programming Model: los empleados crean solicitudes de compra con posiciones, las envían, y un aprobador las aprueba. Cubre lo que necesita cualquier app CAP real: modelo de datos, servicio, autorización, reglas de negocio, tests y el paso a SAP BTP.

<aside class="callout note"><p><strong>Qué se ha ejecutado.</strong> Todos los comandos y ficheros de abajo se ejecutaron el 10 de diciembre de 2026 con Node.js 22, <code>@sap/cds</code> 10.2.2, <code>@sap/cds-dk</code> 10.2.1 y SQLite. Pasan los siete tests, y las respuestas HTTP que se muestran están copiadas de una ejecución real, con los IDs y las marcas de tiempo acortados. Los descriptores de despliegue se generaron y un build de producción terminó bien; la app no se desplegó en SAP BTP. El proyecto está en la <a href="https://github.com/labruna289/sapfde/tree/main/examples/purchase-requests">carpeta de ejemplos en GitHub</a>. Todos los datos son sintéticos.</p></aside>

## Preparar el proyecto

Instala el kit de desarrollo de CAP de forma global, crea un proyecto y añade el runtime de Node.js:

```bash
npm i -g @sap/cds-dk
cds init purchase-requests
cd purchase-requests
cds add nodejs
npm install
```

Con cds-dk 10, `cds init` crea un proyecto sin runtime y te pide que elijas uno; `cds add nodejs` añade `@sap/cds`, SQLite para desarrollo y un script `start`. El `package.json` generado usa módulos ES (`"type": "module"`), así que los handlers y los tests usan `import`.

La estructura es la convencional: `db/` para el modelo de datos, `srv/` para los servicios y sus handlers, `app/` para las interfaces.

## Modelar el dominio

```cds
// db/schema.cds
namespace procurement;
using { cuid, managed, Currency } from '@sap/cds/common';

entity Suppliers {
  key ID      : String(10);
      name    : String(80) @mandatory;
      country : String(2);
      blocked : Boolean default false;
}

entity PurchaseRequests : cuid, managed {
  title     : String(100) @mandatory;
  supplier  : Association to Suppliers @mandatory;
  amount    : Decimal(15, 2) @mandatory;
  currency  : Currency;
  status    : String(10) @assert.range enum { draft; submitted; approved; rejected; } default 'draft';
  items     : Composition of many RequestItems on items.request = $self;
}

entity RequestItems : cuid {
  request     : Association to PurchaseRequests;
  description : String(100) @mandatory;
  quantity    : Integer @assert.range: [1, 9999];
  unitPrice   : Decimal(15, 2);
}
```

Aquí unas pocas cosas hacen mucho trabajo:

- **`cuid` y `managed`** son aspectos del modelo común de CAP. `cuid` añade una clave UUID que se rellena al insertar; `managed` añade `createdAt`, `createdBy`, `modifiedAt` y `modifiedBy`, que se rellenan con el usuario de la petición.
- **`Association to Suppliers`** se convierte en una columna de clave externa `supplier_ID`. Los clientes pueden navegarla con `$expand`.
- **`Composition of many`** significa que las posiciones pertenecen a su solicitud: se crean, leen y borran con ella, en una sola inserción profunda.
- **`@mandatory` y `@assert.range`** son validaciones de entrada que CAP aplica antes de que se ejecute tu código.
- **`Currency`** es un tipo reutilizable de `@sap/cds/common` que apunta a una lista de códigos de moneda.

Para ver en qué se convierte el modelo en una base de datos, compílalo:

```bash
cds compile srv --to sql
```

Parte de la salida:

```sql
CREATE TABLE procurement_PurchaseRequests (
  ID NVARCHAR(36) NOT NULL,
  createdAt TIMESTAMP_TEXT,
  createdBy NVARCHAR(255),
  modifiedAt TIMESTAMP_TEXT,
  modifiedBy NVARCHAR(255),
  title NVARCHAR(100),
  supplier_ID NVARCHAR(10),
  amount REAL_DECIMAL(15, 2),
  currency_code NVARCHAR(3),
  status NVARCHAR(10) DEFAULT 'draft',
  PRIMARY KEY(ID)
);
```

`@mandatory` no es una restricción `NOT NULL`: la comprueba el runtime de CAP al recibir los datos, lo que da al cliente un error legible en vez de una excepción de base de datos.

Los datos iniciales van en ficheros CSV con el nombre de la entidad, y se cargan solos en desarrollo:

```text
db/data/procurement-Suppliers.csv
ID;name;country;blocked
S001;Alder Components;DE;false
S002;Example Metals;ES;false
S003;Blocked Supplies Ltd;GB;true
```

## Definir el servicio

Un servicio decide qué pueden ver y hacer los clientes. Es la API, separada del modelo:

```cds
// srv/request-service.cds
using { procurement as db } from '../db/schema';

@requires: 'authenticated-user'
service RequestService {
  @readonly entity Suppliers as projection on db.Suppliers;

  @restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE', 'submit'], to: 'Requester', where: 'createdBy = $user' },
    { grant: ['READ', 'approve'], to: 'Approver' }
  ]
  entity PurchaseRequests as projection on db.PurchaseRequests
    actions {
      action submit() returns PurchaseRequests;
      action approve() returns PurchaseRequests;
    };
}
```

Las reglas de autorización casi se leen en castellano:

- Todo el mundo tiene que estar autenticado (`@requires: 'authenticated-user'`).
- Los proveedores son de solo lectura para todos.
- Un **Requester** puede leer, crear, modificar y enviar solicitudes, pero solo las suyas: `where: 'createdBy = $user'` se convierte en un filtro en cada consulta y en una comprobación en cada modificación.
- Un **Approver** puede leer todas las solicitudes y aprobarlas, pero no crearlas.

`submit` y `approve` son **acciones bound**: actúan sobre una solicitud concreta, identificada por su clave. Las acciones bound tienen que aparecer en `@restrict` como cualquier otro evento, o el rol no podrá llamarlas. La primera versión de este ejemplo se olvidó y el test de `submit` falló con un 403; los tests están precisamente para detectar eso.

## Añadir la lógica de negocio

Las reglas que no se pueden expresar con anotaciones van en un fichero de handlers con el mismo nombre que el servicio:

```js
// srv/request-service.js
import cds from '@sap/cds'

export default class RequestService extends cds.ApplicationService {
  init() {
    const { PurchaseRequests, Suppliers } = this.entities

    // Validation on create and update: the supplier must exist and not be blocked.
    this.before(['CREATE', 'UPDATE'], PurchaseRequests, async (req) => {
      const supplierID = req.data.supplier_ID
      if (!supplierID) return
      const supplier = await SELECT.one.from(Suppliers).where({ ID: supplierID })
      if (!supplier) return req.error(400, `Supplier ${supplierID} does not exist.`, 'supplier_ID')
      if (supplier.blocked) return req.error(400, `Supplier ${supplierID} is blocked.`, 'supplier_ID')
    })

    this.on('submit', PurchaseRequests, async (req) => {
      const [{ ID }] = req.params
      const request = await SELECT.one.from(PurchaseRequests, ID).columns('status')
      if (!request) return req.reject(404, 'Purchase request not found.')
      if (request.status !== 'draft') return req.reject(409, `Only drafts can be submitted (status: ${request.status}).`)
      await UPDATE(PurchaseRequests, ID).set({ status: 'submitted' })
      return SELECT.one.from(PurchaseRequests, ID)
    })

    this.on('approve', PurchaseRequests, async (req) => {
      const [{ ID }] = req.params
      const request = await SELECT.one.from(PurchaseRequests, ID).columns('status', 'createdBy')
      if (!request) return req.reject(404, 'Purchase request not found.')
      if (request.status !== 'submitted') return req.reject(409, 'Only submitted requests can be approved.')
      if (request.createdBy === req.user.id) return req.reject(403, 'You cannot approve your own request.')
      await UPDATE(PurchaseRequests, ID).set({ status: 'approved' })
      return SELECT.one.from(PurchaseRequests, ID)
    })

    return super.init()
  }
}
```

- **Los handlers `before`** se ejecutan antes del comportamiento por defecto de CAP. `req.error` acumula errores con un campo de destino, para que una interfaz pueda mostrarlos junto al campo.
- **Los handlers `on`** sustituyen al comportamiento por defecto. Las acciones no tienen comportamiento por defecto, así que las implementas tú.
- **`req.params`** contiene la clave de la entidad bound.
- **La comprobación de autoaprobación** importa para usuarios con los dos roles; `@restrict` por sí solo no puede expresar "no la misma persona".
- Cada petición se ejecuta en una transacción de base de datos. Si un handler lanza un error o llama a `req.reject`, CAP deshace todo lo que haya escrito esa petición.

## Ejecutarla y llamarla

Los usuarios simulados permiten probar roles en local. Ponlos en el perfil de desarrollo del `package.json`, para que nunca lleguen a producción:

```json
"cds": {
  "requires": {
    "[development]": {
      "auth": {
        "kind": "mocked",
        "users": {
          "ana":   { "password": "ana",   "roles": ["Requester"] },
          "ben":   { "password": "ben",   "roles": ["Requester"] },
          "carla": { "password": "carla", "roles": ["Approver"] },
          "dana":  { "password": "dana",  "roles": ["Requester", "Approver"] }
        }
      }
    }
  }
}
```

Arranca el servidor con `cds watch`. Sirve el servicio en `/odata/v4/request` y se reinicia con cada cambio. Crea una solicitud con sus posiciones en una sola llamada:

```bash
curl -s -u ana:ana -X POST localhost:4004/odata/v4/request/PurchaseRequests \
  -H 'Content-Type: application/json' \
  -d '{"title":"Spare parts for line 2","supplier_ID":"S001","amount":1250.5,"currency_code":"EUR",
       "items":[{"description":"Bearing 6204","quantity":10,"unitPrice":12.05}]}'
```

```json
{
  "@odata.context": "$metadata#PurchaseRequests/$entity",
  "ID": "1bcbaa41-…",
  "createdBy": "ana",
  "title": "Spare parts for line 2",
  "supplier_ID": "S001",
  "amount": "1250.50",
  "currency_code": "EUR",
  "status": "draft",
  "items": [
    { "ID": "22744c32-…", "description": "Bearing 6204", "quantity": 10, "unitPrice": "12.05" }
  ]
}
```

Los decimales vuelven como cadenas, lo que evita sorpresas de coma flotante en clientes JavaScript. Un proveedor bloqueado recibe un error asociado al campo:

```json
{"error":{"message":"Supplier S003 is blocked.","code":"400","target":"supplier_ID","@Common.numericSeverity":4}}
```

Y las opciones de consulta de OData funcionan sin escribir código:

```bash
curl -s -u ana:ana "localhost:4004/odata/v4/request/PurchaseRequests?\$select=title,status&\$expand=supplier(\$select=name)"
```

## Probarla

Los tests arrancan la app en memoria y la llaman por HTTP, así que recorren el mismo camino que un cliente real, autorización incluida:

```js
// test/requests.test.js (excerpt)
import cds from '@sap/cds'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { GET, POST } = cds.test(import.meta.dirname + '/..', '--in-memory')
const as = (user) => ({ auth: { username: user, password: user } })
const base = '/odata/v4/request'

async function createRequest(user, supplier = 'S001') {
  const { data } = await POST(`${base}/PurchaseRequests`, {
    title: 'Spare parts for line 2', supplier_ID: supplier, amount: 1250.5, currency_code: 'EUR',
    items: [{ description: 'Bearing 6204', quantity: 10, unitPrice: 12.05 }]
  }, as(user))
  return data
}

test('the submit and approve flow enforces status and roles', async () => {
  const pr = await createRequest('ana')
  const url = `${base}/PurchaseRequests(${pr.ID})`
  const submitted = await POST(`${url}/RequestService.submit`, {}, as('ana'))
  assert.equal(submitted.data.status, 'submitted')
  await assert.rejects(POST(`${url}/RequestService.submit`, {}, as('ana')), (e) => e.response.status === 409)
  await assert.rejects(POST(`${url}/RequestService.approve`, {}, as('ana')), (e) => e.response.status === 403)
  const approved = await POST(`${url}/RequestService.approve`, {}, as('carla'))
  assert.equal(approved.data.status, 'approved')
})
```

El fichero completo tiene siete tests: inserción profunda, proveedor bloqueado, solo las solicitudes propias, el flujo de envío y aprobación, autoaprobación con los dos roles, el aprobador no puede crear y el rango de cantidad. Ejecútalos con `npm test`; en la máquina usada para esta guía tardan menos de un segundo.

## Hacia SAP BTP

Para producción cambias SQLite por SAP HANA Cloud y los usuarios simulados por autenticación real, y añades un descriptor de despliegue. CAP genera el punto de partida:

```bash
cds add hana,xsuaa,mta
cds build --production
```

Eso añade:

- **`@cap-js/hana`** y la configuración de base de datos de producción;
- **`xs-security.json`**, con un scope y una role template por cada rol que usan tus anotaciones `@restrict` y `@requires` (aquí `Requester` y `Approver`);
- **`mta.yaml`**, que describe el módulo del servicio, un deployer de base de datos y las instancias de HANA y XSUAA, con role collections para los dos roles;
- `"[production]": { "auth": "xsuaa" }` en el `package.json`.

El build de producción escribe los artefactos de HANA en `gen/db` (por ejemplo `procurement.PurchaseRequests.hdbtable`) y el runtime en `gen/srv`. Desde ahí, `mbt build` y `cf deploy` despliegan en SAP BTP, entorno Cloud Foundry; asignar las role collections generadas a los usuarios es tarea de un administrador de BTP.

<aside class="callout warning"><p><strong>No desplegado.</strong> Los descriptores de arriba se generaron y el build de producción terminó bien, pero la app no se desplegó en una subaccount de BTP para esta guía. Los planes de servicio y los nombres de las role collections dependen de tu subaccount; sigue la guía de despliegue de CAP para los pasos vigentes.</p></aside>

## Siguientes pasos

- Añadir una interfaz Fiori elements con `cds add` y anotaciones.
- Consumir una API remota de S/4HANA, como en [¿CAP o RAP?](/es/guias/cap-o-rap/), y dejar la llamada remota fuera de tu transacción.
- Añadir el outbox persistente de CAP para las llamadas que solo deben hacerse después de tu commit.
