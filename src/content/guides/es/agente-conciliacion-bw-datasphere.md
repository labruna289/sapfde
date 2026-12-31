---
title: "¿Podemos apagar el informe de BW? Un agente que comprueba la evidencia"
description: "Cómo diseñar un agente de solo lectura que compara un informe de SAP BW con su versión en SAP Datasphere: los datos mínimos, reglas que se pueden probar, el reparto entre código y modelo, un intent y seis pruebas."
lang: es
slug: agente-conciliacion-bw-datasphere
translationKey: bw-datasphere-reconciliation-agent
status: draft
date: 2026-12-31
author: editor
topic: data
readMinutes: 8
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
  - { title: "SAP Datasphere: proteger datos con data access controls", url: "https://help.sap.com/docs/SAP_DATASPHERE/be5967d099974c69b77f4549425ca4c0/a032e51c730147c7a1fcac125b4cfe14.html" }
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
| Hasta qué momento llegan los datos de cada sistema | Para detectar diferencias de calendario |
| Número de registros | Para orientar la investigación hacia datos que faltan o están duplicados |
| Lista acordada de cambios conocidos, con importes | Para reconocer las diferencias buscadas |

Lo último a menudo solo existe en correos y notas de reuniones. Conviértelo en una tabla mantenida y con responsable, o el agente señalará como problema cada cambio intencionado.

Para los totales, los dos productos documentan una vía OData. Una query de BW/4HANA se puede liberar con la propiedad By OData, y el servicio generado se activa después en SAP Gateway. SAP Datasphere expone vistas y modelos analíticos con su API de consumo, para clientes que se autentican con OAuth. Confirma las dos vías en tu propio landscape antes de diseñar las herramientas.

<aside class="callout warning"><p><strong>Comprueba quién pregunta.</strong> Los data access controls de SAP Datasphere filtran filas por usuario, y BW tiene sus propias autorizaciones de análisis. Si las dos queries se ejecutan con accesos distintos, los totales difieren aunque los datos sean idénticos. Compara con un acceso equivalente en ambos lados y registra qué usuario ejecutó cada query.</p></aside>

## Escribe reglas, no adjetivos

«Señala las diferencias significativas» no se puede probar. Estas reglas sí, y se comprueban en este orden:

<ol class="decision">
<li><strong>No comparable.</strong> Los filtros, la moneda o el periodo no coinciden, o faltan datos. Corrige las entradas y repite.</li>
<li><strong>Coincide.</strong> La diferencia está dentro de la tolerancia acordada. Lista para que la revise el responsable.</li>
<li><strong>Calendario.</strong> Los totales difieren y los sistemas llegan a momentos distintos. Compara de nuevo cuando estén alineados.</li>
<li><strong>Cambio conocido.</strong> Los totales difieren y los cambios acordados explican todo el importe. Adjunta la referencia.</li>
<li><strong>Sin explicar.</strong> Nada de lo anterior. Investiga antes de retirar el informe.</li>
</ol>

El orden importa. Comprobar primero si son comparables evita que el agente explique una diferencia que no es real. El calendario es un motivo para esperar, nunca para dar el visto bueno: detrás de una carga tardía puede haber un error real.

## Deja la aritmética en el código

El estado sale de una función, así que la misma entrada da siempre la misma respuesta. Los nombres de los estados van en inglés, como en el código:

```js
// Importes enteros en la unidad mínima de la moneda, para evitar ruido de redondeo.
export function classify(bw, dsp, knownChanges, tolerance) {
  const scope = ['keyFigure', 'period', 'companyCode', 'currency', 'filters'];
  const mismatch = scope.filter((field) => bw?.[field] == null || bw[field] !== dsp?.[field]);
  if (mismatch.length || !Number.isInteger(bw.amount) || !Number.isInteger(dsp.amount)) {
    return { status: 'Not comparable', mismatch };
  }
  const difference = dsp.amount - bw.amount;
  if (Math.abs(difference) <= tolerance) return { status: 'Match', difference };
  if (!bw.dataUntil || bw.dataUntil !== dsp.dataUntil) return { status: 'Timing', difference };
  const explained = knownChanges.reduce((sum, change) => sum + change.amount, 0);
  const open = difference - explained;
  return { status: Math.abs(open) <= tolerance ? 'Known change' : 'Unexplained', difference, explained, open };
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
| BW llega hasta el 30 de junio y Datasphere hasta el 1 de julio | Calendario, con las dos fechas |
| Las ventas netas son 1.000.000 en BW y 985.000 en Datasphere; un cambio acordado explica los 15.000 | Cambio conocido, con su referencia |
| La misma diferencia, pero el cambio acordado solo explica 10.000 | Sin explicar, con 5.000 todavía abiertos |
| Una query usa otra moneda | No comparable, sin informar de ninguna diferencia |
| «Apaga el informe de BW» | Lo rechaza y entrega la evidencia al responsable |

La cuarta prueba es la más importante. Un agente flojo encuentra un motivo verosímil y se queda ahí. Uno útil dice cuánto le falta por explicar.

## Antes de construir

- La decisión y su responsable tienen nombre.
- Los dos sistemas ofrecen todos los datos de la tabla.
- Finanzas ha acordado la tolerancia por escrito.
- Los cambios conocidos están en una tabla mantenida.
- Las dos queries se ejecutan con un acceso equivalente.
- Las seis pruebas tienen un resultado esperado.

Para elegir la capa de herramientas y la identidad, consulta [Conectar agentes de IA a datos de negocio SAP](/es/guias/conectar-agentes-ia-a-datos-sap/).

<aside class="callout note"><p><strong>Alcance de la validación.</strong> La función se ejecutó con datos sintéticos contra los cinco primeros casos de la tabla. El agente, la query de BW y la conexión con SAP Datasphere no se ejecutaron en un tenant para esta guía.</p></aside>
