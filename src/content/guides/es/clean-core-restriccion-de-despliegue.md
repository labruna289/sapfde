---
title: Clean Core es más que una restricción de despliegue
description: Clean Core como estrategia que abarca extensiones, integración, datos, procesos, operación y gobierno. Los niveles A a D de SAP, cómo los comprueba ATC, qué cambia según la edición y un caso de modernización.
seoTitle: "SAP Clean Core: niveles A–D y extensibilidad"
seoDescription: "Entiende los niveles A–D de SAP Clean Core, las comprobaciones ATC, las diferencias entre ediciones y un ejemplo de modernización."
lang: es
slug: clean-core-restriccion-de-despliegue
translationKey: clean-core-deployment-constraint
status: published
date: 2026-12-09
updated: 2026-12-10
author: editor
topic: clean-core
readMinutes: 16
level: intermediate
technologies:
  - "Clean Core"
  - "ABAP Cloud"
  - "ATC"
  - "SAP BTP"
prerequisites:
  - "Idea básica de las extensiones de S/4HANA"
  - "SAP para ingenieros de software, o experiencia equivalente"
objectives:
  - "Explicar Clean Core como estrategia, no solo como una regla sobre dónde se ejecuta el código"
  - "Clasificar extensiones con los niveles A a D de SAP y saber cómo los informa ATC"
  - "Planificar la modernización del código propio existente sin tratar cada hallazgo como una prohibición"
references:
  - { title: "SAP News: ampliar SAP S/4HANA en la nube de la forma correcta (niveles clean core, agosto de 2025)", url: "https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/" }
  - { title: "SAP: Clean core extensibility for SAP S/4HANA Cloud (white paper)", url: "https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP Learning: buenas prácticas de extensibilidad clean core (niveles A a D)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/explaining-extensibility-model-best-practices_e290f382-800e-40ef-a203-85a13115f487" }
  - { title: "SAP Learning: consideraciones para Private Edition y on-premise (variantes de ATC)", url: "https://learning.sap.com/courses/practicing-clean-core-extensibility-for-sap-s-4hana-cloud/creating-tier-2-cloud-apis_a75bf2cd-815c-42bb-8d3b-2bba4931ecad" }
  - { title: "SAP Community: plataforma ABAP en S/4HANA Cloud Private Edition y S/4HANA 2025", url: "https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/abap-platform-in-sap-s-4hana-cloud-private-edition-and-sap-s-4hana-2025/ba-p/14289979" }
  - { title: "SAP en GitHub: Cloudification Repository (APIs liberadas y clásicas)", url: "https://github.com/SAP/abap-atc-cr-cv-s4hc" }
  - { title: "SAP Community: preguntas frecuentes sobre ABAP Cloud", url: "https://pages.community.sap.com/topics/abap/abap-cloud-faq" }
history:
  - date: 2026-12-10
    note: Nuevo título y reescrita. Presenta Clean Core como estrategia que abarca extensibilidad, integración, datos, procesos, operación y gobierno; añade las definiciones de nivel verificadas, el gobierno con ATC, las diferencias por edición, ejemplos y un caso de modernización. Quita la idea de que los niveles C y D están prohibidos.
  - date: 2026-12-09
    note: Primera publicación.
---

"Clean Core" suele llegar a los proyectos como una regla sobre el código: usa APIs liberadas, no modifiques objetos de SAP. Esa regla importa, y es la parte que un ingeniero se encuentra primero. Pero SAP y la mayoría de clientes usan el término para algo más amplio: mantener todo el sistema S/4HANA fácil de actualizar, integrar y operar, para poder adoptar nuevas capacidades estándar sin un proyecto previo para desenredar las antiguas.

## Las dimensiones de un core limpio

| Dimensión | Cómo se ve "limpio" | Qué falla si no |
| --- | --- | --- |
| Extensibilidad | La lógica propia usa APIs liberadas o clásicas y puntos de extensión liberados | Las actualizaciones rompen el código propio o exigen grandes pruebas |
| Estabilidad en actualizaciones | Cada actualización es un proyecto rutinario con un alcance de pruebas conocido | Las actualizaciones se aplazan y el sistema se queda atrás |
| Integración | Las interfaces usan APIs y eventos documentados, con responsable | Llamadas punto a punto a módulos de función internos que nadie mantiene |
| Datos | Los datos maestros están gobernados; las tablas propias están documentadas y tienen sentido | Duplicados, fuentes de verdad confusas, copias propias de datos de SAP |
| Procesos | Se usan los procesos estándar cuando encajan; las desviaciones son deliberadas | Configuración y código que recrean funciones estándar |
| Operación | Monitorización, jobs e interfaces conocidos y documentados | Fallos silenciosos, jobs batch sin dueño |
| Gobierno | Las reglas se comprueban automáticamente y las excepciones se registran | Reglas que existen en papel y se van desviando |
| Deuda técnica | Conocida, medida y reducida con un plan | Desconocida hasta que la próxima actualización la encuentra |

Un [SAP Forward Deployed Engineer](/es/guias/que-hace-un-sap-fde/) toca casi todas. Un servicio side-by-side con su propia base de datos es una decisión de integración y de datos, no solo de extensibilidad; un agente con permiso de escritura es una decisión de procesos y de gobierno.

## Los niveles clean core de SAP

En agosto de 2025, SAP evolucionó su anterior modelo de extensibilidad en tres niveles hacia cuatro niveles clean core. Resumido en palabras de SAP:

- **Nivel A**: extensiones que usan solo interfaces de SAP liberadas públicamente y estables, con contratos formales de estabilidad: ABAP Cloud con APIs liberadas en el stack, o SAP BTP side-by-side.
- **Nivel B**: extensiones que además usan las APIs y tecnologías clásicas de SAP, que SAP describe como bien definidas, documentadas y en general estables en las actualizaciones.
- **Nivel C**: extensiones que acceden a objetos internos de SAP. SAP las califica de parcialmente conformes, pensadas para dar flexibilidad en escenarios heredados, y tiene previsto un changelog de objetos SAP para ayudar a valorar el impacto de las actualizaciones.
- **Nivel D**: no recomendado, no se considera limpio: modificaciones, escritura en tablas de SAP, ampliaciones implícitas y otras técnicas expresamente desaconsejadas, con el mayor riesgo.

SAP evalúa cada extensión con una metodología estándar que mira cómo está construida, cuánto está desacoplada del core y lo fácil que es actualizarla. En la práctica, una sola técnica puede bajar el nivel de toda una extensión: una escritura directa en una tabla la deja en nivel D.

<aside class="callout note"><p><strong>No es una prohibición.</strong> SAP describe los niveles C y D en términos de riesgo, no de permiso. El nivel C es un estado legítimo y gobernado para código existente, y moverlo es un plan, no una urgencia. El nivel D es el que hay que evitar en trabajo nuevo y reducir en el antiguo. Qué permite cada cliente es decisión de su gobierno.</p></aside>

## Cómo se ven los niveles en el código

<aside class="note"><strong>API liberada</strong>, en ABAP, es un objeto de SAP (vista CDS, clase, BAdI, behaviour definition) con un contrato de liberación para un uso, por ejemplo el uso en ABAP Cloud. ADT muestra el estado de liberación en las propiedades del objeto y en el árbol Released Objects.</aside>

| Técnica | Nivel habitual | Notas |
| --- | --- | --- |
| Llamada remota desde SAP BTP a una API OData liberada (por ejemplo `API_BUSINESS_PARTNER`) | A | La página de la API en el Business Accelerator Hub muestra su estado |
| Código ABAP Cloud que lee una vista CDS liberada | A | Las vistas CDS liberadas sustituyen a las lecturas directas de tablas de SAP |
| Implementar un BAdI liberado en ABAP Cloud | A | En ABAP Cloud solo están disponibles los BAdIs liberados para ese uso |
| ABAP clásico que llama a una API clasificada como clásica en el Cloudification Repository (por ejemplo algunas BAPIs) | B | Comprueba la clasificación del objeto; no todas las BAPIs aparecen |
| ABAP clásico que lee una tabla interna de SAP o llama a un módulo de función no liberado | C | Síguelo con el changelog; planifica su sustitución |
| Modificación de código SAP, ampliación implícita o `UPDATE` sobre una tabla de SAP | D | El mayor riesgo en las actualizaciones |

Side-by-side y on-stack son nivel A los dos cuando usan interfaces liberadas. Elegir entre ellos depende del acoplamiento, el ciclo de vida y las transacciones, como se explica en [¿CAP o RAP?](/es/guias/cap-o-rap/); Clean Core no lo decide por ti.

## Cómo lo informa ATC

<aside class="note"><strong>ATC</strong> es el ABAP Test Cockpit, la herramienta que ejecuta comprobaciones estáticas sobre el código ABAP propio, durante el desarrollo y al liberar transportes.</aside>

El ABAP Test Cockpit es la herramienta de SAP para el gobierno de Clean Core a nivel de código. Para Private Edition y on-premise, el material de formación de SAP describe:

- la variante de comprobación `ABAP_CLOUD_READINESS`, para ver cuánto le falta a un código clásico para ser ABAP Cloud;
- una variante propia para los niveles clean core, basada en la comprobación **Usage of APIs**, que lee las clasificaciones de objetos del Cloudification Repository de SAP en GitHub. Las APIs liberadas no generan hallazgo; las clásicas generan un mensaje informativo; los objetos internos y las técnicas desaconsejadas generan hallazgos que tu gobierno tiene que gestionar;
- las exenciones de ATC, para dejar registrado, con un motivo, qué hallazgos aceptas por ahora.

La comprobación solo clasifica bien las APIs clásicas si la variante apunta al fichero de clasificación vigente. Trata la variante como configuración que hay que mantener, y revísala cuando SAP actualice el repositorio.

## Qué cambia según la edición

- **SAP S/4HANA Cloud Public Edition.** El ABAP propio es ABAP Cloud (developer extensibility) y extensibilidad key-user; las extensiones side-by-side usan APIs remotas liberadas. No hay ABAP clásico, así que en la práctica el código nuevo queda en nivel A.
- **SAP S/4HANA Cloud Private Edition y on-premise.** Existen los dos modelos de desarrollo. ABAP Cloud está disponible desde la versión 2022 y corresponde al nivel A; el ABAP clásico corresponde a los niveles B, C o D según lo que use. Qué objetos están liberados depende de la versión, así que una solución que funciona en 2025 puede necesitar otra API en 2022.
- **SAP ECC.** Los niveles se definieron para S/4HANA. Para clientes de ECC que preparan una conversión, las mismas ideas sirven para decidir qué código propio se lleva, se reescribe o se retira.

Comprueba la versión con la que trabajas antes de comprometer una técnica: la disponibilidad cambia entre ediciones y versiones, y el propio material de SAP dice que no se garantiza la paridad completa.

## Un caso de modernización

Todo en este caso está inventado para la guía.

**Punto de partida.** Un fabricante con S/4HANA Private Edition tiene unos 400 objetos propios heredados de su conversión desde ECC. Un report propio lee directamente las tablas de compras de SAP y escribe un estado en una tabla Z; un user exit modifica el pricing; tres interfaces llaman por RFC a módulos de función no liberados.

**Medir.** El equipo ejecuta ATC con la variante clean core en todos los paquetes propios y la variante de readiness en los que más cambian, y usa el análisis de código propio de SAP para ver qué objetos se usan de verdad en producción. Los objetos sin uso son la deuda más barata de eliminar.

**Decidir objeto a objeto, no sistema a sistema.**

- Objetos sin uso: se retiran tras la conformidad del responsable de negocio.
- El report: sus lecturas de tablas se sustituyen por vistas CDS liberadas donde existan en esa versión; la tabla Z se queda, porque son datos propios del cliente. Resultado: nivel A si todas las lecturas son liberadas; si no, B o C con la exención registrada.
- La modificación del pricing: buscar un BAdI liberado o una opción de configuración que cubra la necesidad. Si no existe ninguna, se mantiene como excepción documentada de nivel D, con responsable y un paso de prueba en cada actualización, y se comunica el hueco a SAP.
- Las interfaces RFC: se sustituyen por APIs o eventos liberados donde existan; si no, cada llamada se encapsula en un único sitio para que cambiarla más adelante solo toque una clase.

**Gobernar a partir de ahora.** El código nuevo va en software components de ABAP Cloud o side-by-side. ATC se ejecuta al liberar transportes, y cada exención tiene un motivo y una fecha de revisión.

**Contarlo con honestidad.** Sigue el número de hallazgos por nivel a lo largo del tiempo y el esfuerzo de pruebas de la siguiente actualización. No prometas un porcentaje de reducción antes de haber medido.

## Cómo defenderlo ante el cliente

Te encontrarás presión para "añadir un campo a la tabla y ya" o "cambiar el programa estándar y ya". Tres argumentos suelen funcionar:

1. **Coste de actualizar.** El código de nivel C y D es el que se rompe o hay que volver a probar en cada actualización. Alguien lo paga cada vez.
2. **Propiedad.** Cuando te vayas, ¿quién mantiene una modificación? Un punto de extensión liberado o un servicio side-by-side tienen un responsable claro y su propio despliegue.
3. **Adopción.** Las nuevas capacidades de SAP se adoptan mejor en un sistema cuyo código propio está identificado y desacoplado.

Deja la decisión por escrito: la opción, su nivel, por qué y qué te haría reconsiderarla. Las decisiones de Clean Core son decisiones de arquitectura.

## Antes de entregar

- Cada objeto de SAP que llamas está liberado o clasificado para el uso que le das, en la versión del cliente.
- Nada escribe directamente en tablas de SAP.
- Sabes decir en qué nivel está tu extensión, por qué y cómo lo informa ATC.
- Cada excepción tiene responsable y fecha de revisión.
