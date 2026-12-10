# Working on sapfde.com

Instructions for any agent (Claude or another) that edits this repository.

## What this is

sapfde.com is an independent publication of field guides for SAP Forward Deployed Engineers, in English and Spanish. It is a static Astro site deployed to Cloudflare Workers with static assets. A tiny Worker (`worker/index.js`) 301-redirects every request that is not `https://sapfde.com` (http, www, fdesap.com, workers.dev). Every push to `main` is deployed automatically.

## Rules

1. **Never push to `main`.** Work on a branch and open a pull request. The owner reviews and merges.
2. **Never publish a guide yourself.** New guides are `status: draft`. Only the owner sets `status: published`, after the editorial review in `EDITORIAL-AUDIT.md`.
3. **Never invent facts, quotes, numbers, reviewers or people.** Use `[PLACEHOLDER]` for anything missing. Check SAP product names, APIs and capabilities against SAP's current documentation (help.sap.com, api.sap.com, community.sap.com) and say in the PR which pages you checked.
4. **No secrets in the repo.** Tokens live in Cloudflare or GitHub settings, never in files.
5. Run `npm run build`, `npm test` and `npm run check:content` before opening a PR. All must pass.

## Content

- Guides: `src/content/guides/<lang>/<slug>.md`, one file per language. The schema is in `src/content.config.ts`.
- English and Spanish versions share the same `translationKey`. Slugs are in each language (`what-an-sap-fde-does`, `que-hace-un-sap-fde`).
- `status`: `draft` or `published`. Internal only: readers never see it. Drafts are not built, so they are not in search, RSS or the sitemap. `published` means the guide passed the review checklist in `EDITORIAL-AUDIT.md`.
- `date`: first publication. `updated`: last substantive change (moves the "Updated" date).
- Add a `history` entry (`date`, `note`) when the content changes in substance. Readers see it once there is more than the first publication.
- Review notes (what is pending, who should check it) go in `EDITORIAL-AUDIT.md`, never in the guide.
- Never show review states, badges or "verified" labels to readers. Editorial standards are described once, on `/editorial-standards/`.
- Margin notes: `<aside class="note"><strong>Term</strong> explanation.</aside>` right before the paragraph that uses the term, so it lines up with it.
- Callouts: `<aside class="callout note|warning|best|pattern"><p>…</p></aside>` (information, warning, best practice, pattern). Decision trees: `<ol class="decision">`. Tables scroll inside their box on small screens.
- Guide metadata shown on the page: `level`, `prerequisites`, `technologies`, `objectives`, `references` (official SAP links only), `sapVersions` ("Applies to", when known).
- Roadmaps: `src/data/roadmaps.ts`. Each step links guides by `translationKey`. Publish a roadmap only when its steps have real guides or practice projects.
- Home diagram: `src/components/HeroDiagram.astro`. Blocks link to a topic only when that topic has published guides. Keep relationships technically correct.
- Category icons on guide cards: `src/components/CategoryIcon.astro` (one 32px line icon per topic; hues in `--c-*` tokens). Logo: `src/components/Logo.astro`; concepts and the previous logo are in `public/brand/`.
- Spacing tokens (`--hero-y`, `--section-y`, `--head-gap`, `--title-gap`, `--card-pad`) live at the top of `src/styles/global.css`.
- Owner settings (newsletter, sales email, legal details, prices, analytics): `site` in `src/i18n.ts`. Empty values hide the feature. See `OWNER-CHECKLIST.md`.
- The S/4HANA → BTP → people diagram: copy the `<div class="landscape">` block from an existing guide.
- Jobs: `src/data/jobs.json`. Only real, public postings with a working link. Fill `workMode`, `contract`, `seniority`, `salary` and `posted` only when the posting states them; otherwise `null`. Update `checked`.
- Authors: `src/data/authors.json`. `editor` is the institutional byline ("sapfde Editorial", links to About). A person gets a profile page once their `bio` is filled. Only use what the author provided; never invent names, bios, photos or experience.
- Related guides are scored on shared metadata in `src/lib/related.ts`; keep `technologies` and `prerequisites` accurate.
- Social images: run `python3 scripts/og.py` after adding or retitling a guide and commit `public/og/`.
- Feeds: `/rss.xml` (English) and `/es/rss.xml` (Spanish).
- Analytics: see `ANALYTICS.md`. Never load an analytics script outside `src/components/Analytics.astro` (it waits for consent); `npm test` fails if a page does. Business events go through `document.dispatchEvent(new CustomEvent('sapfde:track', …))` and carry no personal data.
- Editorial backlog: `EDITORIAL-BACKLOG.md`. Roadmaps with `published: false` in `src/data/roadmaps.ts` are prepared but not built.
- Search is built by Pagefind after `astro build` (`npm run build`). Only guide bodies are indexed.
- Interface text in both languages: `src/i18n.ts`.

## Money

The site earns from four things: newsletter sponsors, the site sponsor slot, paid job posts and FDE partner listings. Prices and payment links are in `src/i18n.ts` (`site.prices`, `site.checkout`).

- **Sponsors** go in `src/data/sponsors.json` (`home` and `guides` slots, with `from` and `to` dates). They are always labelled. Never put a sponsor, affiliate link or paid mention inside guide text, and never let a sponsor affect a guide's status. The sponsor slot is not rendered at the moment; it comes back when the owner opens sales (`site.salesEmail`).
- **Paid jobs** go in `src/data/jobs.json` with `"source": "paid"`, an `expires` date 30 days after publishing, and `"featured": true` for featured posts. Check the role fits (building and running software in customer SAP landscapes) and the link works before adding it.
- Never publish a sponsor or paid job unless the owner says it has been paid.
- After a sponsor or paid job ends, remove it in a PR.

## Writing style

- Plain, specific, practical. Write for a working SAP consultant or engineer.
- Sentence case headings. No marketing language, no emoji.
- Spanish: Spain Spanish, informal "tú". Keep SAP terms in English as practitioners say them (Clean Core, CAP, side-by-side, landscape).
- SAP is a trademark of SAP SE. Do not use SAP logos or imply the site is official.

## Recurring jobs (scheduled tasks)

- **Weekly, Monday:** search public FDE postings (SAP and partners), verify each link works, update `src/data/jobs.json`, open a PR.
- **Weekly, Monday:** also remove paid jobs and sponsors that have ended (`npm run check:content` lists them).
- **Monthly:** run `npm run check:content`. For guides not updated in 180 days, re-check them against SAP documentation and open a PR with proposed changes, a new `updated` date and a history entry.
- **On request:** write a new guide as `status: draft`, in English and Spanish, add it to `EDITORIAL-AUDIT.md` as pending, and open a PR.
