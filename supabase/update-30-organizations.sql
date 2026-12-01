-- Player organizations (spec 112, 115, 118, 119, 122). Additive only; no existing table changes.
-- One organization per player. Shared fund with approval-gated withdrawals (a different officer/founder must approve unless
-- you're the only member), once-only claims, weekly team points with a per-member daily cap, trophies, and an activity log.
create schema if not exists fg_resort_private;
create table if not exists fg_resort_private.orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 24),
  name_key text not null unique,
  tag text not null check (tag ~ '^[A-Z0-9]{2,4}$'),
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  emblem jsonb not null default '{}'::jsonb,
  founder uuid not null references public.fg_players(id) on delete cascade,
  fund bigint not null default 0 check (fund >= 0),
  created_at timestamptz not null default now());
create table if not exists fg_resort_private.org_members (
  org_id uuid not null references fg_resort_private.orgs(id) on delete cascade,
  player_id uuid not null unique references public.fg_players(id) on delete cascade,
  role text not null default 'member' check (role in ('founder','officer','member')),
  deposited bigint not null default 0, pts integer not null default 0,
  joined_at timestamptz not null default now(), primary key (org_id, player_id));
create table if not exists fg_resort_private.org_withdrawals (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references fg_resort_private.orgs(id) on delete cascade,
  requester uuid not null references public.fg_players(id) on delete cascade, amount bigint not null check (amount > 0),
  reason text not null default '' check (char_length(reason) <= 60), status text not null default 'pending' check (status in ('pending','approved','denied','claimed')),
  approver uuid, created_at timestamptz not null default now());
create table if not exists fg_resort_private.org_log (id bigserial primary key, org_id uuid not null references fg_resort_private.orgs(id) on delete cascade, at timestamptz not null default now(), kind text not null, text text not null);
create table if not exists fg_resort_private.org_points (org_id uuid not null references fg_resort_private.orgs(id) on delete cascade, week text not null, pts integer not null default 0, primary key (org_id, week));
create table if not exists fg_resort_private.org_member_day (player_id uuid not null references public.fg_players(id) on delete cascade, day date not null, pts integer not null default 0, primary key (player_id, day));
create table if not exists fg_resort_private.org_trophies (org_id uuid not null references fg_resort_private.orgs(id) on delete cascade, key text not null, label text not null, by uuid, at timestamptz not null default now(), primary key (org_id, key));
alter table fg_resort_private.orgs enable row level security; alter table fg_resort_private.org_members enable row level security; alter table fg_resort_private.org_withdrawals enable row level security;
alter table fg_resort_private.org_log enable row level security; alter table fg_resort_private.org_points enable row level security; alter table fg_resort_private.org_member_day enable row level security; alter table fg_resort_private.org_trophies enable row level security;
revoke all on table fg_resort_private.orgs, fg_resort_private.org_members, fg_resort_private.org_withdrawals, fg_resort_private.org_log, fg_resort_private.org_points, fg_resort_private.org_member_day, fg_resort_private.org_trophies from public, anon, authenticated;

create or replace function fg_resort_private.org_week() returns text language sql stable set search_path='' as $$ select to_char(now() at time zone 'utc','IYYY-IW') $$;
create or replace function fg_resort_private.org_say(p_org uuid,p_kind text,p_text text) returns void language sql security definer set search_path='' as $$
  insert into fg_resort_private.org_log(org_id,kind,text) values(p_org,p_kind,left(p_text,120));
  delete from fg_resort_private.org_log where org_id=p_org and id not in (select id from fg_resort_private.org_log where org_id=p_org order by id desc limit 40) $$;
create or replace function fg_resort_private.org_view(p_me uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select case when o.id is null then jsonb_build_object('org',null) else jsonb_build_object('org',jsonb_build_object('id',o.id,'name',o.name,'tag',o.tag,'code',o.code,'emblem',o.emblem,'fund',o.fund,'founder',o.founder),
    'me',p_me,'myRole',m.role,
    'members',(select jsonb_agg(jsonb_build_object('id',x.player_id,'name',g.name,'role',x.role,'deposited',x.deposited,'pts',x.pts) order by x.joined_at) from fg_resort_private.org_members x join public.fg_players g on g.id=x.player_id where x.org_id=o.id),
    'withdrawals',coalesce((select jsonb_agg(jsonb_build_object('id',w.id,'by',w.requester,'byName',g.name,'amount',w.amount,'reason',w.reason,'status',w.status) order by w.created_at desc) from fg_resort_private.org_withdrawals w join public.fg_players g on g.id=w.requester where w.org_id=o.id and (w.status in ('pending','approved') or w.created_at>now()-interval '2 days')),'[]'::jsonb),
    'log',coalesce((select jsonb_agg(jsonb_build_object('at',l.at,'kind',l.kind,'text',l.text) order by l.id desc) from fg_resort_private.org_log l where l.org_id=o.id),'[]'::jsonb),
    'trophies',coalesce((select jsonb_agg(jsonb_build_object('key',t.key,'label',t.label,'at',t.at) order by t.at) from fg_resort_private.org_trophies t where t.org_id=o.id),'[]'::jsonb),
    'week',coalesce((select pts from fg_resort_private.org_points where org_id=o.id and week=fg_resort_private.org_week()),0)) end
  from (select p_me as me) q left join fg_resort_private.org_members m on m.player_id=p_me left join fg_resort_private.orgs o on o.id=m.org_id $$;

create or replace function fg_resort_private.org_create(p_token uuid,p_name text,p_tag text,p_emblem jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_id uuid; v_code text; k int; v_name text:=trim(regexp_replace(coalesce(p_name,''),'\s+',' ','g'));
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  if exists(select 1 from fg_resort_private.org_members where player_id=v_me) then return jsonb_build_object('error','already_member'); end if;
  if char_length(v_name) not between 3 and 24 or v_name !~ '^[A-Za-z0-9 &''.-]+$' then return jsonb_build_object('error','bad_name'); end if;
  if upper(coalesce(p_tag,'')) !~ '^[A-Z0-9]{2,4}$' then return jsonb_build_object('error','bad_tag'); end if;
  if exists(select 1 from fg_resort_private.orgs where name_key=lower(v_name)) then return jsonb_build_object('error','name_taken'); end if;
  for k in 1..8 loop v_code:=(select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',1+floor(random()*32)::int,1),'') from generate_series(1,6));
    begin insert into fg_resort_private.orgs(name,name_key,tag,code,emblem,founder) values(v_name,lower(v_name),upper(p_tag),v_code,
      case when jsonb_typeof(p_emblem)='object' and octet_length(p_emblem::text)<=200 then p_emblem else '{}'::jsonb end,v_me) returning id into v_id; exit;
    exception when unique_violation then v_id:=null; end; end loop;
  if v_id is null then return jsonb_build_object('error','try_again'); end if;
  insert into fg_resort_private.org_members(org_id,player_id,role) values(v_id,v_me,'founder');
  perform fg_resort_private.org_say(v_id,'found','Founded '||v_name);
  return fg_resort_private.org_view(v_me);
end $$;

create or replace function fg_resort_private.org_join(p_token uuid,p_code text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v_n text;
begin
  select id,name into v_me,v_n from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  if exists(select 1 from fg_resort_private.org_members where player_id=v_me) then return jsonb_build_object('error','already_member'); end if;
  select id into v_o from fg_resort_private.orgs where code=upper(trim(coalesce(p_code,''))); if v_o is null then return jsonb_build_object('error','no_org'); end if;
  if (select count(*) from fg_resort_private.org_members where org_id=v_o)>=20 then return jsonb_build_object('error','full'); end if;
  insert into fg_resort_private.org_members(org_id,player_id) values(v_o,v_me);
  perform fg_resort_private.org_say(v_o,'join',v_n||' joined');
  return fg_resort_private.org_view(v_me);
end $$;

create or replace function fg_resort_private.org_get(p_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; begin select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if; return fg_resort_private.org_view(v_me); end $$;

create or replace function fg_resort_private.org_leave(p_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_m fg_resort_private.org_members; v_n int; v_next uuid; v_name text;
begin
  select id,name into v_me,v_name from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_m from fg_resort_private.org_members where player_id=v_me; if v_m.org_id is null then return jsonb_build_object('error','not_member'); end if;
  select count(*) into v_n from fg_resort_private.org_members where org_id=v_m.org_id;
  if v_n=1 and (select fund from fg_resort_private.orgs where id=v_m.org_id)>0 then return jsonb_build_object('error','withdraw_fund_first'); end if;
  if v_n=1 and exists(select 1 from fg_resort_private.org_withdrawals where org_id=v_m.org_id and status='approved') then return jsonb_build_object('error','claim_first'); end if;
  delete from fg_resort_private.org_members where player_id=v_me;
  if v_n=1 then delete from fg_resort_private.orgs where id=v_m.org_id; return jsonb_build_object('org',null); end if;
  if v_m.role='founder' then select player_id into v_next from fg_resort_private.org_members where org_id=v_m.org_id order by (role='officer') desc, joined_at limit 1;
    update fg_resort_private.org_members set role='founder' where player_id=v_next; update fg_resort_private.orgs set founder=v_next where id=v_m.org_id; end if;
  perform fg_resort_private.org_say(v_m.org_id,'leave',v_name||' left');
  return jsonb_build_object('org',null);
end $$;

create or replace function fg_resort_private.org_role(p_token uuid,p_player uuid,p_role text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me and role='founder'; if v_o is null then return jsonb_build_object('error','not_founder'); end if;
  if p_role not in ('officer','member') or p_player=v_me then return jsonb_build_object('error','bad_role'); end if;
  update fg_resort_private.org_members set role=p_role where org_id=v_o and player_id=p_player;
  return fg_resort_private.org_view(v_me);
end $$;

-- money in: the client has already taken it from the depositor's bank; the server records the shared fund and the ledger
create or replace function fg_resort_private.org_deposit(p_token uuid,p_amount bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v_n text;
begin
  select id,name into v_me,v_n from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me; if v_o is null then return jsonb_build_object('error','not_member'); end if;
  if p_amount is null or p_amount<=0 or p_amount>10000000000000 then return jsonb_build_object('error','bad_amount'); end if;
  update fg_resort_private.orgs set fund=fund+p_amount where id=v_o; update fg_resort_private.org_members set deposited=deposited+p_amount where player_id=v_me;
  perform fg_resort_private.org_say(v_o,'fund',v_n||' deposited $'||p_amount);
  return fg_resort_private.org_view(v_me);
end $$;

create or replace function fg_resort_private.org_request(p_token uuid,p_amount bigint,p_reason text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v_n text; v_cnt int; v_res uuid;
begin
  select id,name into v_me,v_n from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me; if v_o is null then return jsonb_build_object('error','not_member'); end if;
  if p_amount is null or p_amount<=0 then return jsonb_build_object('error','bad_amount'); end if;
  if p_amount>(select fund from fg_resort_private.orgs where id=v_o)-(select coalesce(sum(amount),0) from fg_resort_private.org_withdrawals where org_id=v_o and status in ('pending','approved')) then return jsonb_build_object('error','not_enough'); end if;
  if (select count(*) from fg_resort_private.org_withdrawals where org_id=v_o and requester=v_me and status='pending')>=2 then return jsonb_build_object('error','too_many'); end if;
  select count(*) into v_cnt from fg_resort_private.org_members where org_id=v_o;
  insert into fg_resort_private.org_withdrawals(org_id,requester,amount,reason,status,approver) values(v_o,v_me,p_amount,left(coalesce(p_reason,''),60),case when v_cnt=1 then 'approved' else 'pending' end,case when v_cnt=1 then v_me end) returning id into v_res;
  perform fg_resort_private.org_say(v_o,'fund',v_n||' asked to withdraw $'||p_amount);
  return fg_resort_private.org_view(v_me);
end $$;

-- approval: a founder/officer who is NOT the requester; the amount is reserved from the fund at approval time
create or replace function fg_resort_private.org_decide(p_token uuid,p_req uuid,p_ok boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_w fg_resort_private.org_withdrawals; v_role text; v_n text;
begin
  select id,name into v_me,v_n from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_w from fg_resort_private.org_withdrawals where id=p_req for update; if v_w.id is null or v_w.status<>'pending' then return jsonb_build_object('error','not_pending'); end if;
  select role into v_role from fg_resort_private.org_members where player_id=v_me and org_id=v_w.org_id;
  if v_role is null or v_role='member' then return jsonb_build_object('error','not_officer'); end if;
  if v_w.requester=v_me then return jsonb_build_object('error','cannot_self_approve'); end if;
  if p_ok and v_w.amount>(select fund from fg_resort_private.orgs where id=v_w.org_id) then return jsonb_build_object('error','not_enough'); end if;
  update fg_resort_private.org_withdrawals set status=case when p_ok then 'approved' else 'denied' end, approver=v_me where id=p_req;
  perform fg_resort_private.org_say(v_w.org_id,'fund',v_n||(case when p_ok then ' approved ' else ' denied ' end)||'a $'||v_w.amount||' withdrawal');
  return fg_resort_private.org_view(v_me);
end $$;

create or replace function fg_resort_private.org_claim(p_token uuid,p_req uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_w fg_resort_private.org_withdrawals;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into v_w from fg_resort_private.org_withdrawals where id=p_req and requester=v_me for update;
  if v_w.id is null or v_w.status<>'approved' then return jsonb_build_object('error','not_approved'); end if;
  if (select fund from fg_resort_private.orgs where id=v_w.org_id)<v_w.amount then return jsonb_build_object('error','not_enough'); end if;
  update fg_resort_private.orgs set fund=fund-v_w.amount where id=v_w.org_id;
  update fg_resort_private.org_withdrawals set status='claimed' where id=p_req;
  return jsonb_build_object('amount',v_w.amount);
end $$;

-- team competition points from real play; per-member daily cap; milestone trophies
create or replace function fg_resort_private.org_points_add(p_token uuid,p_kind text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v_p int; v_today int; v_wk text:=fg_resort_private.org_week(); v_tot int; v_label text;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me; if v_o is null then return jsonb_build_object('error','not_member'); end if;
  v_p:=case p_kind when 'op' then 30 when 'coop' then 60 when 'tourney_win' then 50 when 'tourney' then 10 when 'golf_par' then 20 when 'race_win' then 25 when 'hunt' then 10 when 'casino' then 5 else 0 end;
  if v_p=0 then return jsonb_build_object('error','bad_kind'); end if;
  insert into fg_resort_private.org_member_day(player_id,day,pts) values(v_me,current_date,0) on conflict do nothing;
  select pts into v_today from fg_resort_private.org_member_day where player_id=v_me and day=current_date for update;
  v_p:=least(v_p,greatest(0,400-v_today)); if v_p=0 then return jsonb_build_object('capped',true); end if;
  update fg_resort_private.org_member_day set pts=pts+v_p where player_id=v_me and day=current_date;
  insert into fg_resort_private.org_points(org_id,week,pts) values(v_o,v_wk,v_p) on conflict(org_id,week) do update set pts=fg_resort_private.org_points.pts+v_p;
  update fg_resort_private.org_members set pts=pts+v_p where player_id=v_me;
  select sum(pts) into v_tot from fg_resort_private.org_points where org_id=v_o;
  v_label:=case when p_kind='coop' then 'First crew operation' when p_kind='tourney_win' then 'Tournament champions' when v_tot>=1000 then '1,000 team points' when v_tot>=100 then 'First 100 points' end;
  if v_label is not null then insert into fg_resort_private.org_trophies(org_id,key,label,by) values(v_o,case when p_kind in ('coop','tourney_win') then p_kind when v_tot>=1000 then 'pts1000' else 'pts100' end,v_label,v_me) on conflict do nothing;
    if found then perform fg_resort_private.org_say(v_o,'trophy','Trophy: '||v_label); end if; end if;
  return jsonb_build_object('added',v_p,'week',(select pts from fg_resort_private.org_points where org_id=v_o and week=v_wk));
end $$;

create or replace function fg_resort_private.org_board() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(x),'[]'::jsonb) from (select jsonb_build_object('name',o.name,'tag',o.tag,'emblem',o.emblem,'pts',p.pts,'members',(select count(*) from fg_resort_private.org_members m where m.org_id=o.id)) x
    from fg_resort_private.org_points p join fg_resort_private.orgs o on o.id=p.org_id where p.week=fg_resort_private.org_week() order by p.pts desc limit 10) t $$;

do $$ declare f text; begin
  foreach f in array array['org_week()','org_say(uuid,text,text)','org_view(uuid)'] loop execute 'revoke all on function fg_resort_private.'||f||' from public'; end loop;
  foreach f in array array['org_create(uuid,text,text,jsonb)','org_join(uuid,text)','org_get(uuid)','org_leave(uuid)','org_role(uuid,uuid,text)','org_deposit(uuid,bigint)','org_request(uuid,bigint,text)','org_decide(uuid,uuid,boolean)','org_claim(uuid,uuid)','org_points_add(uuid,text)','org_board()'] loop
    execute 'revoke all on function fg_resort_private.'||f||' from public'; execute 'grant execute on function fg_resort_private.'||f||' to anon, authenticated'; end loop; end $$;
create or replace function public.fg_org_create(p_token uuid,p_name text,p_tag text,p_emblem jsonb) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_create(p_token,p_name,p_tag,p_emblem) $$;
create or replace function public.fg_org_join(p_token uuid,p_code text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_join(p_token,p_code) $$;
create or replace function public.fg_org_get(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_get(p_token) $$;
create or replace function public.fg_org_leave(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_leave(p_token) $$;
create or replace function public.fg_org_role(p_token uuid,p_player uuid,p_role text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_role(p_token,p_player,p_role) $$;
create or replace function public.fg_org_deposit(p_token uuid,p_amount bigint) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_deposit(p_token,p_amount) $$;
create or replace function public.fg_org_request(p_token uuid,p_amount bigint,p_reason text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_request(p_token,p_amount,p_reason) $$;
create or replace function public.fg_org_decide(p_token uuid,p_req uuid,p_ok boolean) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_decide(p_token,p_req,p_ok) $$;
create or replace function public.fg_org_claim(p_token uuid,p_req uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_claim(p_token,p_req) $$;
create or replace function public.fg_org_points(p_token uuid,p_kind text) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_points_add(p_token,p_kind) $$;
create or replace function public.fg_org_board() returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.org_board() $$;
do $$ declare f text; begin
  foreach f in array array['fg_org_create(uuid,text,text,jsonb)','fg_org_join(uuid,text)','fg_org_get(uuid)','fg_org_leave(uuid)','fg_org_role(uuid,uuid,text)','fg_org_deposit(uuid,bigint)','fg_org_request(uuid,bigint,text)','fg_org_decide(uuid,uuid,boolean)','fg_org_claim(uuid,uuid)','fg_org_points(uuid,text)','fg_org_board()'] loop
    execute 'revoke all on function public.'||f||' from public'; execute 'grant execute on function public.'||f||' to anon, authenticated'; end loop; end $$;
