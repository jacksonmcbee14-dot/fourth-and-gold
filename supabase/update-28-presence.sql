-- Optional, nearby in-game presence only. No inventory, bank, progression or player-save writes.
create schema if not exists fg_resort_private;
revoke all on schema fg_resort_private from public;
grant usage on schema fg_resort_private to anon, authenticated;
create table if not exists fg_resort_private.presence (
  player_id uuid primary key references public.fg_players(id) on delete cascade,
  x integer not null check(x between 0 and 219),
  y integer not null check(y between 0 and 163),
  seen_at timestamptz not null default now()
);
alter table fg_resort_private.presence enable row level security;
revoke all on table fg_resort_private.presence from public, anon, authenticated;
create or replace function fg_resort_private.presence_tick(p_token uuid,p_x integer,p_y integer,p_join boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_result jsonb;
begin
  select id into v_id from public.fg_players where token=p_token;
  if v_id is null then return jsonb_build_object('error','signed_out'); end if;
  if not coalesce(p_join,false) then
    delete from fg_resort_private.presence where player_id=v_id;
    return jsonb_build_object('peers','[]'::jsonb);
  end if;
  if p_x is null or p_y is null or p_x not between 0 and 219 or p_y not between 0 and 163 then
    return jsonb_build_object('error','invalid_position');
  end if;
  insert into fg_resort_private.presence as pr(player_id,x,y,seen_at) values(v_id,p_x,p_y,clock_timestamp())
  on conflict(player_id) do update set x=excluded.x,y=excluded.y,seen_at=excluded.seen_at
  where pr.seen_at < clock_timestamp()-interval '2 seconds';
  select coalesce(jsonb_agg(jsonb_build_object('id',p.player_id,'name',g.name,'x',p.x,'y',p.y)), '[]'::jsonb) into v_result
  from fg_resort_private.presence p join public.fg_players g on g.id=p.player_id
  where p.player_id<>v_id and p.seen_at>clock_timestamp()-interval '18 seconds'
    and abs(p.x-p_x)<=12 and abs(p.y-p_y)<=12;
  return jsonb_build_object('peers',v_result);
end $$;
revoke all on function fg_resort_private.presence_tick(uuid,integer,integer,boolean) from public;
grant execute on function fg_resort_private.presence_tick(uuid,integer,integer,boolean) to anon,authenticated;
create or replace function public.fg_presence_tick(p_token uuid,p_x integer,p_y integer,p_join boolean)
returns jsonb language sql security invoker set search_path = '' as $$
  select fg_resort_private.presence_tick(p_token,p_x,p_y,p_join)
$$;
revoke all on function public.fg_presence_tick(uuid,integer,integer,boolean) from public;
grant execute on function public.fg_presence_tick(uuid,integer,integer,boolean) to anon,authenticated;
