# LinkedIn publication: secure setup and operations

The site deployment and LinkedIn posting are separate. The LinkedIn workflow proposes English guide posts at 09:07 on Tuesday and Thursday (Europe/Madrid). Nothing is posted on a schedule. Monday at 08:23 checks identity and the configured OAuth renewal deadline. Manual dispatch accepts only `check` or `propose`, from the owner on main. The public website and repository visibility do not need to change.

## One-time setup (owner only)

The new workflow deliberately does **not** read the previous repository-wide `LINKEDIN_ACCESS_TOKEN` secret. Publication remains disabled until configured. Do not copy tokens or member identifiers into issues, comments, logs, source control or chat.

1. In GitHub Settings → Environments, create `linkedin-production`. Under deployment branches/tags, allow only the branch `main`. Protect main and the workflow files against untrusted writers. Admins and anyone who can alter main or environment rules remain trusted. GitHub Free supports environments in public repositories; check plan eligibility before making the repository private.
2. In that environment, set secret `LINKEDIN_PRODUCTION_ACCESS_TOKEN` to an OAuth token for your own LinkedIn application/profile. Obtain consent for `openid`, `profile`, and `w_member_social`. Set secret `LINKEDIN_EXPECTED_SUB` to the intended account's application-scoped OIDC subject (from the owner's authorized OAuth sign-in or UserInfo response, using a local trusted client). Do not use the public profile URL or the member display name as the subject.
3. Set environment variable `LINKEDIN_EXPIRES_AT` to the actual OAuth token expiration in UTC ISO 8601 (for example `2027-02-16T12:00:00Z`, **example only**). Calculate it from the issuance timestamp and the provider's `expires_in`, not the first weekly check. Rotate the token and expiry together. A missing or elapsed expiration blocks publishing.
4. Optionally set environment variable `LINKEDIN_VERSION`; the reviewed default is `202610`. Review the [official migration calendar](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/migrations) and validate a replacement before the version sunsets.
5. Confirm the application has the correct LinkedIn product and that the applicable [API terms](https://www.linkedin.com/legal/l/api-terms-of-use) and any additional product terms allow this exact, individually human-approved publication flow. General terms restrict automated posting except where expressly authorized. The repo cannot certify contractual compliance. Never enable unattended posting.
6. Only after confirmation, set **repository** Actions variable `LINKEDIN_PUBLICATION_AUTHORIZED` to exactly `true`. Leave absent or false to disable publication. If desired, first run `check` to verify identity and expiration; this is a real OAuth read and does not create LinkedIn posts or validate write permission. Remove the obsolete repository-wide token secret after migration.

## Approve a proposal

- Review the visible plain-text code block and full link card. The owner may edit **only** the text inside the fenced block. Comment exactly `ok` after reviewing the final version. A fresh comment is required if the approved snapshot changes, an old approval was consumed, or the proposal is refreshed. Do not edit an old comment to approve.
- The first scheduled/manual proposal run upgrades an old open legacy issue (without the queue label and card checksum), replacing its text/card with the current reviewed queue version. It does not publish; review again after the refresh. If a changed proposal is refreshed, any custom edits are reset to the current queue text. Keep a local copy of any edits you want to reapply.
- A closed proposal is skipped; do not reopen discarded or published proposals. Dedicated queue labels preserve identity even if the body is damaged. Do not remove historical workflow labels or delete its issues. If a legacy issue lacks an ID or there are duplicates, the queue stops rather than guessing; reconcile the historical issue with its original queue ID.
- Jobs serialize on a shared job-level concurrency group; unrelated public comments cannot replace pending authorized jobs. GitHub can still delay or drop schedules and has a finite queue.

## Recovery

Before sending a post, the workflow uploads its PNG, rechecks the exact issue and comment, records the `linkedin-attempted` reservation and an attempt marker tied to the approval comment. LinkedIn POST creation is never automatically retried. A 201 response must contain the documented post URN; only then does the script record its link and close the issue.

- A confirmed authentication, API-version or rate-limit rejection (401/403/426/429) releases the reservation but consumes that approval. Resolve the cause and add a new `ok`. Rate limits may last until the provider's daily reset.
- If the result is uncertain (network loss, unexpected status, missing ID, interrupted job, or GitHub bookkeeping failure after a possible post), **do not remove the reservation blindly or rerun the old job**. Check your LinkedIn profile manually. If it was published, close the issue with the confirmed link and keep the reservation. Only if you establish that it was not published, remove `linkedin-attempted` and add a fresh `ok`. If uncertain, keep it blocked; an exactly-once transaction across the two systems is unavailable.
- The original approval's bot marker is retained even after a definitive rejection. Never delete or edit those markers.
- If a thumbnail download or upload fails, no post is sent. The Images API is asynchronous; `w_member_social` does not permit versioned image reads. A successful upload is not a guarantee of later image processing. Do not broaden OAuth access just to poll it.
- Comment/issue checks reduce, but cannot eliminate, the tiny race between the final GitHub check and the independent LinkedIn POST. A close after the request begins cannot cancel it.
- Token checks do not prove write permissions or versioned API access. They publish only a generic identity result and recorded expiration, never the subject, name, token fingerprint or raw remote error bodies. Remove old identity information in existing public tracker history where possible (GitHub issue edit history may retain old data).
- Disable publication immediately by setting `LINKEDIN_PUBLICATION_AUTHORIZED=false`; a job already past its authorization check may still complete. Revoke the grant at LinkedIn if necessary.

## Validation

Run `npm run test:linkedin` (also part of `npm test`). These tests use injected fake GitHub and LinkedIn HTTP responses, synthetic credentials and fixtures. They do not read production credentials, create real issues, upload real images or publish anything. Real write permissions and LinkedIn's live rendering are intentionally not tested. See the [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api), [Images API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/images-api), and [OpenID Connect](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2).
