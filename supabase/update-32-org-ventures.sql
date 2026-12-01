-- Shared business ownership (spec 13, 118): organizations co-own casino venues. Additive only.
-- Every major action is a proposal that executes only when a majority of members vote yes (no unilateral buys, sales,
-- withdrawals or ownership changes). Share prices and profits are fixed server-side formulas, so income is bounded:
-- base 0.8 % of the stake's value per day, modified by policy, staff, decor and event nights; collected into the org
-- fund at most once per day (up to 3 missed days).
create table if not exists fg_resort_private.org_ventures (
  org_id uuid not null references fg_resort_private.orgs(id) on delete cascade, venue text not null check (venue in ('boathouse','cellar','gilt','midnight')),
  shares integer not null default 0 check (shares between 0 and 100), policy text not null default 'members' check (policy in ('members','open')),
  staff integer not null default 0 check (staff between 0 and 3), decor integer not null default 0 check (decor between 0 and 3),
  event_day date, last_collect date not null default current_date, primary key (org_id, venue));
create table if not exists fg_resort_private.org_proposals (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references fg_resort_private.orgs(id) on delete cascade,
  kind text not null check (kind in ('buy','sell','policy','staff','decor','event')), venue text not null, n integer not null default 0,
  by uuid not null references public.fg_players(id) on delete cascade, yes uuid[] not null default '{}', no uuid[] not null default '{}',
  status text not null default 'open' check (status in ('open','passed','rejected','failed','expired')), note text, created_at timestamptz not null default now());
alter table fg_resort_private.org_ventures enable row level security; alter table fg_resort_private.org_proposals enable row level security;
revoke all on table fg_resort_private.org_ventures, fg_resort_private.org_proposals from public, anon, authenticated;

create or replace function fg_resort_private.venue_price(p_venue text) returns bigint language sql immutable set search_path='' as $$
  select case p_venue when 'boathouse' then 2000000 when 'cellar' then 5000000 when 'gilt' then 20000000 when 'midnight' then 80000000 else 0 end::bigint $$;
create or replace function fg_resort_private.venture_daily(v fg_resort_private.org_ventures) returns bigint language sql stable set search_path='' as $$
  select floor(v.shares*fg_resort_private.venue_price(v.venue)*0.008*(case when v.policy='open' then 1.2 else 0.9 end)*(1+0.1*v.staff)*(1+0.05*v.decor)
    *(case when v.event_day=current_date then 1.5 else 1 end))::bigint $$;
create or replace function fg_resort_private.proposal_cost(p_kind text,p_venue text,p_n int) returns bigint language sql immutable set search_path='' as $$
  select case p_kind when 'buy' then p_n*fg_resort_private.venue_price(p_venue) when 'staff' then 5*fg_resort_private.venue_price(p_venue) when 'decor' then 8*fg_resort_private.venue_price(p_venue)
    when 'event' then 2*fg_resort_private.venue_price(p_venue) else 0 end::bigint $$;

create or replace function fg_resort_private.venture_view(p_me uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('org',m.org_id,'members',(select count(*) from fg_resort_private.org_members where org_id=m.org_id),'fund',(select fund from fg_resort_private.orgs where id=m.org_id),
    'ventures',coalesce((select jsonb_agg(jsonb_build_object('venue',v.venue,'shares',v.shares,'policy',v.policy,'staff',v.staff,'decor',v.decor,'event',v.event_day=current_date,'daily',fg_resort_private.venture_daily(v),'collectable',v.last_collect<current_date)) from fg_resort_private.org_ventures v where v.org_id=m.org_id and v.shares>0),'[]'::jsonb),
    'proposals',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'kind',p.kind,'venue',p.venue,'n',p.n,'by',g.name,'yes',cardinality(p.yes),'no',cardinality(p.no),'mine',case when p_me=any(p.yes) then 'yes' when p_me=any(p.no) then 'no' end,
        'status',case when p.status='open' and p.created_at<now()-interval '3 days' then 'expired' else p.status end,'note',p.note,'cost',fg_resort_private.proposal_cost(p.kind,p.venue,p.n)) order by p.created_at desc)
      from fg_resort_private.org_proposals p join public.fg_players g on g.id=p.by where p.org_id=m.org_id and p.created_at>now()-interval '7 days'),'[]'::jsonb))
  from fg_resort_private.org_members m where m.player_id=p_me $$;

create or replace function fg_resort_private.venture_get(p_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v jsonb; begin select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  v:=fg_resort_private.venture_view(v_me); return coalesce(v,jsonb_build_object('error','not_member')); end $$;

-- executes a passed proposal inside the voting transaction; failures (e.g. fund too low) mark it failed, nothing half-applied
create or replace function fg_resort_private.venture_exec(p fg_resort_private.org_proposals) returns text language plpgsql security definer set search_path='' as $$
declare v_cost bigint:=fg_resort_private.proposal_cost(p.kind,p.venue,p.n); v fg_resort_private.org_ventures; v_fund bigint; v_res bigint;
begin
  insert into fg_resort_private.org_ventures(org_id,venue) values(p.org_id,p.venue) on conflict do nothing;
  select * into v from fg_resort_private.org_ventures where org_id=p.org_id and venue=p.venue for update;
  select fund into v_fund from fg_resort_private.orgs where id=p.org_id for update;
  select coalesce(sum(amount),0) into v_res from fg_resort_private.org_withdrawals where org_id=p.org_id and status in ('pending','approved');
  if v_cost>0 and v_cost>v_fund-v_res then return 'Fund too low'; end if;
  if p.kind='buy' then if v.shares+p.n>100 then return 'Not enough shares for sale'; end if; update fg_resort_private.org_ventures set shares=shares+p.n where org_id=p.org_id and venue=p.venue;
  elsif p.kind='sell' then if p.n>v.shares then return 'Not enough shares'; end if; update fg_resort_private.org_ventures set shares=shares-p.n where org_id=p.org_id and venue=p.venue;
    update fg_resort_private.orgs set fund=fund+floor(p.n*fg_resort_private.venue_price(p.venue)*0.9)::bigint where id=p.org_id; return null;
  elsif p.kind in ('policy','staff','decor','event') and v.shares<51 then return 'Needs a controlling stake (51+ shares)';
  elsif p.kind='policy' then update fg_resort_private.org_ventures set policy=case when v.policy='open' then 'members' else 'open' end where org_id=p.org_id and venue=p.venue;
  elsif p.kind='staff' then if v.staff>=3 then return 'Fully staffed'; end if; update fg_resort_private.org_ventures set staff=staff+1 where org_id=p.org_id and venue=p.venue;
  elsif p.kind='decor' then if v.decor>=3 then return 'Fully decorated'; end if; update fg_resort_private.org_ventures set decor=decor+1 where org_id=p.org_id and venue=p.venue;
  elsif p.kind='event' then update fg_resort_private.org_ventures set event_day=current_date where org_id=p.org_id and venue=p.venue; end if;
  if v_cost>0 then update fg_resort_private.orgs set fund=fund-v_cost where id=p.org_id; end if;
  return null;
end $$;

create or replace function fg_resort_private.venture_propose(p_token uuid,p_kind text,p_venue text,p_n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v_n text; v_id uuid;
begin
  select id,name into v_me,v_n from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me; if v_o is null then return jsonb_build_object('error','not_member'); end if;
  if p_kind not in ('buy','sell','policy','staff','decor','event') or fg_resort_private.venue_price(p_venue)=0 then return jsonb_build_object('error','bad_proposal'); end if;
  if p_kind in ('buy','sell') and (p_n is null or p_n<1 or p_n>100) then return jsonb_build_object('error','bad_amount'); end if;
  if (select count(*) from fg_resort_private.org_proposals where org_id=v_o and status='open' and created_at>now()-interval '3 days')>=5 then return jsonb_build_object('error','too_many'); end if;
  insert into fg_resort_private.org_proposals(org_id,kind,venue,n,by,yes) values(v_o,p_kind,p_venue,coalesce(p_n,0),v_me,array[v_me]) returning id into v_id;
  perform fg_resort_private.org_say(v_o,'vote',v_n||' proposed: '||p_kind||' '||p_venue||case when p_kind in ('buy','sell') then ' ×'||p_n else '' end);
  return fg_resort_private.venture_vote(p_token,v_id,true);   -- the proposer's yes counts (a solo org passes immediately)
end $$;

create or replace function fg_resort_private.venture_vote(p_token uuid,p_id uuid,p_yes boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; p fg_resort_private.org_proposals; v_cnt int; v_err text;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select * into p from fg_resort_private.org_proposals where id=p_id for update;
  if p.id is null or not exists(select 1 from fg_resort_private.org_members where org_id=p.org_id and player_id=v_me) then return jsonb_build_object('error','not_member'); end if;
  if p.status<>'open' or p.created_at<now()-interval '3 days' then return fg_resort_private.venture_view(v_me); end if;
  update fg_resort_private.org_proposals set yes=array_remove(yes,v_me),no=array_remove(no,v_me) where id=p_id;
  if p_yes then update fg_resort_private.org_proposals set yes=array_append(yes,v_me) where id=p_id; else update fg_resort_private.org_proposals set no=array_append(no,v_me) where id=p_id; end if;
  select * into p from fg_resort_private.org_proposals where id=p_id;
  select count(*) into v_cnt from fg_resort_private.org_members where org_id=p.org_id;
  if cardinality(p.yes)*2>v_cnt then v_err:=fg_resort_private.venture_exec(p);
    update fg_resort_private.org_proposals set status=case when v_err is null then 'passed' else 'failed' end,note=v_err where id=p_id;
    perform fg_resort_private.org_say(p.org_id,'vote','Vote '||case when v_err is null then 'passed' else 'failed ('||v_err||')' end||': '||p.kind||' '||p.venue);
  elsif cardinality(p.no)*2>=v_cnt then update fg_resort_private.org_proposals set status='rejected' where id=p_id; end if;
  return fg_resort_private.venture_view(v_me);
end $$;

-- dividends into the shared fund, once per day per venture (up to 3 missed days), by any member
create or replace function fg_resort_private.venture_collect(p_token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_me uuid; v_o uuid; v fg_resort_private.org_ventures; v_tot bigint:=0; v_days int;
begin
  select id into v_me from public.fg_players where token=p_token; if v_me is null then return jsonb_build_object('error','signed_out'); end if;
  select org_id into v_o from fg_resort_private.org_members where player_id=v_me; if v_o is null then return jsonb_build_object('error','not_member'); end if;
  for v in select * from fg_resort_private.org_ventures where org_id=v_o and shares>0 and last_collect<current_date for update loop
    v_days:=least(3,current_date-v.last_collect); v_tot:=v_tot+fg_resort_private.venture_daily(v)*v_days;
    update fg_resort_private.org_ventures set last_collect=current_date where org_id=v_o and venue=v.venue; end loop;
  if v_tot>0 then update fg_resort_private.orgs set fund=fund+v_tot where id=v_o; perform fg_resort_private.org_say(v_o,'fund','Dividends: $'||v_tot); end if;
  return jsonb_build_object('collected',v_tot,'view',fg_resort_private.venture_view(v_me));
end $$;

do $$ declare f text; begin
  foreach f in array array['venue_price(text)','venture_daily(fg_resort_private.org_ventures)','proposal_cost(text,text,integer)','venture_view(uuid)','venture_exec(fg_resort_private.org_proposals)'] loop execute 'revoke all on function fg_resort_private.'||f||' from public'; end loop;
  foreach f in array array['venture_get(uuid)','venture_propose(uuid,text,text,integer)','venture_vote(uuid,uuid,boolean)','venture_collect(uuid)'] loop
    execute 'revoke all on function fg_resort_private.'||f||' from public'; execute 'grant execute on function fg_resort_private.'||f||' to anon, authenticated'; end loop; end $$;
create or replace function public.fg_venture_get(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.venture_get(p_token) $$;
create or replace function public.fg_venture_propose(p_token uuid,p_kind text,p_venue text,p_n integer) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.venture_propose(p_token,p_kind,p_venue,p_n) $$;
create or replace function public.fg_venture_vote(p_token uuid,p_id uuid,p_yes boolean) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.venture_vote(p_token,p_id,p_yes) $$;
create or replace function public.fg_venture_collect(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$ select fg_resort_private.venture_collect(p_token) $$;
do $$ declare f text; begin
  foreach f in array array['fg_venture_get(uuid)','fg_venture_propose(uuid,text,text,integer)','fg_venture_vote(uuid,uuid,boolean)','fg_venture_collect(uuid)'] loop
    execute 'revoke all on function public.'||f||' from public'; execute 'grant execute on function public.'||f||' to anon, authenticated'; end loop; end $$;
