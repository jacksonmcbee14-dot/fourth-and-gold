# Data migrations

- Location: `supabase/*.sql`, applied manually in order (update-3 … update-28). Latest: `update-28-presence.sql` (opt-in presence, no save writes).
- This session: **no new migrations**. New client fields are additive inside the save blob: `S.openingAway` (temporary objective while away from the Grounds), `S.horse` (only created when the player had none, at Campaign Mission 05).
- Rules: additive only; back up `fg_players` before any migration touching `state`; never use production accounts for destructive tests.

- 2026-12-01: `S.npc` (client save, additive): rel, mem, h2h, sk, met, cd, fav, freeRound, lastInvite. Created lazily; never removes existing keys. No SQL migration.
- 2026-12-01: `S.casino` (client save, additive): found, mem, pw, tours, rep, repDay/repToday, trophies, freeroll, at, tlive (live buy-in; refunded on next load). No SQL migration.
- 2026-12-01: `S.ops` (client save, additive): unlocked, xp, heat/fheat {v,at}, crew {hired,lvl,xp,loyal,jobs}, kit, done {stars,runs,best}, cd. No SQL migration.
- 2026-12-01: `S.sh` (client save, additive): fac, dogs, staff, log, rating, disg, payDay/payAt, lastInc. Existing S.pet, S.lodge, homes untouched. No SQL migration.
- 2026-12-01: **supabase/update-29-crew-sessions.sql** applied to production. New private tables `fg_resort_private.crew_sessions`, `crew_members` (RLS on, no direct grants); public RPC wrappers fg_crew_create/join/sync/claim/leave. Additive; no existing table changed. Client: `S.ops.crewSess`, `S.ops.coop`.
- 2026-12-01: **supabase/update-30-organizations.sql** applied to production. New private tables orgs, org_members (one org per player), org_withdrawals, org_log, org_points, org_member_day, org_trophies (RLS on, no direct grants) + public fg_org_* RPCs. Additive. Client: `S.org` cache (name, tag, emblem, trophy count).
- 2026-12-01: **supabase/update-31-raids.sql** applied to production: private raid_defense, raids (RLS on, no direct grants) + public fg_raid_* RPCs. Additive.
- 2026-12-01: **supabase/update-32-org-ventures.sql** applied to production: private org_ventures, org_proposals + fg_venture_* RPCs (fixed share prices, bounded formula). Client: `S.biz` (personal stakes, additive).
