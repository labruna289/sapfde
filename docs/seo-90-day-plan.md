# SEO and editorial execution plan — 15 December 2026

Baseline: main commit 7f5c62f53a1a1912a80f4cdc526863fbc9494eb9. The deployment reported 50 sitemap URLs, 10 intentionally noindex HTML pages, 14 published language versions awaiting full human editorial review and 4 moderate npm vulnerabilities. No current Search Console or Core Web Vitals baseline was available.

## Release gate (before merging)
- Run npm ci, npm run check:content, npm run build, npm test and npm audit --json / npm audit --omit=dev. Inspect advisory IDs and affected lockfile paths; do not use npm audit fix --force blindly.
- Run a browser check locally for keyboard/focus, dark/light contrast and consent (fresh, reject, accept, withdraw); verify no analytics requests before opt-in. Confirm Cloudflare has no extra injected beacon.
- Confirm the owner identity, business address and appropriate private privacy contact in src/i18n.ts. Do not invent these. Do not open paid commercial pages without a real sales contact and working service.
- Stage a CSP in Report-Only after inventorying actual inline scripts and third-party endpoints; enforce only after browser testing.
- Record Lighthouse mobile/desktop measurements, page transfer sizes and real-user CWV when available. Do not report lab data as field INP.

## Days 1–30
- Validate and review both versions of SAP FDE Program (official SAP News August and October 2026 sources added); verify partner and job-posting claims and set publication status only after editorial approval.
- Review CAP purchase-requests example and Analytical CDS tutorial. Activate CDS example in a suitable SAP release and document actual results before publishing. Keep both drafts out of the sitemap until ready.
- Review all 7 existing topic pairs against current SAP documentation; preserve URLs and genuine publication dates. Record AI-assisted documentary verification and automated test evidence; do not require the owner to review each article. Keep unverified claims scoped or remove them; distinguish practical SAP validation from documentation review.
- In Search Console, record clicks, impressions, CTR, query/page combinations, indexed canonical pages, country and device for a 28-day baseline.

## Days 31–60
- Prepare paired EN/ES tutorials in this order: CDS associations vs joins; HANA performance diagnosis; DBA Cockpit expensive statements; BW/4HANA and Datasphere architecture; Business Data Cloud; Analysis for Office troubleshooting. Use synthetic data, version-specific references and reproducible steps. Publish only after review.
- Link every new guide to its topic, a relevant roadmap and related guides; avoid duplicate search intent.
- Distribute reviewed guides using docs/linkedin-posts.md and relevant SAP Community discussions; no automated submissions or paid link schemes.

## Days 61–90
- Compare rolling 28-day Search Console metrics against baseline and inspect high-impression, low-CTR query/page pairs. Adjust titles only when justified; Google can rewrite snippets.
- Check canonical/hreflang, crawl coverage and real-user CWV. Measure editorial output (reviewed topic pairs, broken links, reproducible examples), organic clicks and impressions, and consented engagement. No invented traffic projections.
- Assess affiliate resources only after legal and disclosure requirements are met and partner approvals are obtained.

No production deploy, PR, publication status changes, or private account actions are part of this branch.
