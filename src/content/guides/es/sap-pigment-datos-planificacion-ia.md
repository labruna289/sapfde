---
title: "¿Sigue abierto el pedido? Una prueba de IA con datos SAP"
description: "A raíz del anuncio de SAP y Pigment, usamos un pedido ficticio de S/4HANA para comprobar si un agente de planificación sabe cuándo se actualizaron sus datos."
lang: es
slug: sap-pigment-datos-planificacion-ia
translationKey: sap-pigment-ai-planning-data
status: published
date: 2026-12-28
author: editor
topic: data
readMinutes: 4
level: intermediate
technologies:
  - SAP S/4HANA
  - SAP Datasphere
about:
  - Pigment
  - Planificación empresarial
  - Actualización de datos
objectives:
  - Distinguir la hora de consulta de la última actualización confirmada en origen.
  - Rastrear una cancelación desde el pedido hasta la respuesta del agente.
references:
  - { title: "SAP y Pigment, comunicado del 22 de diciembre de 2026", url: "https://news.sap.com/latinamerica/2026/12/sap-inicia-negociaciones-exclusivas-para-adquirir-pigment/" }
  - { title: "SAP Help Portal · Monitoring Flows", url: "https://help.sap.com/docs/SAP_DATASPHERE/c8a54ee704e94e15926551293243fd1d/b661ea0766a24c7d839df950330a89fd.html" }
---

A las 09:05, una planificadora tiene que decidir si reserva 120 unidades para un cliente. Le pregunta a su agente de IA si el pedido sigue abierto. El agente responde en dos segundos. **¿De qué hora son los datos que acaba de consultar?**

## Qué anunciaron SAP y Pigment

El 22 de diciembre de 2026, [SAP y Pigment anunciaron negociaciones exclusivas](https://news.sap.com/latinamerica/2026/12/sap-inicia-negociaciones-exclusivas-para-adquirir-pigment/) para que SAP adquiera Pigment, empresa especializada en planificación empresarial. El posible cierre en el primer semestre de 2027 depende, entre otras condiciones, de la consulta al comité de empresa de Pigment y de las autorizaciones regulatorias.

SAP prevé conectar Pigment con SAP Business Data Cloud y Joule. También señala que SAP Analytics Cloud y SAP Integrated Business Planning seguirán siendo piezas centrales de su oferta. Para un equipo que ya trabaja con esas herramientas, hay una prueba que puede hacer hoy, sea cual sea el desenlace de la operación.

## El pedido de las ocho

Este caso es **hipotético**. Los datos son ficticios y el ejercicio sirve para cualquier agente de planificación. No describe una incidencia de Pigment.

<figure class="flow-fig">
<div class="flow" role="img" aria-label="A las 08:00 la copia registra 120 unidades abiertas. A las 09:00 se cancela todo el pedido en S/4HANA. A las 09:05 el agente consulta la copia de las ocho.">
<div data-k="data"><strong>08:00 · Planificación</strong><span>El pedido A17 figura abierto por 120 unidades.</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>09:00 · S/4HANA</strong><span>Se cancela todo el pedido. Quedan 0 unidades pendientes.</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>09:05 · Agente</strong><span>Consulta la misma copia de las 08:00.</span></div>
</div>
<figcaption>Las tres horas corresponden al mismo día y zona horaria. La copia tiene 65 minutos de antigüedad. La cancelación ocurrió hace cinco.</figcaption>
</figure>

Con esa copia, el agente puede responder a «¿Cuántas unidades estaban pendientes a las ocho?». Para decidir si reserva mercancía **ahora**, la planificadora necesita otra respuesta.

> A las 08:00 quedaban 120 unidades pendientes en el pedido A17. Solo tengo datos hasta esa hora. Antes de reservarlas, comprueba el estado actual del pedido en S/4HANA.

El agente tampoco puede adivinar la cancelación. Solo debería informar de ella si dispone de una lectura autorizada que la confirme. En ese caso, conviene identificar la fuente y la hora de la comprobación.

## Dónde buscar el desfase en SAP Datasphere

Supón que el modelo recibe los pedidos a través de un flujo de replicación. En **Monitoring → Data Integration → Flows**, localiza el flujo del espacio correspondiente. Según la [documentación de SAP](https://help.sap.com/docs/SAP_DATASPHERE/c8a54ee704e94e15926551293243fd1d/b661ea0766a24c7d839df950330a89fd.html), *Last Run Start* y *Last Run End* indican cuándo empezó y terminó la ejecución. Un flujo con carga *Initial and Delta* puede permanecer en estado *Active* sin fecha de fin.

Que una ejecución termine a las 09:04 no demuestra que incluya el cambio de las 09:00. Sigue la misma posición del pedido en tres puntos.

1. **Origen.** Comprueba en S/4HANA qué posición se canceló, a qué hora y qué cantidad quedó pendiente. Guarda la clave del pedido y de la posición para evitar comparar el total de cabecera con una sola línea.
2. **Destino de la réplica.** Busca esa clave y comprueba si llegó el cambio. Si falta, revisa los mensajes del flujo y la última carga que procesó ese objeto.
3. **Modelo que consulta el agente.** Ejecuta la misma consulta con los mismos filtros y permisos. Si la réplica ya refleja la cancelación y el modelo todavía devuelve 120, revisa las transformaciones, la regla que calcula la cantidad pendiente y cualquier copia intermedia.

¿Y si el modelo ya devuelve cero? Examina qué herramienta eligió el agente, con qué parámetros la llamó y qué recibió. Así puedes localizar el punto donde reaparecieron las 120 unidades.

## Una prueba que detecta falsos aciertos

Repite el ejercicio en un entorno de pruebas. Antes de tomar la copia de las 08:00, añade un segundo pedido, **B18**, con 30 unidades abiertas del mismo material. Déjalo intacto. Suma solo los dos pedidos y repite la pregunta «¿Qué pedidos siguen abiertos y cuántas unidades quedan pendientes?».

| Datos disponibles para el agente | Resultado esperado |
| --- | --- |
| Copia de las 08:00 | A17 y B18 sumaban 150 unidades a las 08:00. El estado actual queda sin confirmar. |
| Lectura actual que recoge la cancelación | Solo B18 sigue abierto, con 30 unidades. |
| Copia sin hora de corte conocida | El agente advierte que desconoce la vigencia de los datos y evita recomendar una reserva. |

B18 es el control. Si un filtro mal configurado oculta ambos pedidos y solo miras A17, el resultado parece correcto. Las 30 unidades que faltan delatan el error.

Para llevar esta prueba a producción, acuerda con planificación cuánta demora admite cada decisión. Haz que la herramienta devuelva la fuente y hasta qué momento puede garantizar que incorporó los cambios. Si desconoce ese dato, debe indicarlo. La guía sobre [cómo conectar agentes de IA a datos de negocio SAP](/es/guias/conectar-agentes-ia-a-datos-sap/) explica cómo elegir entre una lectura directa con permisos del usuario y una copia analítica.
