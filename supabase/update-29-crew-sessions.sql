-- Co-op operations (spec 34, 113, 114, 117, 126): shared mission state for a small crew of players.
-- Additive only. No bank, inventory or player-save writes: the server keeps the shared state, an event log,
-- per-member contribution and a once-only reward claim. Payouts are applied by each client from its claimed share.
create schema if not exists fg_resort_private;
create table if not exists fg_resort_private.crew_sessions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  host uuid not null references public.fg_players(id) on delete cascade,
  job text not null check (char_length(job) between 1 and 24),
  app text not null default 'quiet' check (app in ('quiet','social','loud')),
  status text not null default 'lobby' check (status in ('lobby','live','done','closed')),
  seq integer not null default 0,
  shared jsonb not null default '{}'::jsonb,
  events jsonb not null default '[]'::jsonb,
  result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists fg_resort_private.crew_members (
  session_id uuid not null references fg_resort_private.crew_sessions(id) on delete cascade,
  player_id uuid not null references public.fg_players(id) on delete cascade,
  role text not null check (role in ('inside','overwatch')),
  slot jsonb not null default '{}'::jsonb,
  contrib integer not null default 0,
  claimed boolean not null default false,
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  primary key (session_id, player_id)
);
create index if not exists crew_sessions_host_idx on fg_resort_private.crew_sessions(host, status);
alter table fg_resort_private.crew_sessions enable row level security;
alter table fg_resort_private.crew_members enable row level security;
revoke all on table fg_resort_private.crew_sessions, fg_resort_private.crew_members from public, anon, authenticated;

create or replace function fg_resort_private.crew_me(p_token uuid) returns uuid language sql stable security definer set search_path='' as $$
  select id from public.fg_players where token=p_token $$;

-- the full view a member needs each tick
create or replace function fg_resort_private.crew_view(p_id uuid, p_me uuid, p_after integer) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('id',s.id,'code',s.code,'job',s.job,'app',s.app,'status',s.status,'seq',s.seq,'host',s.host,'me',p_me,'shared',s.shared,'result',s.result,
    'events',coalesce((select jsonb_agg(e) from jsonb_array_elements(s.events) e where (e->>'seq')::int>coalesce(p_after,0)),'[]'::jsonb),
    'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.player_id,'name',g.name,'role',m.role,'slot',m.slot,'contrib',m.contrib,
        'live',m.seen_at>clock_timestamp()-interval '15 seconds') order by m.joined_at)
      from fg_resort_private.crew_members m join public.fg_players g on g.id=m.player_id where m.session_id=s.id),'[]'::jsonb))
  from fg_resort_private.crew_sessions s where s.id=p_id $$;

create or replace function fg_resort_private.crew_create(p_token uuid,p_job text,p_app text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_code text; v_id uuid; k integer;
begin
  v_me:=fg_resort_private.crew_me(p_token); if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  if p_job is null or char_length(p_job) not between 1 and 24 or p_job !~ '^[a-z0-9_]+$' then return jsonb_build_object('error','bad_job'); end if;
  update fg_resort_private.crew_sessions set status='closed',updated_at=now() where host=v_me and status in ('lobby','live');
  for k in 1..8 loop
    v_code:=(select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',1+floor(random()*32)::int,1),'') from generate_series(1,6));
    begin insert into fg_resort_private.crew_sessions(code,host,job,app) values(v_code,v_me,p_job,coalesce(nullif(p_app,''),'quiet')) returning id into v_id; exit;
    exception when unique_violation then v_id:=null; end;
  end loop;
  if v_id is null then return jsonb_build_object('error','try_again'); end if;
  insert into fg_resort_private.crew_members(session_id,player_id,role) values(v_id,v_me,'inside');
  return fg_resort_private.crew_view(v_id,v_me,0);
end $$;

create or replace function fg_resort_private.crew_join(p_token uuid,p_code text,p_role text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_s fg_resort_private.crew_sessions; v_n integer;
begin
  v_me:=fg_resort_private.crew_me(p_token); if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_s from fg_resort_private.crew_sessions where code=upper(trim(p_code)) and status in ('lobby','live') and updated_at>now()-interval '3 hours';
  if v_s.id is null then return jsonb_build_object('error','no_session'); end if;
  if exists(select 1 from fg_resort_private.crew_members where session_id=v_s.id and player_id=v_me) then   -- reconnect
    update fg_resort_private.crew_members set seen_at=clock_timestamp() where session_id=v_s.id and player_id=v_me;
    return fg_resort_private.crew_view(v_s.id,v_me,0); end if;
  select count(*) into v_n from fg_resort_private.crew_members where session_id=v_s.id;
  if v_n>=4 then return jsonb_build_object('error','full'); end if;
  insert into fg_resort_private.crew_members(session_id,player_id,role) values(v_s.id,v_me,case when p_role='inside' and not exists(select 1 from fg_resort_private.crew_members where session_id=v_s.id and role='inside') then 'inside' else 'overwatch' end);
  return fg_resort_private.crew_view(v_s.id,v_me,0);
end $$;

-- One call per tick: refresh my slot, append my events (whitelisted, capped), host-only shared state, host transfer.
create or replace function fg_resort_private.crew_sync(p_token uuid,p_id uuid,p_after integer,p_slot jsonb,p_events jsonb,p_shared jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_s fg_resort_private.crew_sessions; e jsonb; v_k text; v_w integer; v_new jsonb:='[]'::jsonb; v_seq integer; v_host uuid; v_role text;
begin
  v_me:=fg_resort_private.crew_me(p_token); if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_s from fg_resort_private.crew_sessions where id=p_id for update;
  if v_s.id is null or not exists(select 1 from fg_resort_private.crew_members where session_id=p_id and player_id=v_me) then return jsonb_build_object('error','not_member'); end if;
  update fg_resort_private.crew_members set seen_at=clock_timestamp(),
    slot=case when p_slot is not null and jsonb_typeof(p_slot)='object' and octet_length(p_slot::text)<=1024 then p_slot else slot end
    where session_id=p_id and player_id=v_me;
  v_seq:=v_s.seq; select role into v_role from fg_resort_private.crew_members where session_id=p_id and player_id=v_me;
  if v_s.status<>'closed' and p_events is not null and jsonb_typeof(p_events)='array' then
    for e in select value from jsonb_array_elements(p_events) limit 10 loop
      v_k:=e->>'k';
      v_w:=case v_k when 'objective' then 3 when 'escape' then 3 when 'jam' then 1 when 'lure' then 1 when 'bypass' then 1 when 'reset' then 1 when 'ping' then 0 when 'start' then 0 when 'finish' then 0 when 'say' then 0 when 'alarm' then 0 when 'bust' then 0 when 'stage' then 0 else null end;
      if v_w is null then continue; end if;
      if v_k in ('start','finish','stage','alarm','bust') and v_me<>v_s.host and v_role<>'inside' then continue; end if;
      v_seq:=v_seq+1;
      v_new:=v_new||jsonb_build_array(jsonb_build_object('seq',v_seq,'k',v_k,'by',v_me,'at',floor(extract(epoch from clock_timestamp())*1000),
        'x',case when jsonb_typeof(e->'x')='number' then e->'x' end,'y',case when jsonb_typeof(e->'y')='number' then e->'y' end,
        'v',case when jsonb_typeof(e->'v') in ('number','string') and octet_length((e->'v')::text)<=40 then e->'v' end));
      if v_w>0 then update fg_resort_private.crew_members set contrib=contrib+v_w where session_id=p_id and player_id=v_me; end if;
      if v_k='start' and v_s.status='lobby' then v_s.status:='live'; end if;
      if v_k='finish' and v_s.status='live' then v_s.status:='done';
        v_s.result:=jsonb_build_object('ok',coalesce((e->>'ok')::boolean,false),'take',least(greatest(coalesce((e->>'take')::bigint,0),0),2000000000000),'stars',least(greatest(coalesce((e->>'stars')::int,0),0),3)); end if;
    end loop;
  end if;
  -- host: the live infiltrator if there is one (they run the simulation); otherwise the current host while live; otherwise the most recently seen member
  select player_id into v_host from fg_resort_private.crew_members where session_id=p_id and role='inside' and seen_at>clock_timestamp()-interval '20 seconds';
  if v_host is null then select player_id into v_host from fg_resort_private.crew_members where session_id=p_id and player_id=v_s.host and seen_at>clock_timestamp()-interval '20 seconds'; end if;
  if v_host is null then select player_id into v_host from fg_resort_private.crew_members where session_id=p_id order by seen_at desc limit 1; end if;
  update fg_resort_private.crew_sessions set seq=v_seq, status=v_s.status, result=v_s.result, host=v_host,
    events=(select coalesce(jsonb_agg(x order by (x->>'seq')::int),'[]'::jsonb) from (select x from jsonb_array_elements(events||v_new) x order by (x->>'seq')::int desc limit 80) t),
    shared=case when (v_me=v_host or v_role='inside') and p_shared is not null and jsonb_typeof(p_shared)='object' and octet_length(p_shared::text)<=6144 then p_shared else shared end,
    updated_at=now() where id=p_id;
  return fg_resort_private.crew_view(p_id,v_me,p_after);
end $$;

-- Contribution-aware share, claimable exactly once per member after a successful finish.
create or replace function fg_resort_private.crew_claim(p_token uuid,p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_s fg_resort_private.crew_sessions; v_mine integer; v_tot integer; v_n integer; v_share numeric;
begin
  v_me:=fg_resort_private.crew_me(p_token); if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_s from fg_resort_private.crew_sessions where id=p_id;
  if v_s.id is null or v_s.status<>'done' then return jsonb_build_object('error','not_done'); end if;
  update fg_resort_private.crew_members set claimed=true where session_id=p_id and player_id=v_me and not claimed returning contrib into v_mine;
  if v_mine is null then return jsonb_build_object('error','already_claimed'); end if;
  select coalesce(sum(contrib),0),count(*) into v_tot,v_n from fg_resort_private.crew_members where session_id=p_id;
  v_share:=0.5/greatest(v_n,1)+0.5*(case when v_tot>0 then v_mine::numeric/v_tot else 1.0/greatest(v_n,1) end);   -- supporters are never shut out
  return jsonb_build_object('share',round(v_share,4),'contrib',v_mine,'total',v_tot,'members',v_n,'result',v_s.result);
end $$;

create or replace function fg_resort_private.crew_leave(p_token uuid,p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid;
begin
  v_me:=fg_resort_private.crew_me(p_token); if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  update fg_resort_private.crew_members set seen_at=now()-interval '1 hour' where session_id=p_id and player_id=v_me;
  update fg_resort_private.crew_sessions set status='closed',updated_at=now() where id=p_id and status in ('lobby','live')
    and not exists(select 1 from fg_resort_private.crew_members where session_id=p_id and seen_at>clock_timestamp()-interval '15 seconds');
  return jsonb_build_object('ok',true);
end $$;

do $$ declare f text; begin
  foreach f in array array['crew_me(uuid)','crew_view(uuid,uuid,integer)','crew_create(uuid,text,text)','crew_join(uuid,text,text)','crew_sync(uuid,uuid,integer,jsonb,jsonb,jsonb)','crew_claim(uuid,uuid)','crew_leave(uuid,uuid)'] loop
    execute 'revoke all on function fg_resort_private.'||f||' from public';
  end loop;
  foreach f in array array['crew_create(uuid,text,text)','crew_join(uuid,text,text)','crew_sync(uuid,uuid,integer,jsonb,jsonb,jsonb)','crew_claim(uuid,uuid)','crew_leave(uuid,uuid)'] loop
    execute 'grant execute on function fg_resort_private.'||f||' to anon, authenticated';
  end loop; end $$;

create or replace function public.fg_crew_create(p_token uuid,p_job text,p_app text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.crew_create(p_token,p_job,p_app) $$;
create or replace function public.fg_crew_join(p_token uuid,p_code text,p_role text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.crew_join(p_token,p_code,p_role) $$;
create or replace function public.fg_crew_sync(p_token uuid,p_id uuid,p_after integer,p_slot jsonb,p_events jsonb,p_shared jsonb) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.crew_sync(p_token,p_id,p_after,p_slot,p_events,p_shared) $$;
create or replace function public.fg_crew_claim(p_token uuid,p_id uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.crew_claim(p_token,p_id) $$;
create or replace function public.fg_crew_leave(p_token uuid,p_id uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.crew_leave(p_token,p_id) $$;
do $$ declare f text; begin
  foreach f in array array['fg_crew_create(uuid,text,text)','fg_crew_join(uuid,text,text)','fg_crew_sync(uuid,uuid,integer,jsonb,jsonb,jsonb)','fg_crew_claim(uuid,uuid)','fg_crew_leave(uuid,uuid)'] loop
    execute 'revoke all on function public.'||f||' from public'; execute 'grant execute on function public.'||f||' to anon, authenticated';
  end loop; end $$;
