# Marketing landing preview

Use branch `feat/unit-marketing-landing`. The PR is stacked on the latest committed access-gateway branch, `feat/private-audio-access-gateway` at `d884ce1`. Existing uncommitted production, contractor and sharing UI work is deliberately excluded. No SQL changes are included.

## Local preview

Use the repository's existing dependencies. Set the public Supabase URL and anon/publishable key for an approved test environment in `.env.local`. Never use a service key. Set `NEXT_PUBLIC_SITE_URL` to the canonical public URL of the preview before building. Run `npm run build -- --webpack`, then `npm start`.

Keep preview routes publicly reachable if testing invitations. Confirm the preview `/login`, `/reset-password`, `/invite/**` and `/join/**` redirect destinations are allowed by the selected Supabase project before sending email. A pending invite retains its existing `/invite/[token]` route. Existing Site URL emails arriving at `/` forward their auth fragment to `/login` or `/reset-password`. No Supabase project settings are changed by this PR.

The landing stays visible to signed-in visitors. `/login` restores the session and routes by organization membership. The onboarding query accepts only `artist` or `label` and grants no permissions.

## Tests

Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `npm run build -- --webpack`. Historical lint errors are outside this change. A temporary worktree with a symlinked node_modules directory can fail Turbopack filesystem-root validation.

`tests/landing/browser.mjs` uses Playwright with the installed Chrome binary. It accepts `UNIT_PLAYWRIGHT_MODULE`, `UNIT_CHROME_PATH`, `UNIT_LANDING_URL`, `UNIT_CANONICAL_ORIGIN`, and `UNIT_LANDING_OUTPUT`. Run it against a local production build. It validates sections, anchors, metadata, seven breakpoints, keyboard tabs, mobile navigation, role preferences, password-reset validation, and absence of external requests from the marketing page. Outputs and screenshots default to `/private/tmp/unit-landing-artifacts`.

Mailbox confirmation, delivery of password-reset emails, and a fresh invitation acceptance require a controlled mailbox and approved redirect configuration. The browser test does not send emails or create users.

## Conversion integration

The optional `unit:landing` DOM event contains only `{ name }`. Supported names are `landing_view`, `hero_artist_cta`, `hero_label_cta`, `artist_section_cta`, `label_section_cta`, `signup_started`, `signup_completed`. No analytics transport or persistent event storage is installed. `signup_completed` means the Auth signup call returned successfully and may still require email confirmation.

A future first-party collector can measure landing-to-signup and visitor-to-role-selection using those events. Signup-to-first-asset and signup-to-first-invitation need server-side completion events from their existing workflows. No marketing preview queries live user data.

## Launch dependencies

Private Sharing remains marked in development. Multiple simultaneous label relationships are described as planned because the current cabinet resolves one artist and organization. Add reviewed legal documents and a verified contact only when available. Choose the canonical domain through `NEXT_PUBLIC_SITE_URL`. Review this stacked PR and the existing dependencies before a separate deployment approval.

## Product illustrations

The landing illustrates the mobile cabinet design using two isolated, read-only examples with fictional data. Mira Vey and Sever Records prepare the same single with matching dates, approval states and next steps. These are marketing illustrations, not screenshots of live accounts. Captions and alt text identify their demonstration purpose.

Source is tests/landing/mobile-previews.html. Reproduce captures with tests/landing/capture-mobile-previews.mjs and UNIT_PLAYWRIGHT_MODULE / UNIT_SHARP_MODULE pointing to available installations. The script uses local fonts and never calls Supabase. Each screen is 390 by 740 CSS pixels captured at double density. The landing renders the two mobile assets in the hero, with horizontal scrolling on small screens, and individually in product tabs. The earlier live screenshots have been removed.

Positioning emphasizes efficient, transparent collaboration between labels and artists towards shared results. Label signup remains the primary CTA, and artist signup remains directly available.

## Inline login

The hero includes a compact email/password form, on the right at desktop widths and after the heading and description on mobile. Supabase login/reset code is imported only after an explicit submit/reset action. Both this form and /login use lib/supabase/login-actions.ts, which resolves cabinet destinations through the existing accountHome function. The dedicated login page keeps its session-restoration and invitation behavior. The form never treats a role preference as an authorization grant.
