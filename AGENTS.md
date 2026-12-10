# Architecture Decisions
- Keep shared responsive sizing in global CSS tokens and reusable app-shell variants so every route follows the same breakpoints without duplicating layout rules.
- Keep reward and entitlement changes server-validated; client storage is a cache, not authority.
- Share pure edge-validation rules from `supabase/functions/_shared` so their boundaries can be tested without exposing secrets.
