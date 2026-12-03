# UNIT landing preview

The active homepage is a minimal, responsive split composition inspired by the supplied constructivist reference. A light, schematic vinyl artwork sits on the left with the positioning and slogan. The right contains registration, inline login, and feedback. There are no feature grids, artificial statistics or product screenshots on the homepage.

## Preview and authentication

Branch feat/unit-marketing-landing is stacked on feat/private-audio-access-gateway at d884ce1. No SQL, worker or gateway changes are included. Unrelated original-workspace changes are excluded.

Set the existing public Supabase URL/key and NEXT_PUBLIC_SITE_URL for an approved test environment in .env.local. Build with npm run build -- --webpack, then npm start. Never use a service key. Auth redirect destinations must be approved in that environment before mailbox testing.

The inline form and /login share lib/supabase/login-actions.ts. Supabase login/reset code is imported after an explicit submit/reset action. Cabinet destinations use accountHome membership logic. The dedicated page retains session restoration and pending-invite routing. Old Site URL auth fragments forward from / to the existing login/recovery routes. Role signup links are onboarding preferences only.

## Feedback and artwork

The user-confirmed feedback recipient is yanetworth@yandex.ru. The feedback link opens a mailto draft in the visitor's email application. It does not claim delivery, collect contact data into a new database or use a mailing service.

The texture is generated for UNIT and stored in public/landing/unit-vinyl-light.webp. It combines sparse record outlines, light paper texture and constructivist geometry. Text uses dark ink. The supplied InteractiveGrid component is integrated in components/ui/interactive-grid.tsx. Its 52px cells highlight under the pointer and fade out over 1 second. Events are coalesced with requestAnimationFrame, resize and both row/column bounds are handled, and listeners/observers are cleaned up. The effect is disabled for touch and reduced-motion preferences. The artwork itself is static. A small heading entry lasts 600ms while remaining readable from the first paint. The login panel stays stable. There is no continuous animation. Reduced motion also disables the heading entry. Text, grid lines and the actual interface are rendered in code.

## Verification

Run npx tsc --noEmit, npm run lint and npm run build -- --webpack. The historic repository-wide lint baseline is 36 errors / 34 warnings. Default Turbopack previously failed filesystem-root validation for symlinked worktree dependencies.

Tests in tests/landing/browser.mjs run against a local production build using Playwright and installed Chrome. Supported overrides are UNIT_PLAYWRIGHT_MODULE, UNIT_CHROME_PATH, UNIT_LANDING_URL, UNIT_CANONICAL_ORIGIN and UNIT_LANDING_OUTPUT. Tests verify metadata, the feedback recipient, seven widths (320–1440), login placement, password-reset validation, role signup and absence of external marketing requests. Screenshots default to /private/tmp/unit-landing-artifacts.

Mailbox confirmation, delivery of reset emails and fresh invitation acceptance need a controlled mailbox. No auth settings are modified. No production deployment is performed by this branch.
