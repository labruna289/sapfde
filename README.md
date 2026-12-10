# sapfde.com

Guías de campo para SAP Forward Deployed Engineers, en inglés y español. Sitio estático hecho con Astro y publicado en Cloudflare Workers con static assets.

## Puesta en marcha (una sola vez, ~15 minutos)

### 1. Sube el código a GitHub

1. Crea un repositorio vacío en GitHub, por ejemplo `sapfde` (privado o público).
2. En esta carpeta:

   ```bash
   git remote add origin https://github.com/TU-USUARIO/sapfde.git
   git push -u origin main
   ```

### 2. Conecta el repositorio a Cloudflare

1. Cloudflare → **Workers & Pages** → **Create** → **Import a repository** y elige `sapfde`.
2. Configuración de build:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Rama de producción: `main`
3. Guarda. Cloudflare construye y publica el sitio en una URL `*.workers.dev`. Comprueba que se ve bien.

Desde ahí, cada cambio que entre en `main` se publica solo, y cada pull request tiene su propia URL de vista previa.

### 3. Conecta los dominios

1. En el Worker `sapfde` → **Settings** → **Domains & Routes** → **Add** → **Custom domain** → `sapfde.com`. Añade también `www.sapfde.com`.
2. Para que `fdesap.com` y `www.sapfde.com` vayan a `sapfde.com`: en cada zona, **Rules** → **Redirect Rules** → redirección **301** a `https://sapfde.com` conservando la ruta.

### 4. Ajustes que tienes que rellenar

Todo lo que falta (newsletter, correo comercial, datos legales, precios, Stripe, analítica, cifras de audiencia) está explicado en [OWNER-CHECKLIST.md](OWNER-CHECKLIST.md). Lo que esté vacío se oculta en la web; nunca se muestra un dato inventado.

## Monetización

El sitio tiene cuatro fuentes de ingresos, todas etiquetadas como pagadas:

| Fuente | Dónde aparece | Cómo se cobra |
| --- | --- | --- |
| Patrocinio de la newsletter | Arriba en cada número del martes | Factura o Stripe, tras hablar por correo |
| Patrocinio del sitio | Portada (columna derecha) y final de cada guía | Factura o Stripe |
| Ofertas de empleo de pago | Página de empleo y portada; las destacadas, arriba | Stripe Payment Links, autoservicio |
| Ficha de partner FDE | Directorio de partners (se crea con el primer cliente) | Anual, por correo |

Páginas: `/advertise/` y `/es/anunciate/` (para patrocinadores), `/post-a-role/` y `/es/publicar-oferta/` (para empresas que contratan).

### Para activarlo

Las páginas comerciales están cerradas (`noindex`, fuera del sitemap) hasta que rellenes `site.salesEmail`. Precios, Stripe y cifras: ver [OWNER-CHECKLIST.md](OWNER-CHECKLIST.md).

## Cómo se trabaja con el agente

La regla de oro: **el agente nunca publica directamente**. Trabaja en una rama, abre un pull request y tú decides si se fusiona. Las instrucciones para el agente están en `CLAUDE.md`.

Ejemplos de peticiones:

- "Escribe la guía de Clean Core en inglés y español, como borrador."
- "Prepara la revisión de la guía del FDE según EDITORIAL-AUDIT.md."
- "Actualiza las ofertas de empleo."
- "Dime qué guías llevan más de seis meses sin actualizar."

### Ciclo de vida de una guía

| `status` | Qué significa | Quién lo cambia |
| --- | --- | --- |
| `draft` | No está lista. No se construye ni aparece en ningún sitio. | El agente al crearla |
| `published` | Ha pasado la revisión editorial y es pública. | **Solo tú** |

El lector nunca ve estos estados. La lista de revisión y el estado de cada guía están en `EDITORIAL-AUDIT.md`; lo que se promete al lector está en `/editorial-standards/`.

### Tareas programadas recomendadas

- **Cada lunes:** actualizar `src/data/jobs.json` con ofertas reales, quitar patrocinios y ofertas de pago caducados y abrir un PR.
- **Cada mes:** `npm run check:content` y proponer correcciones de las guías con más de seis meses sin actualizar.

## Trabajar en local

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # genera ./dist
npm run check:content  # informe de estado del contenido
```

## Estructura

```
src/content/guides/en/*.md   guías en inglés
src/content/guides/es/*.md   guías en español
src/data/jobs.json           ofertas de empleo
src/i18n.ts                  textos de la interfaz y ajustes
src/styles/global.css        diseño (versión 4)
src/components/              portada, página de guía, listas
wrangler.jsonc               configuración de Cloudflare
CLAUDE.md                    reglas para el agente
```

Las fuentes (Archivo, Source Serif 4, JetBrains Mono) se sirven desde el propio dominio, sin llamar a Google Fonts.

Hay tres guías en borrador (`published: false`) en `src/content/guides/en/` con el esquema hecho, listas para escribir.

---

sapfde.com es una publicación independiente, sin relación con SAP SE. SAP y los nombres de sus productos son marcas registradas de SAP SE.
