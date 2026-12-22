-- ═══════════════════════════════════════════════════════════════
-- Signoff — the name a reviewer gives when they approve or ask for changes
-- Run this in the Supabase SQL Editor. Safe to re-run.
-- ═══════════════════════════════════════════════════════════════

-- The review page never required a login, so nothing on a post recorded
-- WHO on the client's side signed off — only the client workspace as a
-- whole, via the review token. A reviewer can now give their name (it's
-- optional, so this is nullable and falls back to the client's business
-- name everywhere it's displayed), and it's overwritten on every status
-- change rather than kept as a history — same as status_changed_at, which
-- this column sits beside.
alter table posts add column if not exists status_changed_by text;
