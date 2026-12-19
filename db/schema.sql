-- Pastebin Lite schema. Safe to run repeatedly.

CREATE TABLE IF NOT EXISTS pastes (
  id          TEXT PRIMARY KEY,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL,
  -- NULL means the paste never expires by time.
  expires_at  TIMESTAMPTZ,
  -- NULL means unlimited views.
  max_views   INTEGER CHECK (max_views IS NULL OR max_views >= 1),
  view_count  INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0)
);
