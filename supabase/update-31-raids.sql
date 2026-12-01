-- Consensual simulated safe-house raids (spec 23, 120). Additive only.
-- A defender opts in by publishing a defence snapshot (facilities, dogs, guards, cameras, rating — no property). An attacker
-- offers a raid with an optional equal fictional stake; the defender must accept (consent). The snapshot is frozen into the
-- raid at acceptance. The attacker plays it; the server records the result once; each side claims its payout exactly once.
-- Nothing a player owns is ever taken: only the agreed stake changes hands. Unanswered offers expire after 24 h (refund).
create schema if not exists fg_resort_private;
create table if not exists fg_resort_private.raid_defense (
  player_id uuid primary key references public.fg_players(id) on delete cascade,
  layout jsonb not null default '{}'::jsonb check (octet_length(layout::text) <= 2048),
  open boolean not null default true, updated_at timestamptz not null default now());
create table if not exists fg_resort_private.raids (
  id uuid primary key default gen_random_uuid(),
  attacker uuid not null references public.fg_players(id) on delete cascade,
  defender uuid not null references public.fg_players(id) on delete cascade,
  stake bigint not null default 0 check (stake >= 0 and stake <= 100000000000),
  status text not null default 'offered' check (status in ('offered','accepted','declined','done')),
  layout jsonb, result jsonb, att_claimed boolean not null default false, def_claimed boolean not null default false,
  created_at timestamptz not null default now(), accepted_at timestamptz, done_at timestamptz,
  check (attacker <> defender));
create index if not exists raids_att_idx on fg_resort_private.raids(attacker, created_at desc);
create index if not exists raids_def_idx on fg_resort_private.raids(defender, created_at desc);
alter table fg_resort_private.raid_defense enable row level security; alter table fg_resort_private.raids enable row level security;
revoke all on table fg_resort_private.raid_defense, fg_resort_private.raids from public, anon, authenticated;

create or replace function fg_resort_private.raid_list(p_me uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('me',p_me,'open',coalesce((select open from fg_resort_private.raid_defense where player_id=p_me),false),
    'raids',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'role',case when r.attacker=p_me then 'attacker' else 'defender' end,
      'other',case when r.attacker=p_me then gd.name else ga.name end,'stake',r.stake,
      'status',case when r.status='offered' and r.created_at<now()-interval '24 hours' then 'expired' else r.status end,
      'layout',case when r.attacker=p_me and r.status='accepted' then r.layout end,'result',r.result,
      'claimed',case when r.attacker=p_me then r.att_claimed else r.def_claimed end) order by r.created_at desc)
      from fg_resort_private.raids r join public.fg_players ga on ga.id=r.attacker join public.fg_players gd on gd.id=r.defender
      where (r.attacker=p_me or r.defender=p_me) and r.created_at>now()-interval '7 days'),'[]'::jsonb)) $$;

create or replace function fg_resort_private.raid_get(p_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; begin select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if; return fg_resort_private.raid_list(v_me); end $$;

create or replace function fg_resort_private.raid_publish(p_token uuid,p_layout jsonb,p_open boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  if p_layout is null or jsonb_typeof(p_layout)<>'object' or octet_length(p_layout::text)>2048 then return jsonb_build_object('error','bad_layout'); end if;
  insert into fg_resort_private.raid_defense(player_id,layout,open,updated_at) values(v_me,p_layout,coalesce(p_open,true),now())
    on conflict(player_id) do update set layout=excluded.layout,open=excluded.open,updated_at=now();
  return fg_resort_private.raid_list(v_me);
end $$;

create or replace function fg_resort_private.raid_offer(p_token uuid,p_name text,p_stake bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_def uuid;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select id into v_def from public.fg_players where name_key=lower(trim(coalesce(p_name,''))) or (name_key is null and lower(name)=lower(trim(coalesce(p_name,'')))) limit 1;
  if v_def is null then return jsonb_build_object('error','no_player'); end if;
  if v_def=v_me then return jsonb_build_object('error','self'); end if;
  if not exists(select 1 from fg_resort_private.raid_defense where player_id=v_def and open) then return jsonb_build_object('error','not_open'); end if;
  if coalesce(p_stake,0)<0 or coalesce(p_stake,0)>100000000000 then return jsonb_build_object('error','bad_stake'); end if;
  if exists(select 1 from fg_resort_private.raids where attacker=v_me and defender=v_def and (status in ('offered','accepted') and created_at>now()-interval '24 hours' or created_at>now()-interval '20 hours' and status='done')) then return jsonb_build_object('error','already'); end if;
  if (select count(*) from fg_resort_private.raids where attacker=v_me and created_at>now()-interval '24 hours')>=3 then return jsonb_build_object('error','daily_limit'); end if;
  insert into fg_resort_private.raids(attacker,defender,stake) values(v_me,v_def,coalesce(p_stake,0));
  return fg_resort_private.raid_list(v_me);
end $$;

create or replace function fg_resort_private.raid_answer(p_token uuid,p_id uuid,p_ok boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_r fg_resort_private.raids; v_lay jsonb;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_r from fg_resort_private.raids where id=p_id and defender=v_me for update;
  if v_r.id is null or v_r.status<>'offered' or v_r.created_at<now()-interval '24 hours' then return jsonb_build_object('error','not_open'); end if;
  if p_ok then select layout into v_lay from fg_resort_private.raid_defense where player_id=v_me;
    update fg_resort_private.raids set status='accepted',accepted_at=now(),layout=coalesce(v_lay,'{}'::jsonb) where id=p_id;
  else update fg_resort_private.raids set status='declined' where id=p_id; end if;
  return fg_resort_private.raid_list(v_me);
end $$;

create or replace function fg_resort_private.raid_finish(p_token uuid,p_id uuid,p_ok boolean,p_stars integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  update fg_resort_private.raids set status='done',done_at=now(),result=jsonb_build_object('ok',coalesce(p_ok,false),'stars',least(greatest(coalesce(p_stars,0),0),3))
    where id=p_id and attacker=v_me and status='accepted';
  if not found then return jsonb_build_object('error','not_accepted'); end if;
  return fg_resort_private.raid_list(v_me);
end $$;

-- payouts: winner takes both stakes; declined/expired offers refund the attacker's stake; each side claims once
create or replace function fg_resort_private.raid_claim(p_token uuid,p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_r fg_resort_private.raids; v_amt bigint:=0; v_att boolean;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_r from fg_resort_private.raids where id=p_id and (attacker=v_me or defender=v_me) for update; if v_r.id is null then return jsonb_build_object('error','no_raid'); end if;
  v_att:=v_r.attacker=v_me;
  if (v_att and v_r.att_claimed) or (not v_att and v_r.def_claimed) then return jsonb_build_object('error','already_claimed'); end if;
  if v_r.status='done' then v_amt:=case when (v_r.result->>'ok')::boolean=v_att then v_r.stake*2 else 0 end;
  elsif v_att and (v_r.status='declined' or (v_r.status='offered' and v_r.created_at<now()-interval '24 hours')) then v_amt:=v_r.stake;
  elsif not v_att and v_r.status='declined' then v_amt:=0;
  else return jsonb_build_object('error','not_settled'); end if;
  if v_att then update fg_resort_private.raids set att_claimed=true where id=p_id; else update fg_resort_private.raids set def_claimed=true where id=p_id; end if;
  return jsonb_build_object('amount',v_amt,'result',v_r.result,'status',v_r.status);
end $$;

do $$ declare f text; begin
  execute 'revoke all on function fg_resort_private.raid_list(uuid) from public';
  foreach f in array array['raid_get(uuid)','raid_publish(uuid,jsonb,boolean)','raid_offer(uuid,text,bigint)','raid_answer(uuid,uuid,boolean)','raid_finish(uuid,uuid,boolean,integer)','raid_claim(uuid,uuid)'] loop
    execute 'revoke all on function fg_resort_private.'||f||' from public'; execute 'grant execute on function fg_resort_private.'||f||' to anon, authenticated'; end loop; end $$;
create or replace function public.fg_raid_get(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_get(p_token) $$;
create or replace function public.fg_raid_publish(p_token uuid,p_layout jsonb,p_open boolean) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_publish(p_token,p_layout,p_open) $$;
create or replace function public.fg_raid_offer(p_token uuid,p_name text,p_stake bigint) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_offer(p_token,p_name,p_stake) $$;
create or replace function public.fg_raid_answer(p_token uuid,p_id uuid,p_ok boolean) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_answer(p_token,p_id,p_ok) $$;
create or replace function public.fg_raid_finish(p_token uuid,p_id uuid,p_ok boolean,p_stars integer) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_finish(p_token,p_id,p_ok,p_stars) $$;
create or replace function public.fg_raid_claim(p_token uuid,p_id uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.raid_claim(p_token,p_id) $$;
do $$ declare f text; begin
  foreach f in array array['fg_raid_get(uuid)','fg_raid_publish(uuid,jsonb,boolean)','fg_raid_offer(uuid,text,bigint)','fg_raid_answer(uuid,uuid,boolean)','fg_raid_finish(uuid,uuid,boolean,integer)','fg_raid_claim(uuid,uuid)'] loop
    execute 'revoke all on function public.'||f||' from public'; execute 'grant execute on function public.'||f||' to anon, authenticated'; end loop; end $$;
