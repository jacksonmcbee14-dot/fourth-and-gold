// Real crew functions in a fresh PostgreSQL WASM instance. No production configuration.
const {PGlite}=require('@electric-sql/pglite');
const fs=require('node:fs');
module.exports=async()=>{
 const db=new PGlite();
 const players={tA:'00000000-0000-4000-8000-000000000001',tB:'00000000-0000-4000-8000-000000000002'};
 await db.exec("create role anon; create role authenticated; create table public.fg_players(id uuid primary key default gen_random_uuid(), token uuid unique, name text);");
 for(const [tok,name] of [['tA','Ace'],['tB','Bea']])await db.query('insert into fg_players(token,name) values ($1,$2)',[players[tok],name]);
 await db.exec(fs.readFileSync('supabase/update-29-crew-sessions.sql','utf8'));
 const params={create:['job','app'],join:['code','role'],sync:['id','after','slot','events','shared'],claim:['id'],leave:['id']};
 const api={};
 for(const [key,names] of Object.entries(params)){
  const fn='fg_crew_'+key;
  api[fn]=async body=>{
   const args=[players[body.p_token],...names.map(n=>body['p_'+n])].map(v=>v==null?null:typeof v==='object'?JSON.stringify(v):v);
   const q='select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result';
   return (await db.query(q,args)).rows[0].result;
  };
 }
 return {api,async check(){
   const rows=(await db.query('select session_id,role,claimed,contrib from fg_resort_private.crew_members')).rows;
   if(rows.length!==2||!rows.every(row=>row.claimed))throw Error(JSON.stringify(rows));
   const replay=await api.fg_crew_claim({p_id:rows[0].session_id,p_token:'tA'});
   if(replay.error!=='already_claimed')throw Error('duplicate claim accepted');
   await db.close();return {rows,replay};
 }};
};
