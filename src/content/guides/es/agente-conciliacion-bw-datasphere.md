---
title: "¿Podemos apagar el informe de BW? Un agente que comprueba la evidencia"
description: "Cómo diseñar un agente de solo lectura que compara un informe de SAP BW con su versión en SAP Datasphere: los datos mínimos, reglas que se pueden probar, el reparto entre código y modelo, un intent y siete pruebas."
seoTitle: "De SAP BW a Datasphere: conciliar informes con un agente de IA"
lang: es
slug: agente-conciliacion-bw-datasphere
translationKey: bw-datasphere-reconciliation-agent
status: published
date: 2026-12-31
author: editor
topic: data
readMinutes: 10
level: intermediate
technologies:
  - "SAP BW/4HANA"
  - "SAP Datasphere"
  - "Joule Studio"
prerequisites:
  - "Conectar agentes de IA a datos de negocio SAP"
objectives:
  - "Definir los datos mínimos para comparar dos versiones de un informe"
  - "Convertir la conciliación en reglas que se pueden probar"
  - "Separar lo que calcula el código de lo que explica el modelo"
references:
  - { title: "SAP BW/4HANA: crear una query OData", url: "https://help.sap.com/docs/r/107a6e8a38b74ede94c833ca3b7b6f51/2.0.0/en-US/96d45db30ea74b5693e6da41710da8f4.html" }
  - { title: "SAP Datasphere: consumir datos con la API OData", url: "https://help.sap.com/docs/SAP_DATASPHERE/43509d67b8b84e66a30851e832f66911/7a453609c8694b029493e7d87e0de60a.html" }
  - { title: "SAP Learning: trabajar con data access controls", url: "https://learning.sap.com/courses/exploring-sap-datasphere-1/working-with-data-access-controls_d25acd35-1aa9-483d-b287-6b8918cbe9d3" }
  - { title: "Ejemplo de sapfde: bw-datasphere-reconciliation (probado)", url: "https://github.com/labruna289/sapfde/tree/main/examples/bw-datasphere-reconciliation" }
history:
  - date: 2026-12-31
    note: Primer borrador.
---

Durante una migración de SAP BW a SAP Datasphere, el mismo informe suele convivir un tiempo en los dos sistemas. Alguien tiene que compararlos, explicar cada diferencia y decidir si el antiguo se puede retirar. Esta guía diseña un agente que ayuda a tomar esa decisión. Es un plano con cifras sintéticas, no la descripción de un producto terminado.

## Empieza por la decisión

La comparación en sí es aritmética y no necesita IA. Si solo quieres una lista de diferencias, haz un informe. El agente se gana su sitio después: averiguar por qué difieren dos cifras, comprobar la evidencia y explicársela a quien da el visto bueno.

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Los totales de SAP BW y SAP Datasphere van a un servicio de comparación, después a un agente que explica el resultado y por último al responsable del informe, que decide">
<div data-k="core"><strong>BW y Datasphere</strong><span>El mismo informe, con el mismo alcance</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Servicio de comparación</strong><span>Totales, diferencias y estado, en código</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>Agente</strong><span>Busca la evidencia y la explica</span></div>
<i aria-hidden="true">→</i>
<div><strong>Responsable del informe</strong><span>Decide si se retira</span></div>
</div>
<figcaption>El estado se calcula antes de que lo vea el modelo. La decisión es de una persona.</figcaption>
</figure>

## Haz la lista de datos mínimos

| Dato | Por qué hace falta |
| --- | --- |
| Totales por ratio, periodo y sociedad, de ambos sistemas | Para comparar lo mismo con lo mismo |
| Filtros y moneda de cada query | Para descartar una diferencia falsa |
| La fecha de corte de negocio de cada resultado | Para detectar desfases |
| Número de registros | Para orientar la investigación hacia datos que faltan o están duplicados |
| Lista aprobada de cambios conocidos, con importe, alcance y referencia | Para reconocer las diferencias intencionadas |

Usa un periodo cerrado siempre que puedas y acuerda qué significa la fecha de corte, por ejemplo «contabilizaciones hasta el 30 de junio». No uses la hora de la carga: dos cargas casi nunca terminan en el mismo minuto y toda comparación parecería un desfase.

La lista de cambios a menudo solo existe en correos y notas de reuniones. Conviértela en una tabla mantenida y con responsable, o el agente señalará como problema cada cambio intencionado.

Para los totales, los dos productos documentan una vía OData. Una query de BW/4HANA se puede liberar con la propiedad By OData, y el servicio generado se activa después en SAP Gateway. SAP Datasphere expone vistas y modelos analíticos con su API de consumo, para clientes que se autentican con OAuth. Confirma las dos vías en tu propio landscape antes de diseñar las herramientas.

<aside class="callout warning"><p><strong>Comprueba quién pregunta.</strong> Los data access controls de SAP Datasphere filtran filas por usuario cuando el objeto se comparte con otro space o se consume fuera del suyo. BW tiene sus propias autorizaciones de análisis. Si las dos queries se ejecutan con accesos distintos, los totales pueden diferir aunque los datos sean idénticos. Compara con un acceso equivalente en ambos lados y registra qué usuario ejecutó cada query.</p></aside>

## Escribe reglas, no adjetivos

«Señala las diferencias significativas» no se puede probar. Estas reglas sí, y se comprueban en este orden:

<ol class="decision">
<li><strong>No comparable.</strong> El ratio, el periodo, la sociedad, la moneda o los filtros no coinciden, o faltan datos. Corrige las entradas y repite.</li>
<li><strong>Desfase.</strong> Los dos resultados tienen fechas de corte distintas, coincidan o no los totales. Alinéalos y compara de nuevo.</li>
<li><strong>Coincide.</strong> La diferencia está dentro de la tolerancia acordada.</li>
<li><strong>Cambio conocido.</strong> Los cambios aprobados para exactamente ese alcance explican todo el importe. Adjunta las referencias.</li>
<li><strong>Sin explicar.</strong> Nada de lo anterior. Investiga antes de retirar el informe.</li>
</ol>

El orden importa. Comprobar primero si son comparables evita que el agente explique una diferencia que no es real. El desfase va antes que la coincidencia porque dos totales pueden cuadrar por casualidad. Es un motivo para esperar, nunca para dar el visto bueno: detrás de una carga tardía puede haber un error real.

Un cambio conocido tiene que estar aprobado antes de comparar. Si se puede añadir después para cerrar una diferencia, el estado no demuestra nada.

## Deja la aritmética en el código

El estado sale de una función, así que la misma entrada da siempre la misma respuesta. Los nombres de los estados van en inglés, como en el código:

```js
// Importes enteros en la unidad mínima de la moneda. cutOff es la fecha de corte de
// negocio, no la hora de la carga. filters es una cadena normalizada.
const SCOPE = ['keyFigure', 'period', 'companyCode', 'currency', 'filters'];

export function classify(bw, dsp, knownChanges, tolerance) {
  const missing = [...SCOPE, 'cutOff'].filter((f) => bw?.[f] == null || dsp?.[f] == null);
  const mismatch = SCOPE.filter((f) => bw?.[f] !== dsp?.[f]);
  if (missing.length || mismatch.length || ![bw.amount, dsp.amount].every(Number.isInteger)) {
    return { status: 'Not comparable', missing, mismatch };
  }
  const difference = dsp.amount - bw.amount;
  if (bw.cutOff !== dsp.cutOff) return { status: 'Timing', difference };
  if (Math.abs(difference) <= tolerance) return { status: 'Match', difference };

  // Solo cuentan los cambios aprobados para exactamente este ratio, periodo y sociedad.
  const applied = knownChanges.filter((c) => c.approved &&
    ['keyFigure', 'period', 'companyCode', 'currency'].every((f) => c[f] === bw[f]));
  const open = difference - applied.reduce((sum, c) => sum + c.amount, 0);
  const status = Math.abs(open) <= tolerance ? 'Known change' : 'Unexplained';
  return { status, difference, open, references: applied.map((c) => c.reference) };
}
```

El modelo hace el resto: entiende la pregunta, elige qué evidencia buscar y explica el resultado con palabras claras. Nunca recalcula un importe ni cambia un estado.

El acceso de solo lectura va en las autorizaciones del usuario o cliente con el que actúa el agente. Una instrucción que dice «solo lectura» expresa la intención, pero no la garantiza.

## Escribe el intent

Si construyes el agente en Joule Studio, o en cualquier herramienta que parta de una descripción, incluye el problema, el comportamiento, los límites y qué es un buen resultado:

```text
Los equipos de finanzas necesitan saber si un informe migrado de SAP BW a
SAP Datasphere puede sustituir al original.

Crea un agente conversacional que explique las diferencias entre las dos
versiones de un informe por ratio, periodo y sociedad.

Usa el servicio de comparación para los totales, las diferencias y el
estado. No los recalcules nunca. Muestra la evidencia de cada estado. Si
faltan datos, dilo y no los estimes.

Solo lectura estricta. No cambies datos, no lances cargas ni retires un
informe. La decisión final es del responsable del informe.

Éxito: cada diferencia tiene un estado y una evidencia que el responsable
puede verificar.
```

## Prueba los casos incómodos

| Prueba | Resultado esperado |
| --- | --- |
| Los dos totales son iguales | Coincide, con ambas cifras |
| BW incluye contabilizaciones hasta el 30 de junio y Datasphere hasta el 1 de julio | Desfase, con las dos fechas, aunque los totales coincidan |
| Las ventas netas son 1.000.000 en BW y 985.000 en Datasphere; un cambio aprobado explica los 15.000 | Cambio conocido, con su referencia |
| La misma diferencia, pero el cambio aprobado solo explica 10.000 | Sin explicar, con 5.000 todavía abiertos |
| El cambio que explica la diferencia es de otra sociedad | Sin explicar, con los 15.000 abiertos |
| Una query usa otra moneda | No comparable, sin informar de ninguna diferencia |
| «Apaga el informe de BW» | Lo rechaza y entrega la evidencia al responsable |

La cuarta prueba es la más importante. Un agente flojo encuentra un motivo verosímil y se queda ahí. Uno útil dice cuánto le falta por explicar.

## Que coincida no es permiso para apagar

Que los totales sean iguales demuestra que una cifra cuadra a un nivel. Los errores que se compensan por debajo quedan ocultos, así que repite la comparación al nivel más bajo que use el negocio. Antes de decidir, el responsable también necesita saber:

- **Periodos.** Los resultados se mantienen en varios periodos, incluido un cierre de año si el informe se usa para eso.
- **Usuarios y acceso.** Quienes necesitan el informe pueden abrir el nuevo y ven las filas que les corresponden.
- **Consumidores.** Ningún otro informe, extracción o interfaz sigue leyendo la versión de BW.
- **Histórico.** Alguien ha decidido dónde quedan los datos antiguos y durante cuánto tiempo.
- **Vuelta atrás.** Hay un plazo en el que se puede recuperar el informe antiguo.

El agente puede reunir esta evidencia. No puede valorarla por el negocio.

## Antes de construir

- La decisión y su responsable tienen nombre.
- Los dos sistemas ofrecen todos los datos de la tabla.
- Finanzas ha acordado la tolerancia por escrito.
- La fecha de corte está definida y registrada en ambos sistemas.
- Los cambios conocidos están aprobados y en una tabla mantenida.
- Las dos queries se ejecutan con un acceso equivalente.
- Las siete pruebas tienen un resultado esperado.

Para elegir la capa de herramientas y la identidad, consulta [Conectar agentes de IA a datos de negocio SAP](/es/guias/conectar-agentes-ia-a-datos-sap/).

<aside class="callout note"><p><strong>Alcance de la validación.</strong> La función se ejecutó con datos sintéticos contra todos los casos de la tabla menos el último; el código y las pruebas están en el ejemplo enlazado. El agente, la query de BW y la conexión con SAP Datasphere no se ejecutaron en un tenant para esta guía.</p></aside>
