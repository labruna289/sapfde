# Lo que tiene que aportar el propietario

El sitio no inventa datos. Todo lo que está aquí vacío se oculta en la web hasta que lo rellenes. Los ajustes están en `src/i18n.ts`, en el objeto `site` (al final del archivo). Cada cambio que entra en `main` se publica solo.

## Para abrir funciones del sitio

| Ajuste | Qué desbloquea | Mientras esté vacío |
| --- | --- | --- |
| `site.newsletterAction` | El formulario de "The SAP Engineering Brief" (URL de envío del formulario de Buttondown, Beehiiv, etc.). Ya incluye validación del correo, casilla de consentimiento, enlace a privacidad, campo trampa antispam y estado "Enviando…". La confirmación y el doble opt-in los hace el proveedor. | El bloque explica que aún no se envía y ofrece el RSS. No hay formulario falso. |
| `site.newsletterProvider` | La frase de privacidad sobre quién guarda los correos. | La frase no aparece. |
| `site.salesEmail` | Las páginas comerciales (`/advertise/`, `/post-a-role/` y sus versiones en español), los enlaces del pie "Advertise" y "Post a role", y el contacto de "Write a guide". | Esas páginas dicen "todavía no aceptamos…", llevan `noindex` y no están en el sitemap. "Write a guide" abre una issue de GitHub. |
| `site.owner.name`, `address`, `taxId`, `email` | El bloque "Titular" del aviso legal. Si el sitio tiene actividad comercial en España, la LSSI exige nombre o razón social, NIF y un correo de contacto. | El aviso legal solo muestra independencia, privacidad y contacto por GitHub. |
| `site.prices.*` | Precios en las páginas comerciales. | Se muestra "Pide tarifas". |
| `site.checkout.jobStandard`, `jobFeatured` | Botones de pago con Stripe Payment Links. Añade la frase de Stripe en privacidad. | Los botones abren un correo a `salesEmail`. |
| `site.audience.subscribers`, `monthlyReaders`, `openRate` | Cifras de audiencia en `/advertise/`. Solo cifras reales y actuales. | No se muestran cifras. |
| `site.analyticsToken` | Cloudflare Web Analytics (sin cookies). Añade la frase en privacidad. | No se carga ningún script de analítica. |
| `site.googleVerification` | Etiqueta de verificación de Google Search Console (método "Etiqueta HTML"). | No se añade nada; la propiedad no está verificada. |

## Contenido que solo tú puedes dar

- **Revisión editorial de las 14 guías publicadas.** Ninguna ha pasado aún una revisión completa. `EDITORIAL-AUDIT.md` tiene la lista de comprobación y qué tipo de revisor necesita cada una. Cuando lo estén, puedes añadir a `/editorial-standards/` la frase "Every published guide is curated for technical accuracy, practical relevance and clarity."
- **Autores.** Ahora todas las guías firman como "sapfde / Redacción". Si quieres firmar con tu nombre, añádelo en `src/data/authors.json` y cambia `author` en las guías.
- **Ofertas de empleo con más datos.** Los filtros de modalidad, contrato, seniority y salario están desactivados porque ninguna oferta actual los indica. Se activan solos cuando una oferta de `src/data/jobs.json` rellena `workMode`, `contract`, `seniority` o `salary`.
- **Más itinerarios.** `src/data/roadmaps.ts` lista los seis planificados. Publica uno cuando haya guías que cubran sus pasos.
- **Comunidad.** No hay sección de comunidad hasta que exista una real (foro, Discord, eventos).

## Configuración externa

- **Cloudflare:** desconecta el build de Git del Worker (Settings → Builds) para que no compita con GitHub Actions, que es quien publica.
- **GitHub:** el secreto `SAPFDEAPITOKEN` debe seguir existiendo. Si caduca el token de Cloudflare, crea otro con la plantilla "Edit Cloudflare Workers" y sustituye el secreto.
- **Issues de GitHub:** la retroalimentación de las guías abre issues en `labruna289/sapfde`. Si el repositorio pasa a privado, los lectores no podrán abrirlas: cambia `site.repo` o configura otro canal.
- **Redirecciones:** `www.sapfde.com` y `fdesap.com` → `https://sapfde.com` con 301 (Redirect Rules en cada zona).
- **Search Console:** da de alta `sapfde.com` y envía `https://sapfde.com/sitemap.xml`.

## Analítica: qué mide cada opción

- **Cloudflare Web Analytics** (recomendado para empezar, sin cookies ni banner): páginas más vistas, fuentes de tráfico, países, dispositivos y Core Web Vitals de usuarios reales. Actívalo en Cloudflare → Analytics & Logs → Web Analytics → añade sapfde.com, copia el token en `site.analyticsToken`.
- **No mide eventos**: búsquedas internas, clics en ofertas, inicio de itinerarios, clics en RSS ni altas en la newsletter. Para eso hace falta una herramienta con eventos personalizados y sin cookies (Plausible o Umami, ambas de pago o autoalojadas). Si decides usar una, dímelo y añado los eventos; no se instala nada sin tu cuenta.
- Las métricas de laboratorio (Lighthouse) no son datos de usuarios reales. Los datos reales salen de Web Analytics o de Search Console.

## Autores

Todas las guías firman como **sapfde Editorial**, que enlaza a la página Acerca de. Si quieres firmar con tu nombre o añadir autores, rellena en `src/data/authors.json` solo lo que cada persona haya aportado (nombre, rol, biografía, especialidades, enlaces). En cuanto tenga biografía se genera su página en `/authors/<clave>/`.

## Imágenes para redes sociales

Cada guía tiene su imagen 1200×630 en `public/og/`. Al añadir o cambiar el título de una guía, ejecuta `python3 scripts/og.py` y sube las imágenes. `npm run check:content` avisa de las que falten.

## Comprobaciones

- `npm test` comprueba el sitio construido: enlaces internos, sitemap, RSS, un único h1 por página, metadatos y datos estructurados. Se ejecuta en cada despliegue.
- `npm run check:jobs` abre cada oferta de empleo y avisa de las que ya no responden (necesita conexión a internet). Las que fallen se marcan con `"closed": true` en `src/data/jobs.json`.
