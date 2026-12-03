/** Optional in-memory integration point. No transport, persistence, identifiers or external trackers. */
export type LandingEvent =
  | "landing_view"
  | "hero_artist_cta"
  | "hero_label_cta"
  | "artist_section_cta"
  | "label_section_cta"
  | "signup_started"
  | "signup_completed";
export function emitLandingEvent(name: LandingEvent) {
  window.dispatchEvent(new CustomEvent("unit:landing", { detail: { name } }));
}
