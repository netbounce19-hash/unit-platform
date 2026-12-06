# UNIT landing preview

The active homepage is a minimal UNIT Artist composition. The left contains the name, online-platform positioning and collaboration description over the interactive grid. The right contains login, account-type selection and role-aware registration. A highlighted dark waitlist footer spans the bottom of the complete composition on desktop and follows login on mobile. There are no images, orange signup banner, feedback section, feature lists or artificial statistics.

## Preview and authentication

Branch feat/unit-marketing-landing is stacked on feat/private-audio-access-gateway at d884ce1. No SQL, worker or gateway changes are included. Unrelated original-workspace changes are excluded.

Set the existing public Supabase URL/key and NEXT_PUBLIC_SITE_URL for an approved test environment in .env.local. Build with npm run build -- --webpack, then npm start. Never use a service key. Auth redirect destinations must be approved in that environment before mailbox testing.

The inline form and /login share lib/supabase/login-actions.ts. Supabase login/reset code is imported after an explicit submit/reset action. Cabinet destinations use accountHome membership logic. The dedicated page retains session restoration and pending-invite routing. Old Site URL auth fragments forward from / to the existing login/recovery routes. Role signup links are onboarding preferences only.

## Visual interaction

The supplied InteractiveGrid in components/ui/interactive-grid.tsx uses 41.6px cells that highlight under the pointer and fade over 1 second. Events are coalesced with requestAnimationFrame. Resize, bounds and cleanup are handled. Mouse, pen and single-finger touch highlight cells. Passive touch listeners preserve native scrolling and pinch gestures. A 120ms release delay lets quick taps paint before fading. Reduced-motion preferences disable the grid. A small heading entry lasts 600ms and stays readable from its first paint. The login panel is stable. There is no continuous animation.

## Verification

Run npx tsc --noEmit, npm run lint and npm run build -- --webpack. The historic repository-wide lint baseline is 36 errors / 34 warnings. Default Turbopack previously failed filesystem-root validation for symlinked worktree dependencies.

Tests in tests/landing/browser.mjs run against a local production build using Playwright and installed Chrome. Supported overrides are UNIT_PLAYWRIGHT_MODULE, UNIT_CHROME_PATH, UNIT_LANDING_URL, UNIT_CANONICAL_ORIGIN and UNIT_LANDING_OUTPUT. Tests verify metadata, image/feedback removal, bottom waitlist position, seven widths (320–1440), login placement, password-reset validation, role signup and absence of external marketing requests. Screenshots default to /private/tmp/unit-landing-artifacts. tests/landing/mobile-grid.mjs exercises actual Chromium touch gestures at four phone widths, native scrolling, tap/drag fading, links, input focus and reduced motion. Physical iOS/Android devices still need a manual check.

Mailbox confirmation, delivery of reset emails and fresh invitation acceptance need a controlled mailbox. No auth settings are modified. The approved landing was published on Beget at https://unit.45-12-238-136.sslip.io/ on 2026-12-03. Landing/auth integration files were overlaid onto the existing Beget source snapshot, retaining its current cabinets, account-home routing and standalone deployment configuration. The Telegram waitlist uses a persistent private host directory at /opt/unit-data/waitlist. No database migrations, Auth settings or media worker changes were applied.

## Waitlist storage

The landing includes account-type selection and role-aware registration inside the login panel. Account type is a UI preference; existing membership determines the destination after authentication.

The Telegram waitlist is expanded by default so its username field is immediately visible. It posts to /api/waitlist and saves only a normalized public username and timestamp on the application's own server. No Supabase migration, credentials or external data service is required. Set UNIT_WAITLIST_DIR to an absolute private directory on a persistent writable filesystem, outside public/. The local preview uses /private/tmp/unit-waitlist-preview. Without a configured writable directory the API returns 503 and the UI shows an error.

Before deploying on Beget, mount a persistent host directory or named Docker volume at /var/lib/unit/waitlist, set UNIT_WAITLIST_DIR=/var/lib/unit/waitlist, and ensure the application's runtime user can write it. Container replacement must reuse this volume. Back up this directory with the other application data. Entries are private 0600 JSON files named by a hash of the normalized handle. There is no public listing endpoint. Authorized operators can review the files on the server. No automatic Telegram messages are sent.

Atomic temporary-file writes, fsync and hard-link publication preserve one complete entry per username across concurrent submissions. Duplicate submissions return the same success response. The route checks same-origin requests, bounds payloads, validates usernames, includes a honeypot and limits valid submissions to 60/minute per application process. This backpressure is for the single-VPS deployment; it is not a distributed rate limiter.

## Approved Figma revision — 2026-12-07

The landing follows desktop node 7:94 and mobile node 7:161 in Figma file dxtbeTgaxQie6n3ppQSxOF. Archivo Narrow 600 is locally hosted for UNIT ARTIST (88px desktop, 50px mobile); Familjen Grotesk is assigned to the description, with browser fallback for glyphs absent from that font. Both fonts include their OFL licenses. The header wordmark has no added letter spacing before its red dot.

Four header buttons open native modal information panels with the approved Figma copy (10:103, 10:113, 10:123, 10:133). The mobile menu follows 10:143. Escape, close, outside click, keyboard focus containment and trigger focus return are supported. The early-access panel links to and focuses the Telegram field. No prices or external links were introduced. The dark waitlist is always expanded, with an early-access marker, responsive copy and a pill submit button. Its existing validation/submission and private storage route are unchanged.

Additional regression commands: `node tests/landing/navigation.mjs` and `node tests/landing/auth-flows.mjs`, with the same Playwright overrides as above. The latter intercepts all external requests: it verifies existing artist/label membership routing independent of the selected onboarding role, pending invitation routing, invalid credentials and the recovery request. It does not assert real account sign-in or email delivery. Browser waitlist success/failure responses are mocked so the browser suite can run against production without adding records. Actual private persistence/concurrency is covered by the localhost-only waitlist test.

For Beget, overlay only the four changed landing files, the new HeaderNavigation component and four font/license files onto a snapshot of the existing live application. Preserve the existing standalone configuration, account-home implementation, cabinet sources, Docker/Compose settings, environment and `/opt/unit-data/waitlist` mount. Build the snapshot before replacing the app container, retain the previous image/source for rollback, and verify old waitlist file checksums and volume mounts afterwards. Do not deploy the branch wholesale over the independently maintained Beget snapshot.
