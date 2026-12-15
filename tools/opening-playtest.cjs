// Headless playtest of Campaign Missions 01-05 (spoiler-sensitive code paths; output is mechanics only).
// Usage: python3 -m http.server 8765 & node tools/opening-playtest.cjs [screenshotDir] [--alt]
// A bot steers the real joystick (GR.joy), plays real blackjack hands, sends golf/race results through the real
// game functions, and exercises stealth detection + lock picking. --alt picks the other option at every choice.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const D=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'/tmp'; const ALT=process.argv.includes('--alt');
await p.goto('http://localhost:8765/');await p.waitForTimeout(2000);
// helpers injected into the page: a "thumb" that steers the joystick toward a point; tap-through for cinematics
await p.evaluate(ALT=>{ window.BOT={goal:null,skip:true}; setInterval(()=>{ if(!GR.open) return; if(GR.lock){ if(BOT.skip) stSkip(); const cs=document.querySelectorAll('.st-choice button'); if(cs.length) cs[ALT?cs.length-1:0].click(); return; }
    const g=BOT.goal&&BOT.goal(); if(!g){ GR.joy=null; return; } const dx=g[0]-GR.me.x, dy=g[1]-GR.me.y, d=Math.hypot(dx,dy); if(BOT.pathT>0){ BOT.pathT--; GR.joy=null; if(!(GR.me.path&&GR.me.path.length)) BOT.pathT=0; return; } GR.joy=d<4?null:{dx:dx/d,dy:dy/d}; const k=(GR.me.x|0)+','+(GR.me.y|0); if(GR.joy&&k===BOT.lastK){ if(++BOT.stuck>12){ BOT.stuck=0; GR.joy=null; wdWalkTo(Math.floor(g[0]/16),Math.floor((g[1]-1)/16)); BOT.pathT=40; BOT.paths=(BOT.paths||0)+1; } } else BOT.stuck=0; BOT.lastK=k; },50); },ALT);
const res={};
// fresh-ish player with money, auto first encounter when stepping out back
await p.evaluate(()=>{ S.bank=5e7; S.howto={}; S.daily={day:dayKey(),streak:1}; localStorage.setItem(WELCOME_KEY,'1'); save(); LG_ACT.enter&&LG_ACT.enter(); });await p.waitForTimeout(1200);
await p.evaluate(()=>{ try{closeModal()}catch(e){} document.querySelectorAll('.lvlup,.xppop').forEach(e=>e.remove()); const n=[...document.querySelectorAll('button')].find(b=>/Not now/.test(b.textContent)); n&&n.click(); goSpot(SPOTS.find(s=>s[0]==='links')); });
await p.waitForTimeout(1500); res.autoStart=await p.evaluate(()=>!!OPEN.run&&OPEN.run.n===0);
await p.screenshot({path:D+'/b1.png'});
// M1: chase Pike with the stick
await p.evaluate(()=>{ BOT.goal=()=>{ const pk=STG.actors.get('pike'); if(OPEN.run&&OPEN.run.caseAt) return [OPEN.run.caseAt.x,OPEN.run.caseAt.y]; return pk&&!pk.hidden?[pk.x,pk.y]:null; }; });
for(let i=0;i<120;i++){ const done=await p.evaluate(()=>opDone(0)); if(done) break; await p.waitForTimeout(500); }
res.m1=await p.evaluate(()=>({done:opDone(0),stars:opState().best[0],log:opState().log}));
// M2: meet Vale, choose, real blackjack until Pike's attention fills
await p.evaluate(()=>{ OPEN.run.btns[0].fn(); });
await p.waitForTimeout(500); await p.evaluate(()=>{ BOT.goal=()=>{ const v=STG.actors.get('vale'); return v?[v.x,v.y]:null; }; });
for(let i=0;i<40;i++){ const ok=await p.evaluate(()=>OPEN.run&&OPEN.run.btns&&OPEN.run.btns[0]&&/table/.test(OPEN.run.btns[0].label)); if(ok) break; await p.waitForTimeout(400); }
await p.evaluate(()=>{ BOT.goal=null; OPEN.run.btns[0].fn(); });
res.m2casino=await p.evaluate(()=>S.mode==='casino'&&S.ctab==='blackjack'&&!!document.getElementById('openingAway'));
let hands=0; for(;hands<40;hands++){ const done=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); BJ.bet=Math.max(BJ.bet||0,tableMin()*2); BJ.phase='bet'; bjDeal(); await z(60); let g=0; while(BJ.phase==='play'&&g++<5){ ACT.bjstand(); await z(1300);} await z(1500); return opState().away.done; }); if(done) break; }
res.m2hands=hands+1; await p.screenshot({path:D+'/b2.png'});
await p.evaluate(()=>document.querySelector('[data-away=back]').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{ BOT.goal=()=>{ const pk=STG.actors.get('pike'); return pk?[pk.x,pk.y+40]:null; }; });
for(let i=0;i<80;i++){ if(await p.evaluate(()=>opDone(1))) break; await p.waitForTimeout(500); }
res.m2=await p.evaluate(()=>({done:opDone(1),stars:opState().best[1]}));
// M3: golf (real overlay; finish via scorecard), then stealth with forced detection + success
await p.evaluate(()=>{ OPEN.run.btns[0].fn(); }); await p.waitForTimeout(400);
await p.evaluate(()=>{ BOT.goal=()=>{ const pk=STG.actors.get('pike'); return pk?[pk.x,pk.y]:null; }; });
for(let i=0;i<40;i++){ const ok=await p.evaluate(()=>OPEN.run&&OPEN.run.btns&&OPEN.run.btns[0]&&/Tee/.test(OPEN.run.btns[0].label)); if(ok) break; await p.waitForTimeout(400); }
res.m3golf=await p.evaluate(async()=>{ BOT.goal=null; const b0=S.bank; OPEN.run.btns[0].fn(); await new Promise(r=>setTimeout(r,500)); const on=!!document.querySelector('#golf.on');
  for(let h=0;h<3;h++){ GOLF.strokes=4; golfHoleDone(); await new Promise(r=>setTimeout(r,200)); } await new Promise(r=>setTimeout(r,600)); const bub=!!document.querySelector('.op-golfbub'); closeGolf(); return {on,fee:b0-S.bank,bub}; });
for(let i=0;i<40;i++){ const ok=await p.evaluate(()=>!!(OPEN.run&&OPEN.run.shed)); if(ok) break; await p.waitForTimeout(400); }
await p.screenshot({path:D+'/b3.png'});
res.m3stealth=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const r=OPEN.run, g1=STG.actors.get('g1');
  // walk straight into a guard's view: should be caught and reset
  g1.path=[]; g1.look=[1,0]; GR.me.x=g1.x+20; GR.me.y=g1.y; await z(2500); const seen1=r.stats.seen;
  // now sneak: crouch, send both guards away with pebbles, then pick the lock
  await z(2500); const dbg={obj:r.obj,n:r.btns.length,lock:GR.lock,seen:r.stats.seen,run:OPEN.run===r,bub:STG.bubbles.length}; if(r.btns.length<3) return {dbg}; r.btns[0].fn(); const far=[r.shed[0]+9,r.shed[1]+6]; r.btns[1].fn(); openingWalk(...far); await z(300); r.btns[1].fn(); openingWalk(...far);
  for(const g of [STG.actors.get('g1'),STG.actors.get('g2')]){ g.inv=far; stGo(g,...far,200); }
  await z(1500); GR.me.x=r.shed[0]*16+8; GR.me.y=(r.shed[1]+1)*16+15; if(!r.btns[2]) return {dbg2:{obj:r.obj,n:r.btns.length,run:OPEN.run===r,cur:OPEN.run&&OPEN.run.obj,n2:OPEN.run&&OPEN.run.n,seen:r.stats.seen,dead:r.dead}}; r.btns[2].hold(true); await z(2800); (r.btns[2]&&r.btns[2].hold(false)); await z(800);
  return {seen1,picked:r.pick>=1}; });
await p.evaluate(()=>{ BOT.goal=()=>{ const v=STG.actors.get('vale'); return v?[v.x,v.y]:null; }; });
for(let i=0;i<60;i++){ if(await p.evaluate(()=>opDone(2))) break; await p.waitForTimeout(500); }
res.m3=await p.evaluate(()=>({done:opDone(2),stars:opState().best[2]}));
const DUMP=async()=>console.log(JSON.stringify({res,errs:[...new Set(errs)],state:await p.evaluate(()=>({n:OPEN.run&&OPEN.run.n,obj:OPEN.run&&OPEN.run.obj,btns:OPEN.run&&OPEN.run.btns.map(b=>b.label),lock:GR.lock,bub:STG.bubbles.map(b=>b.el.textContent),caught:OPEN.run&&OPEN.run.caught,actors:[...STG.actors.values()].map(a=>a.id+(a.out?'o':'')+(a.hidden?'h':'')+':'+Math.round(a.x)+','+Math.round(a.y)),me:[GR.me.x|0,GR.me.y|0],tgt:OPEN.run&&OPEN.run.target,deed:OPEN.run&&OPEN.run.deed,upd:!!(OPEN.run&&OPEN.run.update)}))}));
 
// M4: defend — chase the nearest intruder (or the dropped deed)
await p.evaluate(()=>{ OPEN.run.btns[0].fn(); BOT.goal=()=>{ const r=OPEN.run; if(!r) return null; const h=opDoor('home'); const crew=[...STG.actors.values()].filter(a=>/^c\d/.test(a.id)&&!a.out&&!a.hidden);
   const dm=STG.marks.find(m=>m.col==='#ffd84a'); if(dm) return [dm.x,dm.y+4]; if(!crew.length) return [h[0]*16+8,(h[1]+1)*16+15]; crew.sort((p,q)=>stDist(p,GR.me)-stDist(q,GR.me)); return [crew[0].x,crew[0].y]; }; });
for(let i=0;i<160;i++){ if(await p.evaluate(()=>opDone(3))) break; await p.waitForTimeout(500); }
res.m4=await p.evaluate(()=>({done:opDone(3),stars:opState().best[3]}));
await p.screenshot({path:D+'/b4.png'});
if(!res.m4.done){ await DUMP(); await p.screenshot({path:D+'/stuck.png'}); process.exit(0);}
// M5: race (real), then finale + choice
await p.evaluate(()=>{ OPEN.run.btns[0].fn(); BOT.goal=()=>{ const pk=STG.actors.get('pike'); return pk?[pk.x,pk.y]:null; }; });
for(let i=0;i<60;i++){ const ok=await p.evaluate(()=>OPEN.run&&OPEN.run.btns&&OPEN.run.btns[0]&&/Race/.test(OPEN.run.btns[0].label)); if(ok) break; await p.waitForTimeout(400); }
res.m5race=await p.evaluate(async()=>{ BOT.goal=null; OPEN.run.btns[0].fn(); await new Promise(r=>setTimeout(r,500)); const R=HR.race; const ok=!!R&&R.track==='meadow'; R.finish=[R.field[0]]; R.field[0].done=1; hrFinish(R); await new Promise(r=>setTimeout(r,300)); closeHorses(); return {ok,horse:S.horse&&S.horse.name}; });
for(let i=0;i<80;i++){ if(await p.evaluate(()=>opDone(4))) break; await p.waitForTimeout(500); }
res.m5=await p.evaluate(()=>({done:opDone(4),stars:opState().best[4],tux:owns('prize_opening_tux'),choices:opState().choices,log:opState().log}));
await p.screenshot({path:D+'/b5.png'});
console.log(JSON.stringify({res,errs},null,1));await b.close();})();
