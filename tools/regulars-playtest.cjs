// Headless playtest of the Regulars (NPC relationships + real-game matches). Usage: python3 -m http.server 8765 & node tools/regulars-playtest.cjs [screenshotDir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()!=='error')return;
 const url=m.location().url||'';
 if(process.env.RESORT_OFFLINE==='1'&&m.text().includes('net::ERR_NAME_NOT_RESOLVED')&&!url.startsWith('http://localhost:8765/')){
   console.warn('Offline external request',url.split('?')[0]);return;
 }
 errs.push('console: '+m.text()+' '+url.split('?')[0])});
const D=process.argv[2]||'/tmp';
// Isolate external assets and live feeds. Local game resource failures still surface.
p.on('requestfailed',r=>{
 if(r.url().startsWith('http://localhost:8765/')&&['script','stylesheet','image'].includes(r.resourceType()))errs.push('Local asset unavailable: '+r.url());
});
await p.route(/^https:\/\//,route=>{
 const css=route.request().resourceType()==='stylesheet';
 return route.fulfill({status:200,contentType:css?'text/css':'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:css?'':'{}'});
});
await p.goto('http://localhost:8765/');await p.waitForTimeout(2000);
const out={};
const z=ms=>p.waitForTimeout(ms);
// a profile that already finished the opening, with money and a horse
await p.evaluate(()=>{ S.bank=5e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; S.horse=S.horse||{breed:Object.keys(HBREEDS)[0],name:'Test Run',spd:30,sta:30,acc:30,tier:0,wins:0,races:0,silk:'#e0203a'}; save(); try{closeModal()}catch(e){} openGrounds(); });
await z(1500); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} });
await z(800);
out.actors=await p.evaluate(()=>[...RG.actors.values()].map(a=>a.id+':'+(a.x|0)+','+(a.y|0)+' '+a.place));
// walk next to Mags and tap her
const tapAt=async(id)=>p.evaluate(id=>{ const a=RG.actors.get(id); GR.me.x=a.x-14; GR.me.y=a.y; GR.me.path=[]; const tx=Math.floor(a.x/16), ty=Math.floor((a.y-8)/16); storyGroundTap(tx,ty); return !!IX.el&&IX.el.textContent; },id);
await p.evaluate(()=>{ for(const a of RG.actors.values()) a.invite=null; }); out.magsMenu=await tapAt('mags'); await p.screenshot({path:D+'/r1.png'});
out.ossieMenu=await tapAt('ossie'); out.ossieRefuse=await p.evaluate(()=>{ IX.t.actions[0].fn(); return rgMet('ossie'); });
// golf match with Mags: propose → friendly → travel → ready → real golf → per-hole rival scores → result
out.golf=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); ixClose(); rgPropose('mags','golf',false); await z(200); document.querySelector('[data-a=rgGo][data-s="0"]').click(); await z(300);
  const A=RG.act; const v=A.venue; GR.me.x=v[0]*16+8; GR.me.y=v[1]*16+15; for(let i=0;i<80&&A.phase!=='ready';i++) await z(250);
  const ready=A.phase; const b0=S.bank; document.querySelector('[data-rg=go]').click(); await z(500); const on=!!document.querySelector('#golf.on'), vs=document.querySelector('.gf-vs')?.textContent;
  for(let h=0;h<3;h++){ GOLF.strokes=GOLF.H.par; golfHoleDone(); await z(300); } await z(800); const card=document.querySelector('.gf-card')?.textContent.slice(0,200);
  closeGolf(); await z(300); return {ready,on,vs,fee:b0-S.bank,card,h2h:JSON.stringify(S.npc.h2h.mags),mem:S.npc.mem.mags.slice(-1)[0].x,rel:JSON.stringify(rgRel('mags')),act:!!RG.act}; });
// cards: Teddy, staked; play 5 real hands
out.cards=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); rgPropose('teddy','cards',false); await z(200); const sb=document.querySelector('[data-a=rgGo]:not([data-s="0"])'); const staked=!!sb&&!sb.disabled; (staked?sb:document.querySelector('[data-a=rgGo]')).click(); await z(300);
  const A=RG.act; const v=A.venue; GR.me.x=v[0]*16+8; GR.me.y=v[1]*16+15; for(let i=0;i<80&&A.phase!=='ready';i++) await z(250); const ready=A.phase;
  document.querySelector('[data-rg=go]').click(); await z(600); const casino=S.mode==='casino'&&S.ctab==='blackjack', hud=!!document.getElementById('rgAway'); const b0=S.bank;
  for(let k=0;k<5;k++){ BJ.bet=tableMin(); BJ.phase='bet'; bjDeal(); await z(80); let g=0; while(BJ.phase==='play'&&g++<5){ ACT.bjstand(); await z(1300);} await z(1500); }
  const txt=document.getElementById('rgAway')?.textContent; return {staked,ready,casino,hud,txt,h2h:JSON.stringify(S.npc.h2h.teddy),hands:A.hands}; });
await p.screenshot({path:D+'/r2.png'});
await p.evaluate(()=>document.querySelector('[data-rgaway=back]').click()); await z(1200);
// race: June's horse joins the real field
out.race=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); openingStop(); rgPropose('june','race',false); await z(200); document.querySelector('[data-a=rgGo][data-s="0"]').click(); await z(300);
  const A=RG.act; const v=A.venue; GR.me.x=v[0]*16+8; GR.me.y=v[1]*16+15; for(let i=0;i<120&&A.phase!=='ready';i++) await z(250); const ready=A.phase;
  document.querySelector('[data-rg=go]')?.click(); await z(700); const R=HR.race; const npc=R&&R.field.find(f=>f.npc); R.finish=[R.field[0]]; R.field[0].done=1; hrFinish(R); await z(300); closeHorses(); await z(300);
  return {ready,npc:npc&&npc.name,h2h:JSON.stringify(S.npc.h2h.june)}; });
// introductions + favors + invitations
out.social=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); rgAdj('teddy',{f:30}); const a=RG.actors.get('teddy'); GR.me.x=a.x-14; GR.me.y=a.y; const m=rgMenu(a); const labels=m.actions.map(x=>x.label);
  const intro=m.actions.find(x=>/Introduce me/.test(x.label)); intro&&intro.fn(); await z(300); const metOssie=rgMet('ossie');
  const nh=m.actions.find(x=>x.label==='Need a hand?'); if(!nh) return {labels,menu:m.title+' '+m.sub,fav:JSON.stringify(S.npc.fav),rel:JSON.stringify(rgRel('teddy'))}; nh.fn();
  for(let i=0;i<40&&IX.t?.sub!=='Favor';i++){
    GR.me.path=null;GR.me.x=a.x-14;GR.me.y=a.y;await z(75);
  }
  if(IX.t?.sub!=='Favor')throw Error('Favor interaction missing');
  IX.t.actions[0].fn(); const fav=JSON.stringify(S.npc.fav.teddy);
  fgEmit('blackjack',{units:1,bet:tableMin()*2,min:tableMin(),wins:3,losses:0,pushes:0}); const owed=rgRel('teddy').owed;
  const m2=rgMenu(a); const call=m2.actions.find(x=>x.label==='Call in a favor'); call&&call.fn(); await z(300);
  // invitation: force the director
  S.npc.lastInvite=0; RG.dirAt=0; for(const k in S.npc.cd) S.npc.cd[k]=0; const r0=Math.random; Math.random=()=>.9; rgDirector(Date.now()); Math.random=r0; const inv=[...RG.actors.values()].find(x=>x.invite);
  return {labels,metOssie,fav,owed,afterCall:rgRel('teddy').owed,met:RG_CAST.filter(c=>rgMet(c.id)).map(c=>c.id),invite:inv&&inv.id+':'+inv.invite.g}; });
await z(2500); await p.screenshot({path:D+'/r3.png'});
out.contacts=await p.evaluate(async()=>{ rgContacts(); await new Promise(r=>setTimeout(r,300)); return document.querySelectorAll('.rg-card').length; });
await p.screenshot({path:D+'/r4.png'});
// stand-up consequence
out.standup=await p.evaluate(()=>{ closeModal(); const t0=rgRel('mags').t; RG.act={id:'mags',g:'golf',stake:0,venue:rgPlace('golf:links',5),phase:'travel',t0:Date.now()-6*60e3}; rgActUpdate(); return {before:t0,after:rgRel('mags').t,line:rgLine('mags')}; });
console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1));await b.close();})();
