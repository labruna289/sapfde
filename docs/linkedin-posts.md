# LinkedIn posts for the published guides

The English posts are also in `social/linkedin-queue.json`, which the LinkedIn workflow publishes after approval (see CLAUDE.md). The queue's post text has no link line: the link goes in the post's link card.

One post per published guide (11), in English and Spanish. Post the English one from your profile and the Spanish one a few days later, or only the language your network reads.

- The links carry `utm_source=linkedin&utm_medium=social&utm_campaign=guides`, so GA4 shows these visits as LinkedIn under *Traffic acquisition*. The canonical URL does not change, so search is not affected.
- LinkedIn shows the guide's own image and title under the post.
- Post one or two a week, not all at once. The proposed schedule is Tuesday and Thursday morning; use your own analytics to evaluate timing.
- Reply to relevant comments and use your own analytics to evaluate posting times and engagement.

---

## 1. What Does a SAP Forward Deployed Engineer Actually Do?

**EN**

SAP and its partners advertise Forward Deployed Engineer roles, but the title means different things at different companies.

This guide draws on SAP's own postings to explain the role:
- how it differs from a functional consultant, a solution architect and a software engineer
- how an engagement runs from discovery to handover
- a synthetic case: invoice exceptions, with a CAP service reading a remote S/4HANA API

https://sapfde.com/guides/what-an-sap-fde-does/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

SAP y sus partners publican ofertas para Forward Deployed Engineers, pero el título no significa lo mismo en todas las empresas.

Esta guía explica el puesto a partir de las ofertas de la propia SAP:
- en qué se diferencia de un consultor funcional, un arquitecto de soluciones y un ingeniero de software
- cómo avanza un proyecto desde el discovery hasta el traspaso
- un caso sintético: excepciones de facturas, con un servicio CAP que lee una API remota de S/4HANA

https://sapfde.com/es/guias/que-hace-un-sap-fde/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 2. Do you need an FDE?

**EN**

"We have an SAP problem" is not a reason to hire a Forward Deployed Engineer.

An FDE makes sense when someone has to build working software inside your landscape and own it until handover. This guide is for managers and partner leads:
- where an FDE fits, and where a consultant or an architect is the better call
- team shapes and who is responsible for what
- the acceptance criteria to agree before anyone starts, and what an FDE cannot fix

https://sapfde.com/guides/do-you-need-an-fde/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

"Tenemos un problema con SAP" no es motivo para contratar a un Forward Deployed Engineer.

Un FDE tiene sentido cuando alguien tiene que construir software que funcione dentro de tu landscape y hacerse cargo de él hasta el traspaso. Esta guía es para responsables de equipo y de partner:
- dónde encaja un FDE y dónde es mejor un consultor o un arquitecto
- formas de equipo y quién responde de qué
- los criterios de aceptación que hay que acordar antes de empezar, y lo que un FDE no puede arreglar

https://sapfde.com/es/guias/necesitas-un-fde/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 3. Consultant to FDE in 90 days

**EN**

If you are an SAP consultant thinking about the move to engineering: 90 days will not guarantee a job, but it is enough to build something you can show and explain.

The plan:
- about an hour a day on weekdays, a longer session at the weekend
- a shared core first, then a path for each starting profile: functional, ABAP, BW, analytics, BTP, architect or software engineer
- what to keep from your current role, and the signs you are on track

https://sapfde.com/guides/consultant-to-fde-in-90-days/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

Si eres consultor SAP y te planteas pasar a ingeniería: 90 días no te garantizan un puesto, pero bastan para construir algo que puedas enseñar y explicar.

El plan:
- una hora al día entre semana y una sesión más larga el fin de semana
- primero una base común y luego una ruta para cada perfil de partida: funcional, ABAP, BW, analítica, BTP, arquitecto o ingeniero de software
- qué conservar de tu puesto actual y cómo saber si vas bien

https://sapfde.com/es/guias/de-consultor-a-fde-en-90-dias/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 4. Clean core is more than a deployment constraint

**EN**

Clean core often reaches SAP projects as a rule about code: released APIs only, no modifications. That part matters, but it is not the whole idea.

The guide covers:
- the dimensions of a clean core beyond code
- SAP's clean core levels and what each one looks like in code
- how ATC reports it, and how to argue it with the customer

https://sapfde.com/guides/clean-core-deployment-constraint/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

El Clean Core suele llegar a los proyectos SAP como una regla sobre el código: solo APIs liberadas, nada de modificaciones. Esa parte importa, pero no es toda la idea.

La guía explica:
- las dimensiones de un Clean Core más allá del código
- los niveles de Clean Core de SAP y cómo se ve cada uno en el código
- cómo lo informa ATC y cómo defenderlo ante el cliente

https://sapfde.com/es/guias/clean-core-restriccion-de-despliegue/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 5. CAP or RAP?

**EN**

"CAP or RAP?" sounds like one question. It is six: programming model, language, runtime, where the code runs, how it talks to the business system, and where the transaction ends.

Answering only one of them can lead to incorrect architecture decisions. The guide separates them, corrects common claims, compares four options, and builds the same small requirement twice so you can compare the code. The CAP example was tested; the RAP example is illustrative.

https://sapfde.com/guides/cap-or-rap/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

"¿CAP o RAP?" parece una pregunta, pero son seis: modelo de programación, lenguaje, runtime, dónde corre el código, cómo habla con el sistema de negocio y dónde termina la transacción.

Responder solo a una puede conducir a decisiones de arquitectura incorrectas. La guía las separa, corrige afirmaciones habituales, compara cuatro opciones y construye el mismo requisito dos veces para que compares el código. El ejemplo de CAP se ha probado; el de RAP es ilustrativo.

https://sapfde.com/es/guias/cap-o-rap/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 6. Building your first SAP Joule agent

**EN**

From an empty SAP BTP subaccount to a first Joule agent that answers one business question with live data.

The guide follows SAP's documented setup and is explicit about what depends on your tenant, edition or contract:
- products and subscriptions you need
- connectivity, actions and grounding
- authorisation, human approval, evaluation and monitoring

https://sapfde.com/guides/joule-agent-two-weeks/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

De una subaccount de SAP BTP vacía a un primer agente de Joule que responde a una pregunta de negocio con datos reales.

La guía sigue la configuración que documenta SAP y dice claramente qué depende de tu tenant, edición o contrato:
- productos y suscripciones que necesitas
- conectividad, acciones y grounding
- autorización, aprobación humana, evaluación y monitorización

https://sapfde.com/es/guias/agente-joule-dos-semanas/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 7. SAP for software engineers

**EN**

If you build web services and just joined an SAP project, most of the confusion comes from a handful of ideas nobody explains.

This guide maps them to things you already know: business processes, ECC vs S/4HANA, CDS, OLTP vs analytics, how you talk to the system, landscapes and transports, and the people you will meet. It ends with a first API call.

https://sapfde.com/guides/sap-for-software-engineers/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

Si construyes servicios web y acabas de entrar en un proyecto SAP, casi toda la confusión viene de unas pocas ideas que nadie explica.

Esta guía las conecta con lo que ya conoces: procesos de negocio, ECC frente a S/4HANA, CDS, OLTP frente a analítica, cómo hablar con el sistema, landscapes y transportes, y la gente con la que vas a trabajar. Termina con una primera llamada a una API.

https://sapfde.com/es/guias/sap-para-ingenieros-de-software/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 8. SAP's FDE program

**EN**

What does SAP's FDE program actually refer to? There is no single program you sign up for.

In 2026 the term covers three different things:
- SAP's own forward deployed engineering teams in Industry AI
- partner programs run with SAP, such as Accenture's
- consultancies that sell "FDE" as a service name

The guide separates them, says what SAP has published and what it has not, and covers the skills and portfolio that matter if you want in.

https://sapfde.com/guides/sap-fde-program/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

¿A qué se refiere realmente el programa FDE de SAP? No hay un único programa al que apuntarse.

En 2026 el término cubre tres cosas distintas:
- los equipos de forward deployed engineering de la propia SAP en Industry AI
- programas de partners con SAP, como el de Accenture
- consultoras que venden "FDE" como nombre de servicio

La guía las separa, cuenta qué ha publicado SAP y qué no, y explica qué habilidades y qué portfolio cuentan si quieres entrar.

https://sapfde.com/es/guias/programa-fde-de-sap/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 9. Building a CAP app from scratch

**EN**

A small but complete CAP app: employees create purchase requests, submit them, and an approver approves them.

It covers what every real CAP app needs:
- data model and service
- authorisation and business rules in handlers
- tests that run, and the step to SAP BTP

Every command was run, and the example in the repo has seven passing tests.

https://sapfde.com/guides/building-a-cap-app-from-scratch/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

Una app CAP pequeña pero completa: los empleados crean solicitudes de compra, las envían y un aprobador las aprueba.

Cubre lo que necesita cualquier app CAP real:
- modelo de datos y servicio
- autorización y reglas de negocio en los handlers
- tests que se ejecutan y el paso a SAP BTP

Todos los comandos se han ejecutado, y el ejemplo del repositorio tiene siete tests que pasan.

https://sapfde.com/es/guias/crear-una-app-cap-desde-cero/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 10. Analytical queries with ABAP CDS

**EN**

S/4HANA can answer many analytical questions on its own transactional data, without copying it to a warehouse first.

The mechanism is a stack of ABAP CDS views. This guide builds it on synthetic tables:
- a dimension for master data
- a cube for facts and measures
- an analytical query on top, with access control and how to consume it

The CDS example is illustrative and has not been activated in an ABAP system.

https://sapfde.com/guides/cds-analytical-queries/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

S/4HANA puede responder muchas preguntas analíticas sobre sus propios datos transaccionales, sin copiarlos antes a un data warehouse.

El mecanismo es una pila de vistas ABAP CDS. Esta guía la construye sobre tablas sintéticas:
- una dimensión para los datos maestros
- un cubo para hechos y medidas
- una query analítica encima, con control de acceso y cómo consumirla

El ejemplo CDS es ilustrativo y no se ha activado en un sistema ABAP.

https://sapfde.com/es/guias/queries-analiticas-cds/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

---

## 11. Connecting AI agents to SAP business data

**EN**

Whether an agent can call an SAP API is the easy question. The hard ones are which API, as whom, on how much data, and what happens when it gets something wrong.

The guide compares four ways in: released APIs as tools, a service layer you own, Joule skills, and analytical or replicated data. It then covers identity, reading and writing safely, and how to evaluate the data path.

https://sapfde.com/guides/connecting-ai-agents-to-sap-data/?utm_source=linkedin&utm_medium=social&utm_campaign=guides

**ES**

Que un agente pueda llamar a una API de SAP es la pregunta fácil. Las difíciles son a qué API llama, en nombre de quién, sobre cuántos datos y qué pasa cuando se equivoca.

La guía compara cuatro formas de acceso: APIs liberadas como herramientas, una capa de servicio propia, skills de Joule y datos analíticos o replicados. Después trata la identidad, la lectura y la escritura seguras y cómo evaluar el acceso a los datos.

https://sapfde.com/es/guias/conectar-agentes-ia-a-datos-sap/?utm_source=linkedin&utm_medium=social&utm_campaign=guides
