# Analítica de sapfde.com

Cómo está montada la medición, qué falta por hacer a mano y cómo leer las estadísticas. Ningún identificador ni credencial de este documento está en el repositorio salvo los dos que son públicos por naturaleza (el Measurement ID de GA4 y el token del beacon de Cloudflare, que acaban en el HTML de la página).

## Qué hay en el código

| Pieza | Dónde | Estado |
| --- | --- | --- |
| Banner de consentimiento, Consent Mode v2 (básico), cargadores de GA4 y Cloudflare, eventos | `src/components/Analytics.astro` | Listo. Inactivo mientras `site.ga4MeasurementId` y `site.analyticsToken` estén vacíos |
| Enlace "Cookie settings / Ajustes de cookies" en el pie | `src/layouts/Base.astro` | Aparece solo cuando hay una herramienta que necesita consentimiento |
| Política de privacidad y tabla de cookies | `src/components/MoneyPages.astro` (aviso legal, `#privacy` y `#cookies`) | Se adapta sola a lo que esté activado |
| Ajustes | `src/i18n.ts`, objeto `site`: `ga4MeasurementId`, `analyticsToken`, `cfAnalyticsNeedsConsent` | Los dos activos desde el 11-dic-2026 |
| Configuración de GA4 por API | `scripts/analytics/ga-setup.mjs` | Listo, sin ejecutar |
| Search Console por API (TXT, verificación, propiedad, sitemap) | `scripts/analytics/gsc-setup.mjs` | Listo, sin ejecutar |
| Sitio de Cloudflare Web Analytics por API | `scripts/analytics/cf-web-analytics-setup.mjs` | Listo, sin ejecutar |
| Informe de solo lectura (7, 30 y 90 días) | `scripts/analytics/report.mjs` | Probado sin credenciales y con respuestas simuladas; no contra las APIs reales |
| Informe semanal | `.github/workflows/weekly-report.yml` | Lunes 06:17 UTC; artefacto JSON, CSV y Markdown; sin envíos externos |

### Consentimiento

- **GA4**: Consent Mode v2 en modo básico. `gtag('consent','default', …)` deja todo denegado; `gtag.js` no se pide hasta que el lector acepta. `ad_storage`, `ad_user_data` y `ad_personalization` siguen denegados siempre. La etiqueta se configura con `allow_google_signals: false` y `allow_ad_personalization_signals: false`.
- **Cloudflare Web Analytics**: no usa cookies, pero ejecuta un script que lee información del navegador (rendimiento, URL, agente de usuario). La guía de la AEPD sobre cookies y las directrices 2/2023 del CEPD sobre el artículo 5.3 de la Directiva ePrivacy alcanzan también a técnicas sin cookies que acceden a información del equipo. Por eso, por defecto (`cfAnalyticsNeedsConsent: true`), el beacon espera al mismo consentimiento. Si un asesor legal concluye que en tu caso está exento, cambia el ajuste a `false` y la política se actualiza sola. No es asesoramiento jurídico.
- **Rechazar** es tan fácil como aceptar (dos botones iguales). La elección se guarda 12 meses en `localStorage` (`sapfde:consent`). **Retirar** el consentimiento desde el pie borra las cookies `_ga` y `_ga_*` de este sitio, desactiva GA y recarga la página.
- Las preferencias propias (tema, progreso, ofertas guardadas, la elección de consentimiento) están en `localStorage`, no salen del navegador y no necesitan consentimiento.

### Eventos

Solo se envían a GA4 y solo con consentimiento. Ninguno lleva datos personales.

| Evento | Cuándo | Parámetros |
| --- | --- | --- |
| `article_view` | Se abre una guía (o se acepta estando en ella) | `article_id`, `article_topic`, `content_language` |
| `article_completed` | Se llega al final del texto tras al menos 15 s | anteriores + `seconds_on_page` |
| `article_share` | "Copiar enlace" o "Compartir en LinkedIn" | anteriores + `method` |
| `code_copy` | Botón de copiar de un bloque de código | anteriores + `code_language` |
| `roadmap_start` | Primer módulo marcado en un itinerario | `roadmap_id`, `module_id`, `modules_done`, `modules_total` |
| `roadmap_module_completed` | Cada módulo marcado | igual |
| `roadmap_completed` | Último módulo marcado | igual |
| `job_apply_click` | Clic en una oferta | `job_id`, `job_company` |
| `job_saved` | Guardar una oferta | `job_id` |
| `rss_click` | Clic en un enlace al RSS | `link_location` |
| `newsletter_signup` | Envío válido del formulario al proveedor | `form_location` (el correo no se envía a GA) |

No implementados porque la función no existe todavía en el sitio: `sponsor_click` (el hueco de patrocinio no se muestra) y `contact_click` (no hay correo de contacto publicado). Cuando existan, basta con un `document.dispatchEvent(new CustomEvent('sapfde:track', { detail: { name, params } }))`.

No se duplican eventos automáticos de GA4: `page_view`, `scroll`, `click` saliente y `file_download` los gestiona la medición mejorada.

Key events propuestos: `newsletter_signup`, `job_apply_click`, `roadmap_completed` (los crea `ga-setup.mjs`).

## Lo que tienes que hacer tú

Todo lo de abajo necesita tu cuenta de Google o de Cloudflare. Las dos primeras opciones de cada bloque son alternativas: usa la que prefieras.

Para los scripts necesitas un token de acceso de Google con los ámbitos indicados. `gcloud auth application-default login --scopes=…` lo da; si Google bloquea el cliente por defecto de gcloud para esos ámbitos, crea un cliente OAuth de escritorio en tu proyecto de Google Cloud y añade `--client-id-file=cliente.json`. El token caduca en una hora y no se guarda en el repositorio.

### 1. Google Search Console (5 minutos)

- **En el navegador:** en search.google.com/search-console, *Añadir propiedad → Dominio → `sapfde.com`*. Si te ofrece verificar con Cloudflare automáticamente, acéptalo; si no, copia el registro TXT y añádelo en Cloudflare → `sapfde.com` → DNS → *Add record* (tipo TXT, nombre `@`). Luego *Sitemaps → `https://sapfde.com/sitemap.xml`*.
- **Por script:** `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/siteverification,https://www.googleapis.com/auth/webmasters,https://www.googleapis.com/auth/cloud-platform` y después `GOOGLE_ACCESS_TOKEN=$(gcloud auth application-default print-access-token) CF_DNS_API_TOKEN=… CF_ZONE_ID=… node scripts/analytics/gsc-setup.mjs`. El token de Cloudflare: *Zone → DNS → Edit*, solo zona `sapfde.com`, con caducidad. Bórralo después.

### 2. Google Analytics 4

1. En analytics.google.com, crea la cuenta **SAPFDE** y acepta las condiciones (obligatorio hacerlo tú). Si el asistente te pide propiedad y flujo, usa: propiedad **SAPFDE Production**, zona horaria **Europe/Madrid**, moneda **EUR**, flujo web **SAPFDE Web** con `https://sapfde.com`. En la pantalla de objetivos/negocio, desmarca lo relacionado con publicidad.
2. Ejecuta `GOOGLE_ACCESS_TOKEN=$(gcloud auth application-default print-access-token) node scripts/analytics/ga-setup.mjs --dry-run` y luego sin `--dry-run` (ámbito `https://www.googleapis.com/auth/analytics.edit`). Reutiliza la propiedad y el flujo si ya existen, crea las dimensiones personalizadas y los key events, y pone la retención de eventos en 14 meses.
3. En *Administrar → Recogida de datos*, deja **Google signals desactivado**. En *Administrar → Vinculaciones de productos → Search Console*, vincula `sapfde.com`.
4. Pon el Measurement ID (`G-…`) en `src/i18n.ts` → `site.ga4MeasurementId` y haz push. El banner aparecerá en ese despliegue.

### 3. Cloudflare Web Analytics

- **En el navegador:** dashboard → *Analytics & Logs → Web Analytics → Add a site → `sapfde.com`*. Elige **la opción manual (fragmento JS)**, **no** la inyección automática: el sitio ya carga el beacon tras el consentimiento y la inyección automática lo duplicaría saltándose el banner. Copia el `token` del fragmento.
- **Por script:** `CF_WA_SETUP_TOKEN=… CF_ACCOUNT_ID=… node scripts/analytics/cf-web-analytics-setup.mjs` (crea el sitio con `auto_install: false`).
- Pon el token en `src/i18n.ts` → `site.analyticsToken` y haz push.

### 4. Acceso de solo lectura para el informe semanal

1. En Google Cloud, crea un proyecto (o usa uno), habilita **Google Analytics Data API** y **Google Search Console API**, y crea una **cuenta de servicio sin roles de proyecto**. Genera una clave JSON.
2. Añade el correo de la cuenta de servicio como **Lector** en GA4 (*Administrar → Gestión del acceso a la propiedad*) y como usuario **Restringido** en Search Console (*Configuración → Usuarios y permisos*).
3. En Cloudflare, crea un token de API con **Account → Account Analytics → Read**, limitado a tu cuenta.
4. En GitHub → *Settings → Secrets and variables → Actions*, crea:

| Secreto | Valor |
| --- | --- |
| `GA4_PROPERTY_ID` | ID numérico de la propiedad (lo imprime `ga-setup.mjs`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Contenido del JSON de la cuenta de servicio |
| `CF_ANALYTICS_API_TOKEN` | Token de solo lectura de Cloudflare |
| `CF_ACCOUNT_ID` | ID de la cuenta de Cloudflare |
| `CF_WEB_ANALYTICS_SITE_TAG` | Site tag del sitio de Web Analytics (no es el token del beacon) |

Los permisos de administración (los tokens de `*-setup.mjs`) y los de lectura (estos secretos) son distintos a propósito. No uses la Global API Key de Cloudflare. Borra la clave JSON de tu disco después de guardarla en GitHub.

## Leer las estadísticas

- **Cada lunes**: GitHub → *Actions → Weekly report*. El resumen aparece en la ejecución y los ficheros (JSON, CSV, Markdown de 7 y 30 días) en *Artifacts*, 90 días.
- **Cuando quieras**: *Actions → Weekly report → Run workflow* con 7, 30 o 90 días.
- **En local**: `GA4_PROPERTY_ID=… GOOGLE_APPLICATION_CREDENTIALS=/ruta/clave.json CF_ANALYTICS_API_TOKEN=… CF_ACCOUNT_ID=… CF_WEB_ANALYTICS_SITE_TAG=… node scripts/analytics/report.mjs --days 30`. Escribe en `reports/` (ignorado por Git).

### Desde ChatGPT (o cualquier asistente)

Descarga el artefacto del informe y sube `report.json` y los CSV que quieras analizar. Ejemplo de petición: "Con este report.json de sapfde.com, dime qué guías crecen, qué consultas nuevas aparecen y qué tres cambios de SEO priorizarías". No des al asistente la clave de la cuenta de servicio ni los tokens, y no publiques un endpoint para que lea las estadísticas: los datos salen solo como ficheros que tú decides compartir.

## Qué no se ha podido verificar

- Ninguna de las APIs se ha llamado con credenciales reales: el entorno donde se escribió esto no tenía acceso a cuentas de Google ni de Cloudflare. El informe se probó sin credenciales (marca cada fuente como "not configured") y con respuestas simuladas con la forma documentada de cada API.
- La consulta GraphQL de Cloudflare se ejecutó el 11 de diciembre de 2026 contra la cuenta real (desde la sesión del dashboard) y devolvió datos sin errores. Los tiempos de Web Vitals llegan en microsegundos y `-1` significa sin muestras; el informe los convierte a milisegundos. Falta probarla con el token de solo lectura en GitHub Actions.
- Los datos de Search Console llegan con unos dos días de retraso.

## Cloudflare Web Analytics: estado (11 de diciembre de 2026)

- Cuenta `2b21850407871fb061764b5b80be14b7`, zona `sapfde.com` (`f4b2cb1660da85283be9254121ed0d32`).
- Ya existía un sitio de Web Analytics para `sapfde.com` (site tag `c97d30210f504b86bf17cdbd38b13c7d`, creado el 9-dic-2026) con **inyección automática activada**. Se ha reutilizado y se ha cambiado a "Habilitar con la instalación del snippet JS": el beacon lo carga ahora solo la web y solo tras el consentimiento. Comprobado en producción: sin consentimiento no hay ninguna petición a Cloudflare Insights; al aceptar, se cargan el beacon y `cdn-cgi/rum`.
- Las 41 páginas vistas registradas entre el 9 y el 11 de diciembre se recogieron con la inyección automática, antes de que existiera el banner.

## Google Search Console y GA4: estado (11 de diciembre de 2026)

- **Search Console**: propiedad de dominio `sc-domain:sapfde.com`, verificada por DNS (registro TXT `google-site-verification=…` en Cloudflare; no borrarlo). Sitemap `https://sapfde.com/sitemap.xml` enviado y leído: estado correcto, 50 URL. Los informes de indexación y rendimiento se llenan en días.
- **GA4**: cuenta **SAPFDE** (`420158306`), propiedad **SAPFDE Production** (`569286487`, hora de España, EUR), flujo web **SAPFDE Web** (`16528585181`) con Measurement ID `G-JW82Y5W6EQ`, activo en la web tras el consentimiento.
  - Retención de eventos y usuarios: 14 meses. Google signals: desactivado. Correos de marketing de Google: desactivados. Compartir datos con Google para recomendaciones y modelos: desactivado (solo asistencia técnica).
  - 11 dimensiones personalizadas de evento creadas (las de la tabla de eventos).
  - Vinculado con Search Console (`sapfde.com`, flujo SAPFDE Web).
  - Comprobado en producción: sin consentimiento no hay peticiones a Google ni cookies; al aceptar llegan `article_view`, `code_copy`, `page_view` al informe en tiempo real; al retirar el consentimiento se borran `_ga` y `_ga_JW82Y5W6EQ`.
- **Pendiente**: marcar `newsletter_signup`, `job_apply_click` y `roadmap_completed` como eventos clave. GA4 solo deja hacerlo desde la lista de eventos cuando cada evento ha llegado al menos una vez (o con `ga-setup.mjs`).
