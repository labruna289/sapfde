---
title: Qué hace de verdad un SAP Forward Deployed Engineer
description: En qué se diferencia de un consultor o un arquitecto, los tres tipos de puesto FDE que SAP está contratando y qué entregarías en tu primer mes.
lang: es
slug: que-hace-un-sap-fde
translationKey: what-an-sap-fde-does
status: published
date: 2026-12-09
author: editor
topic: careers
path: consultant
pathOrder: 1
readMinutes: 8
featured: true
leadDiagram: true
level: beginner
technologies:
  - "SAP BTP"
  - "CAP"
  - "APIs de S/4HANA"
objectives:
  - "Distinguir el puesto FDE del de consultor y arquitecto"
  - "Reconocer los tres tipos de puesto FDE"
  - "Saber cómo es un primer mes de trabajo"
references:
  - { title: "CAP: primeros pasos (Getting Started)", url: "https://cap.cloud.sap/docs/get-started/" }
  - { title: "SAP: white paper de clean core extensibility", url: "https://www.sap.com/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html" }
  - { title: "SAP: Joule Studio, agent builder", url: "https://www.sap.com/products/technology-platform/joule-studio-agent-builder.html" }
history:
  - date: 2026-12-09
    note: Primera publicación.
---

<aside class="note"><strong>SAP BTP</strong> es SAP Business Technology Platform, la plataforma cloud donde corren las extensiones, integraciones y servicios de IA fuera del ERP.</aside>

Un Forward Deployed Engineer trabaja junto al cliente, no detrás del producto. Toma un problema que vive en los datos de S/4HANA o SuccessFactors, construye el software que lo resuelve sobre SAP BTP y se queda hasta que funciona en producción.

El nombre viene de las empresas de software que integran ingenieros en el equipo del cliente. SAP y sus partners ya contratan para este puesto, sobre todo en torno a Business AI.

<div class="landscape" role="img" aria-label="S/4HANA del cliente, después SAP BTP, después quien lo usa">
<div><strong>S/4HANA del cliente</strong><span>Lectura y escritura con APIs y eventos estándar. El núcleo no se toca.</span></div>
<div class="focus"><strong>SAP BTP</strong><span>Aquí vive el código del FDE: un servicio CAP, un agente, una app Fiori, un pipeline de datos.</span></div>
<div><strong>Quien lo usa</strong><span>Compras, finanzas, planificación. Que lo usen es lo que mide el trabajo.</span></div>
</div>

## ¿Consultor, arquitecto o FDE?

|                  | Consultor funcional | Arquitecto de soluciones | FDE                      |
| ---------------- | ------------------- | ------------------------ | ------------------------ |
| Entrega          | Procesos configurados | Un diseño objetivo     | Software en marcha       |
| Escribe código   | Casi nunca          | A veces                  | Todos los días           |
| Plazo            | Fases del proyecto  | Antes del proyecto       | Semanas hasta producción |
| Se le mide por   | Go-live y alcance   | La aprobación del diseño | Uso e impacto            |

## Tres tipos de puesto FDE

Las ofertas de SAP se agrupan en tres tipos. Los de **datos** construyen los pipelines y productos de datos que hacen útiles los datos de SAP para analítica y modelos. Los de **IA y agentes** construyen agentes que leen y actúan sobre datos de negocio, y después los anclan y los evalúan. Los de **aplicaciones** construyen extensiones full-stack en BTP que la gente usa a diario.

## Qué entregas en el primer mes

<aside class="note"><strong>CAP</strong> es el SAP Cloud Application Programming Model, un framework para servicios y apps en BTP con Node.js o Java.</aside>

Normalmente un servicio acotado sobre una API estándar de S/4HANA, que usa un agente o una app Fiori. Con CAP, la primera versión puede ser así de pequeña:

```cds
using { API_SUPPLIERINVOICE_PROCESS_SRV as s4 } from './external';

service InvoiceService {
  @readonly entity Invoices as projection on s4.A_SupplierInvoice {
    SupplierInvoice, FiscalYear, InvoicingParty, InvoiceGrossAmount
  };
}
```

La mayor parte del primer mes no es este código. Es conseguir acceso a las APIs, un mandante de sandbox y las autorizaciones correctas. Pide las tres cosas el primer día.

<aside class="callout best"><p><strong>Nota de campo.</strong> Reserva tiempo del equipo de Basis la primera semana. Ellos gestionan las autorizaciones y su agenda es la primera que se llena.</p></aside>

## ¿Es para ti?

Si te gusta hacerte cargo de un resultado de principio a fin, y puedes explicar una contabilización a alguien de finanzas por la mañana y un índice vectorial a un ingeniero después de comer, probablemente sí. La siguiente guía de esta ruta es un plan de 90 días para dar el salto.
