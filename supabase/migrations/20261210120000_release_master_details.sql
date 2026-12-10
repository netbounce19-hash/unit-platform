-- Nullable for releases created before the master upload form.
alter table public.releases
  add column genre text check (char_length(btrim(genre)) between 1 and 80),
  add column duration_seconds integer check (duration_seconds between 1 and 599999),
  add column track_version text check (track_version in ('instrumental', 'full')),
  add constraint release_master_details_complete check (
    num_nonnulls(genre, duration_seconds, track_version) in (0, 3)
  );
