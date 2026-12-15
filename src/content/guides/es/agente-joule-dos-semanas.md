---
title: "Tu primer agente de SAP Joule: guía práctica de implementación"
description: Arquitectura, requisitos, configuración de Joule Studio, acciones y herramientas, grounding, seguridad, aprobación humana, evaluación, despliegue y monitorización de un primer agente Joule, con lo que aún hay que probar en tu tenant.
seoTitle: "Cómo crear tu primer agente SAP Joule"
seoDescription: "Diseña tu primer agente SAP Joule: arquitectura, herramientas, autorización, aprobación humana, pruebas y despliegue según tu entorno."
lang: es
slug: agente-joule-dos-semanas
translationKey: joule-agent-two-weeks
status: published
date: 2026-12-09
updated: 2026-12-15
author: editor
topic: agents
featured: true
readMinutes: 18
level: intermediate
technologies:
  - "Joule Studio"
  - "SAP Build"
  - "SAP Build Process Automation"
  - "S/4HANA APIs"
prerequisites:
  - "Una global account de SAP BTP con entitlements de Joule y SAP Build"
  - "Un problema de negocio acotado y un responsable de negocio para él"
  - "Contexto sobre el puesto de FDE, por ejemplo de “¿Qué hace realmente un SAP Forward Deployed Engineer?”"
objectives:
  - "Saber de qué productos, suscripciones e identidad depende un agente Joule"
  - "Construir un primer agente con herramientas de lectura y luego una acción con aprobación humana"
  - "Evaluarlo, desplegarlo y monitorizarlo, y saber qué partes validar en tu propio tenant"
references:
  - { title: "SAP News: SAP TechEd 2026 — Joule Studio updates (October 2026)", url: "https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/" }
  - { title: "SAP Developers: crear un agente Joule en Joule Studio (tutorial)", url: "https://developers.sap.com/tutorials/joulestudio-agent-create.html" }
  - { title: "SAP Learning: requisitos para tu primer diseño en Joule Studio", url: "https://learning.sap.com/courses/introducing-joule-studio-in-sap-build/launching-your-first-design-in-joule-studio" }
  - { title: "SAP Architecture Center: ampliar Joule con Joule Studio", url: "https://architecture.learning.sap.com/docs/ref-arch/ff07b1" }
  - { title: "SAP Learning: requisitos técnicos y arquitectura de Joule", url: "https://learning.sap.com/courses/introducing-joule/identifying-technical-prerequisites-and-architecture" }
  - { title: "SAP News: el nuevo Joule Studio (Sapphire, mayo de 2026)", url: "https://news.sap.com/2026/05/new-joule-studio-enterprise-scale-agentic-development/" }
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
  - { title: "SAP Business Accelerator Hub: API Business Partner (A2X)", url: "https://api.sap.com/api/API_BUSINESS_PARTNER" }
history:
  - date: 2026-12-15
    note: Aclarado el alcance de la edición clásica y actualizadas las condiciones anunciadas en TechEd.
  - date: 2026-12-10
    note: Nuevo título y reescrita como guía de implementación. Añade arquitectura, productos y suscripciones, configuración, conectividad, acciones, grounding, seguridad, aprobación humana, evaluación, despliegue, monitorización y limitaciones. El plan de dos semanas pasa a presentarse como una estimación.
  - date: 2026-12-09
    note: Primera publicación.
---

Esta guía te lleva de una subaccount de SAP BTP vacía a un primer agente Joule que responde a una pregunta de negocio con datos en vivo y, si el negocio lo quiere, propone un cambio que aprueba una persona. Sigue la configuración y el tutorial que documenta SAP; donde algo depende de tu tenant, tu edición o tu contrato, lo dice.

<aside class="callout warning"><p><strong>Dos productos llamados Joule Studio.</strong> Los pasos de esta guía siguen <em>Joule Studio en SAP Build</em>, que la documentación de SAP llama ahora edición clásica. En Sapphire, en mayo de 2026, SAP anunció un nuevo Joule Studio con runtime gestionado, frameworks pro-code y un entorno n8n integrado; el anuncio no da fechas de disponibilidad general para esas capacidades. Comprueba cuál tiene tu tenant antes de planificar.</p></aside>

## La arquitectura

<figure class="flow-fig">
<div class="flow" role="img" aria-label="Usuario en Joule, luego un agente Joule en Joule Studio, luego Joule skills y acciones, luego una destination de BTP, luego la API de S/4HANA">
<div><strong>Usuario</strong><span>Pregunta en Joule, en un launchpad de Fiori o en SAP Build Work Zone</span></div>
<i aria-hidden="true">→</i>
<div data-k="ai"><strong>Agente Joule</strong><span>Expertise, instrucciones, ajustes del modelo, herramientas</span></div>
<i aria-hidden="true">→</i>
<div data-k="build"><strong>Joule skills y acciones</strong><span>Llamadas tipadas que el agente puede elegir; se construyen en SAP Build</span></div>
<i aria-hidden="true">→</i>
<div data-k="int"><strong>Destination</strong><span>Conectividad de BTP, credenciales, principal propagation</span></div>
<i aria-hidden="true">→</i>
<div data-k="core"><strong>API de S/4HANA</strong><span>API OData liberada, communication arrangement</span></div>
</div>
<figcaption>El agente nunca habla directamente con S/4HANA. Llama a herramientas, y cada herramienta llega al sistema por una destination que controlas tú.</figcaption>
</figure>

Un agente de Joule Studio tiene un resumen de expertise, instrucciones, contexto adicional, ajustes del modelo y una lista de herramientas. En el tutorial de SAP, las herramientas son Joule skills: funciones pequeñas y tipadas, construidas en SAP Build, que llaman a una acción; y una acción envuelve una operación de API a través de una destination de BTP. El agente decide qué herramienta llamar; la herramienta decide exactamente qué llamada a la API se hace. Esa separación es lo que permite probar y gobernar el agente.

## Productos y suscripciones

El material de formación de SAP para Joule Studio enumera estos requisitos:

- **SAP Build** suscrito con el plan de servicio `build_default`, en una subaccount que tenga también **SAP Build Process Automation**. La base de conocimiento de SAP recoge un error al crear la formation con otro plan, así que compruébalo lo primero.
- **Joule** suscrito.
- **SAP Cloud Identity Services**: confianza entre Joule y el tenant de Identity Authentication, y los atributos de usuario que Joule necesita del directorio de identidades.

Los requisitos de Joule añaden restricciones que conviene conocer antes de diseñar: una suscripción de Joule se integra con un solo tenant de producto SAP, Joule y SAP Build Work Zone tienen que estar en la misma subaccount, y los dominios de Identity Authentication tienen que coincidir entre el producto SAP y la subaccount.

<aside class="callout note"><p><strong>Licencias y entitlements.</strong> A qué tiene derecho tu cliente depende de su contrato: Joule, SAP Build, AI units y cualquier consumo de runtime. SAP anunció en mayo acceso gratuito al diseño hasta finales de 2026, con límites de uso razonable. En <a href="https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/">TechEd de octubre de 2026</a>, anunció además una promoción de despliegue y ejecución de agentes personalizados en el runtime gestionado de Joule Studio hasta diciembre de 2026, solo para clientes seleccionados. No es una garantía de gratuidad general ni de acceso a todas las funciones. No estimes costes a partir de blogs; pide las condiciones vigentes al equipo de cuenta de SAP del cliente y deja la respuesta por escrito.</p></aside>

## Antes de construir: cierra cuatro cosas por escrito

1. **Una pregunta o tarea.** "Explica por qué está bloqueada esta factura de proveedor y propone la solución" es un buen primer agente. "Ayudar a finanzas" no.
2. **Qué puede leer.** Qué APIs, qué sociedades, qué documentos.
3. **Qué puede cambiar, si algo.** Para un primer agente la respuesta suele ser nada, o una acción con aprobación.
4. **Quién es su responsable** cuando te vayas, con nombre y apellidos.

## Configurar Joule Studio

El orden importa, porque cada paso depende del anterior. La misión de SAP Discovery Center "Set up Joule Studio for a BTP enterprise account" lo recorre; a grandes rasgos:

1. Añade a la subaccount los entitlements de SAP Build (`build_default`), SAP Build Process Automation y Joule.
2. Establece la confianza con tu tenant de Identity Authentication y configura los atributos de usuario.
3. Suscríbete a Joule y ejecuta el booster de Joule para crear la formation con SAP Build Process Automation.
4. Asigna las role collections de SAP Build y de Joule a quienes vayan a construir agentes.
5. Abre SAP Build. En el Lobby, entra en **Control Tower**, luego en **Environments**, y elige **Activate Private Environment**. Ahí pruebas los agentes antes de desplegarlos en un entorno compartido.

<aside class="callout warning"><p><strong>Hay que validarlo en tu tenant.</strong> Los nombres de las role collections, los pasos exactos del booster y las pantallas cambian según la versión y la región. Sigue la misión y las páginas de ayuda vigentes; este esquema es un mapa, no un guion.</p></aside>

## Conectividad y APIs

<aside class="note"><strong>Destination</strong> es un objeto de configuración de BTP que guarda una URL de destino y cómo autenticarse en ella. Las herramientas la referencian por nombre, así que las credenciales nunca están en el agente.</aside>

1. En S/4HANA, expón la API con el **communication arrangement** adecuado (en S/4HANA Cloud Public Edition) o la configuración técnica equivalente en Private Edition u on-premise, con un usuario técnico o principal propagation. Para leer Business Partners en S/4HANA Cloud, la API es `API_BUSINESS_PARTNER` en el Business Accelerator Hub.
2. En el cockpit de BTP, en **Connectivity → Destinations**, crea la destination y elige **Check Connection**. Para un sistema on-premise, esto pasa por el Cloud Connector.
3. En SAP Build, abre **Control Tower → Destinations**, elige **Add**, selecciona la destination y hazla disponible para los entornos que la necesiten.

Prueba primero la API fuera del agente, con un cliente REST o un script pequeño, y mira los datos que devuelve. Un agente no puede arreglar una API lenta o equivocada.

## Acciones y herramientas

<aside class="note"><strong>Acción</strong> en SAP Build es un envoltorio reutilizable y tipado de una operación de API, creado a partir de su especificación. Una <strong>Joule skill</strong> es un flujo pequeño que Joule puede llamar, con entradas y salidas definidas; las skills llaman a acciones.</aside>

1. Crea un proyecto de acciones a partir de la especificación de la API (por ejemplo, desde el Business Accelerator Hub), quédate solo con las operaciones que necesitas y elige los campos que expones. Menos campos, menos formas de que el agente malinterprete los datos.
2. Publica el proyecto de acciones.
3. Crea una Joule skill por tarea: "obtener las facturas bloqueadas de un proveedor", "obtener las condiciones de pago de un business partner". Dale a cada skill una descripción precisa y entradas tipadas. El agente elige las herramientas por su descripción.
4. Crea el agente: en el proyecto, **Create → Joule Agent**. Rellena **Expertise**, **Instructions** y **Additional Context**. En **Tools**, elige **Add Tool → Joule Skill**, selecciona las skills y guarda.

Escribe las instrucciones como para un compañero nuevo y cuidadoso: qué comprobar primero, qué hacer si faltan datos, cuándo negarse y el formato de la respuesta. Que se puedan leer en un minuto.

## Grounding

Las respuestas del agente se basan en lo que devuelven sus herramientas. Para documentos (políticas, contratos, manuales), Joule ofrece document grounding, que el tutorial de SAP deja fuera porque necesita SAP AI Core y configuración adicional. Si tu primer agente necesita documentos, planifica esa configuración aparte y prueba la calidad de la recuperación por separado antes de conectarla al agente.

## Autenticación y autorización

- **¿Quién es el usuario?** Joule autentica a los usuarios con Identity Authentication. Decide si la llamada a la API se hace como ese usuario (principal propagation) o como un usuario técnico. Con principal propagation siguen valiendo las autorizaciones de S/4HANA; con un usuario técnico, el agente ve lo que vea ese usuario, para todo el mundo.
- **¿Qué puede hacer el usuario técnico?** Si usas uno, dale roles de solo lectura exactamente para las APIs que llaman las herramientas.
- **¿Quién puede usar el agente?** Restringe el acceso con las role collections de Joule y del agente, y mantén pequeño el grupo piloto.

## Aprobación humana

En cualquier herramienta que cambie datos, pon a una persona delante de la escritura. Diséñalo para que el agente proponga el cambio con los datos que ha usado, una persona con nombre lo confirme y entonces se ejecute la acción. Los tutoriales y plantillas de SAP mantienen este patrón para escribir en S/4HANA.

<aside class="callout warning"><p><strong>Hay que validarlo en tu tenant.</strong> Cómo se presenta la confirmación (dentro de la conversación de Joule o como tarea en SAP Build Process Automation) depende de la edición y la versión de Joule Studio. Monta una prueba pequeña del paso de aprobación antes de diseñar el resto alrededor.</p></aside>

## Errores

Prepárate para los fallos que verás la primera semana:

- **Errores de la API.** 401 y 403 suelen ser la destination o los roles del usuario técnico; 404, una ruta equivocada o un communication arrangement que falta; los timeouts, conjuntos de resultados demasiado grandes. Haz que cada skill devuelva un mensaje claro que el agente pueda transmitir, no un stack trace.
- **Datos vacíos o incompletos.** Dile al agente, en las instrucciones, qué responder cuando una herramienta no devuelve nada.
- **Herramienta equivocada.** Casi siempre, una descripción vaga. Arregla la descripción antes de añadir instrucciones.

## Evaluación y pruebas

1. Reúne entre 20 y 30 preguntas reales de los usuarios de negocio, con las respuestas que aceptarían. Esa lista es tu conjunto de evaluación.
2. Elige **Test** en el editor del agente, selecciona tu entorno privado y la destination, y lanza cada pregunta. Despliega el **Timeline** para ver qué skills se llamaron y con qué entradas y salidas.
3. Anota en cada pregunta: herramienta correcta, datos correctos, respuesta aceptable. Corrige las instrucciones y las descripciones de las herramientas, no las preguntas.
4. Repite el conjunto completo después de cada cambio. Cambios pequeños en las instrucciones tienen efectos grandes.
5. Prueba con dos o tres usuarios reales en su trabajo real. Obsérvalos; no les hagas una demo.

El nivel para aprobar lo decide el responsable de negocio, y se acuerda antes de empezar, no después de ver los resultados.

## Despliegue y monitorización

Después de probar en el entorno privado, despliega el agente en un entorno compartido. Antes:

- Asegúrate de que la destination existe en el entorno de destino y apunta al sistema correcto.
- Deja por escrito cómo apagar el agente.
- Decide quién revisa el uso y los fallos, y con qué frecuencia. La monitorización de SAP Build muestra las ejecuciones de skills y procesos; S/4HANA registra las llamadas a la API. Revisa las dos las primeras semanas.

<aside class="callout warning"><p><strong>Hay que validarlo en tu tenant.</strong> El tutorial de SAP dice que, tras probar en privado, puedes desplegar en un entorno compartido, pero no da los pasos, y las opciones de monitorización cambian entre el Joule Studio clásico y el nuevo. Confirma las dos cosas en tu tenant antes de comprometer una fecha de puesta en producción.</p></aside>

## Limitaciones que hay que tener en cuenta

- **Volumen de datos.** Las APIs estándar funcionan bien con un registro o una lista filtrada. Un agente que recorre miles de registros puede cargar el sistema y el modelo. Diseña las preguntas para que el agente trabaje con conjuntos pequeños y filtrados.
- **No determinismo.** La misma pregunta puede producir otra secuencia de herramientas. Por eso el conjunto de evaluación se vuelve a pasar tras cada cambio.
- **El producto cambia.** Esta área cambia cada pocos meses. Vuelve a revisar la documentación antes de cada agente nuevo.
- **Sin responsable no hay agente.** Un agente sin dueño se apaga a la primera respuesta equivocada.

## Cuánto se tarda

Como estimación aproximada, con las suscripciones, la identidad y el acceso a las APIs ya resueltos, un primer agente de solo lectura con unas pocas skills lleva unas dos semanas de trabajo concentrado, y una acción con aprobación añade unos días. La preparación previa varía más que la construcción: entitlements, confianza de identidad y communication arrangements pasan por el calendario de otros equipos. Pídelos el primer día.

## Terminado significa

- El conjunto de evaluación pasa al nivel que acordó el responsable de negocio.
- Toda escritura pasa por una persona.
- Alguien que no eres tú puede explicar qué hace el agente, a qué llega y cómo pararlo.

Para diseñar una capa de servicios que mantenga la lógica de negocio y la autorización fuera del agente, compara [SAP CAP y RAP](/es/guias/cap-o-rap/). Para el contexto de entrega, consulta [qué hace un SAP Forward Deployed Engineer](/es/guias/que-hace-un-sap-fde/).
