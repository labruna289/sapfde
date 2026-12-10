# Auditoría editorial

Estado de la revisión editorial de cada guía publicada. Este archivo es interno: el lector nunca ve estados, solo guías publicadas.

## Modelo

- `status: draft`: la guía no está lista. No se construye, no sale en el buscador, el RSS ni el sitemap, y su URL no existe.
- `status: published`: la guía ha pasado la revisión editorial y es pública.

Una guía pasa a `published` cuando alguien ha comprobado los siete puntos de la lista de revisión de abajo. Quien la revise cambia su fila a **Revisada** con su nombre y la fecha.

## Por qué hay guías publicadas con la revisión pendiente

Las 14 guías (7 en inglés y 7 en español) ya eran públicas antes de este cambio, con una etiqueta pública de estado que ya no existe. Para no romper URLs ni perder posicionamiento siguen publicadas, pero **ninguna ha pasado todavía una revisión editorial completa por una persona con experiencia práctica**. Por eso:

- No se las marca como revisadas.
- La página de estándares editoriales describe el proceso sin afirmar que cada guía publicada ya lo ha superado.
- `npm run check:content` las lista mientras sigan como "Pendiente".

Si prefieres no tener nada publicado sin revisar, cambia `status: published` por `status: draft` en las que quieras retirar: dejarán de construirse y su URL devolverá 404.

## Lista de revisión

1. **Precisión técnica**: nombres de productos, APIs y capacidades comprobados en help.sap.com, api.sap.com o la documentación de CAP.
2. **Calidad de redacción**: claro, concreto, sin relleno ni lenguaje de marketing.
3. **Actualidad**: nada que SAP haya cambiado o retirado desde la fecha de la guía.
4. **Referencias fiables**: cada fuente enlazada es oficial y respalda lo que dice la guía.
5. **Utilidad práctica**: alguien que hace este trabajo aprende algo que puede aplicar.
6. **Coherencia**: no contradice otras guías del sitio; términos iguales en ambos idiomas.
7. **Ejemplos de código**: compilan o se ejecutan tal como están escritos (solo guías con código).

## Estado por guía

| slug | idioma | título | revisión | quién debería revisarla | código |
| --- | --- | --- | --- | --- | --- |
| cap-or-rap | en | CAP or RAP? Choosing where your code lives | Pendiente | Needs a developer who has shipped both CAP and RAP applications. | no |
| clean-core-deployment-constraint | en | Clean Core is a deployment constraint | Pendiente | Needs an architect who has run a clean core assessment. | no |
| consultant-to-fde-in-90-days | en | Consultant to FDE in 90 days | Pendiente | Needs someone who has made the move from SAP consultant to engineer. | no |
| do-you-need-an-fde | en | Do you need an FDE? | Pendiente | Needs a delivery manager or partner lead who has staffed FDE work. | no |
| joule-agent-two-weeks | en | A first Joule agent on S/4HANA in two weeks | Pendiente | Needs someone who has taken a Joule agent to production. | no |
| sap-for-software-engineers | en | SAP for software engineers | Pendiente | Needs an SAP architect to check the terms are explained correctly. | no |
| what-an-sap-fde-does | en | What an SAP Forward Deployed Engineer actually does | Pendiente | Needs an SAP FDE or delivery lead to check the role description. | sí |
| agente-joule-dos-semanas | es | Un primer agente Joule sobre S/4HANA en dos semanas | Pendiente | Busca a alguien que haya llevado un agente Joule a producción. | no |
| cap-o-rap | es | ¿CAP o RAP? Dónde debe vivir tu código | Pendiente | Busca a un desarrollador que haya entregado aplicaciones con CAP y con RAP. | no |
| clean-core-restriccion-de-despliegue | es | Clean Core es una restricción de despliegue | Pendiente | Busca a un arquitecto que haya hecho una evaluación clean core. | no |
| de-consultor-a-fde-en-90-dias | es | De consultor a FDE en 90 días | Pendiente | Busca a alguien que haya pasado de consultor SAP a ingeniero. | no |
| necesitas-un-fde | es | ¿Necesitas un FDE? | Pendiente | Busca a un responsable de delivery o de partner que haya formado equipos FDE. | no |
| que-hace-un-sap-fde | es | Qué hace de verdad un SAP Forward Deployed Engineer | Pendiente | Busca a un FDE de SAP o un responsable de delivery que revise la descripción del puesto. | sí |
| sap-para-ingenieros-de-software | es | SAP para ingenieros de software | Pendiente | Busca a un arquitecto SAP que compruebe que los términos están bien explicados. | no |

## Revisión de referencias (10 de diciembre de 2026)

Se sustituyeron las referencias genéricas (portadas de capire, api.sap.com, SAP Developers) por páginas concretas que respaldan cada guía. Cada URL se comprobó que existe y trata del tema; la de SAP Business Accelerator Hub y la de SAP Help Portal no admiten lectura automática y se confirmaron por enlaces desde documentación de SAP.

| Guía | Referencias |
| --- | --- |
| cap-or-rap | CAP Getting Started, CAP Consuming Services, SAP Community RAP, tutorial RAP de SAP Developers, ABAP Cloud FAQ, SAP Learning niveles A–D |
| clean-core-deployment-constraint | White paper de clean core extensibility, SAP Learning niveles A–D, SAP Learning released APIs, ABAP Cloud FAQ |
| joule-agent-two-weeks | Joule Studio agent builder, documento "Building custom agents with Joule Studio in SAP Build", API Business Partner (A2X) |
| sap-for-software-engineers | SAP Help landscape de tres sistemas, SAP Support Change and Transport System, API Business Partner, tutorial de SAP Developers |
| consultant-to-fde-in-90-days | CAP Getting Started, CAP Consuming Services, tutorial de SAP Developers, ABAP Cloud FAQ |
| what-an-sap-fde-does | CAP Getting Started, white paper de clean core, Joule Studio agent builder |
| do-you-need-an-fde | Sin referencias técnicas: es una guía sobre el puesto |

Pendiente para la persona que revise cada guía: comprobar frase a frase que el texto dice lo mismo que la fuente (sobre todo licencias y disponibilidad de Joule Studio, que SAP cambia con frecuencia) y ejecutar los ejemplos de código.
