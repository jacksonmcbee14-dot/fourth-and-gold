// 🗝️ Operations career (spec 27–37, PvE). Fictional, arcade-style jobs against NPC targets in the Grounds — separate
// from the PvP lodge heists in js/lodge/heist.js, which are untouched.
// Flow: a fixer in the underground casino opens the career → plan at the operations table by your lodge door
// (approach, up to two crew, up to three kit items) → travel → entry past patrolling guards (sight cones, suspicion,
// disguises, crouching, noisemakers) → objectives (hold-to-work, the safe dial, lifting a keycard from a moving courier)
// → a random complication → escape (alarm chases, shoving free, smoke) → take, crew cut, heat, rank, mastery stars.
// Failure costs the take and adds heat — never your money or property — and a checkpoint retry is offered once.
// Heat is per location and per faction, cools over real time, voids disguises where you're known and gets you turned
// away at the door of hot casinos. Rendering reuses the stage engine (js/story/stage.js) and the safe-dial styles (.hg-*).
const OPS={run:null};
const OPS_RANKS=[[0,'Unknown'],[100,'Associate'],[300,'Operator'],[700,'Specialist'],[1400,'Mastermind']];
const OPS_GUARD={h:'#1a1a1a',s:'#d8a888',c:'#2a2a3a',C:'#16161e',b:'#c8c8d0'};
const OPS_CREW={
  nell:{name:'Nell',role:'Technician',look:{h:'#e86a2a',s:'#f0c8a0',c:'#3a5a6a',C:'#22363f',b:'#ffd84a'},fee:.004,does:'Wider safe-dial zones; works faster.'},
  hobb:{name:'Hobb',role:'Lookout',look:{h:'#6a4a2a',s:'#c89070',c:'#4a5a2a',C:'#2c361a',b:'#e0e0e0'},fee:.003,does:'Shows every guard’s sight line and warns you.'},
  duchess:{name:'Duchess',role:'Face',look:{h:'#e8e0d0',s:'#e8b898',c:'#6a1a4a',C:'#3e0e2c',b:'#ffd84a'},fee:.005,does:'Stronger disguises on social approaches.'},
  wheels:{name:'Wheels',role:'Driver',look:{h:'#1a1a1a',s:'#8a5a3a',c:'#8a2a1a',C:'#521810',b:'#e0e0e0'},fee:.004,does:'Getaway closer; longer escape clock.'},
  brick:{name:'Brick',role:'Muscle',look:{h:'#3a2a1a',s:'#d8a888',c:'#2a2a2a',C:'#141414',b:'#8a8a8a'},fee:.003,does:'Two extra shoves; stunned guards stay down longer.'}};
const OPS_KIT={
  noise:{name:'Noisemakers',buy:.002,uses:3,does:'Tap the ground to draw nearby guards to the sound.'},
  scanner:{name:'Scanner',buy:.006,perm:true,does:'Marks every guard, even off-screen.'},
  smoke:{name:'Smoke pellet',buy:.003,uses:1,does:'During an alarm, guards lose you for four seconds.'},
  token:{name:'Access token',buy:.005,uses:1,does:'Two fewer safe dials.'},
  disguise:{name:'Disguise kit',buy:.008,perm:true,does:'Unlocks the social approach.'}};
const OPS_JOBS={
  tack:{name:'The Tack Room Ledger',tier:1,rank:0,loc:'stables',fac:'estates',door:()=>opDoor('stables'),guards:2,stages:[{k:'hold',label:'Swap the ledger',t:2.6}],par:70},
  gunroom:{name:'The Prototype',tier:1,rank:1,loc:'gunsmith',fac:'estates',door:()=>opDoor('gunsmith'),guards:2,stages:[{k:'vault',dials:3}],par:80},
  counting:{name:'The Counting Room',tier:2,rank:1,loc:'boathouse',fac:'house',need:'boathouse',door:()=>{ const s=casSpots().boathouse; return s&&s.door.slice(); },guards:3,stages:[{k:'vault',dials:4}],par:100},
  giltvault:{name:'The Gilt Vault',tier:3,rank:3,loc:'gilt',fac:'house',need:'gilt',door:()=>{ const s=casSpots().gilt; return s&&s.door.slice(); },guards:4,stages:[{k:'lift'},{k:'vault',dials:6}],par:150}};

/* ---------- persistent career state (additive: S.ops) ---------- */
function opsS(){ const O=S.ops=S.ops||{}; O.xp=O.xp||0; for(const k of ['heat','fheat','crew','kit','done','cd']) O[k]=O[k]||{}; return O; }
const opsRank=()=>{ const xp=opsS().xp; let r=0; OPS_RANKS.forEach(([n],i)=>{ if(xp>=n) r=i; }); return r; };
// heat cools 15 points an hour; stored with a timestamp so it decays while you're away
function opsHeat(loc,fac){ const O=opsS(), M=fac?O.fheat:O.heat, h=M[loc]; if(!h) return 0; return Math.max(0,h.v-(Date.now()-h.at)/3600e3*15); }
function opsAddHeat(loc,fac,d){ const O=opsS(); for(const [M,k] of [[O.heat,loc],[O.fheat,fac]]){ const now=(M===O.heat?opsHeat(k):opsHeat(k,true)); M[k]={v:Math.max(0,Math.min(100,now+d)),at:Date.now()}; } save(); }
function opsDenied(venue){ return opsHeat(venue)>=60||(CAS_VENUE[venue]&&venue!=='lodge'&&opsHeat('house',true)>=70); }
function opsCrewS(id){ const O=opsS(); return O.crew[id]=Object.assign({hired:false,lvl:1,xp:0,loyal:60,jobs:0},O.crew[id]||{}); }
function opsUnlock(){ const O=opsS(); if(O.unlocked) return; O.unlocked=1; O.kit.noise=Math.max(O.kit.noise||0,3); save(); toast('🗝️ The fixer slides you a card: operations are open. Plan them at the table by your lodge door.','gold'); }
function opsTake(J){ const f={1:.008,2:.02,3:.045}[J.tier]; return nice(Math.max(50000*J.tier,Math.min(2e8*J.tier,cashNow()*f))); }

/* ---------- planning at headquarters (the table by your lodge door) ---------- */
let OPS_PLAN=null;
function opsBoard(job){ const O=opsS(), rk=opsRank(); if(!O.unlocked){ toast('Nobody’s offered you work yet. Ask around the underground.','gold'); return; }
  const jobs=Object.entries(OPS_JOBS).filter(([id,J])=>!J.raid&&(!J.need||btCasino().found[J.need]));
  if(!OPS_PLAN||!OPS_JOBS[OPS_PLAN.job]||OPS_JOBS[OPS_PLAN.job].raid) OPS_PLAN={job:jobs[0][0],app:'quiet',crew:[],kit:[]}; if(job) OPS_PLAN.job=job; const P=OPS_PLAN, J=OPS_JOBS[P.job];
  const cd=Math.max(0,(O.cd[P.job]||0)-Date.now()), locked=rk<J.rank, hire=Object.keys(OPS_CREW).filter(id=>opsCrewS(id).hired), heat=Math.round(opsHeat(J.loc));
  const chip=(on,act,v,label,off)=>'<button class="btn sm '+(on?'gold':'ghost')+'" data-a="'+act+'" data-v="'+v+'"'+(off?' disabled':'')+'>'+esc(label)+'</button>';
  modal('<div class="fgm-k">🗝️ Operations table</div><p class="muted" style="text-align:center;margin-top:-4px">'+esc(OPS_RANKS[rk][1])+' · '+O.xp+' xp</p>'
    +'<div class="ops-sec"><b>Job</b><div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+jobs.map(([id,j])=>chip(id===P.job,'opsPick',id,j.name+(O.done[id]?' '+'★'.repeat(O.done[id].stars):''),opsRank()<j.rank)).join('')+'</div>'
    +'<p class="small muted">'+esc({1:'Small job',2:'Medium job',3:'Elaborate job'}[J.tier])+' · take about '+esc(k$(opsTake(J)))+' · heat here '+heat+(heat>=50?' — they know your face':'')+(locked?' · needs rank '+OPS_RANKS[J.rank][1]:'')+(cd?' · cooling off '+Math.ceil(cd/60e3)+' min':'')+'</p></div>'
    +'<div class="ops-sec"><b>Approach</b><div class="fgm-row" style="gap:6px">'+[['quiet','Quiet'],['social','Social'],['loud','Loud']].map(([k,l])=>chip(P.app===k,'opsApp',k,l,k==='social'&&!O.kit.disguise)).join('')+'</div>'
    +'<p class="small muted">'+esc({quiet:'Crouch, stay out of sight lines, misses on the dial raise the alarm.',social:'Walk in disguised — guards are slow to suspect you (unless they know your face). Misses draw a guard’s eye.',loud:'Smash and grab: the alarm goes off as you arrive. Bigger dial zones, two extra shoves, smaller take, more heat.'}[P.app])+'</p></div>'
    +'<div class="ops-sec"><b>Crew</b> <small class="muted">(up to 2 · 15% cut each)</small><div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+(hire.length?hire.map(id=>{ const c=opsCrewS(id); return chip(P.crew.includes(id),'opsCrew',id,OPS_CREW[id].name+' · '+OPS_CREW[id].role+' L'+c.lvl,c.loyal<20); }).join(''):'<span class="small muted">No crew yet — hire them from the phone (Ops tab).</span>')+'</div></div>'
    +'<div class="ops-sec"><b>Kit</b> <small class="muted">(up to '+(typeof opsKitMax==='function'?opsKitMax():3)+')</small><div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+Object.keys(OPS_KIT).filter(k=>O.kit[k]&&k!=='disguise').map(k=>chip(P.kit.includes(k),'opsKit',k,OPS_KIT[k].name+(OPS_KIT[k].perm?'':' ×'+O.kit[k]))).join('')+'</div></div>'
    +(typeof shBoardExtra==='function'?shBoardExtra(P):'')+(typeof shIntel==='function'?shIntel(P):'')+(typeof cwBoardExtra==='function'?cwBoardExtra():'')+'<div class="fgm-row" style="flex-direction:column;gap:8px;margin-top:10px"><button class="btn gold wide" data-a="opsGo" '+(locked||cd||(P.app==='social'&&!O.kit.disguise)?'disabled':'')+'>Go</button><button class="btn wide" data-a="closeModal">Not tonight</button></div>'); }
Object.assign(ACT,{ opsPick:el=>opsBoard(el.dataset.v), opsApp:el=>{ OPS_PLAN.app=el.dataset.v; opsBoard(); },
  opsCrew:el=>{ const P=OPS_PLAN, id=el.dataset.v; P.crew=P.crew.includes(id)?P.crew.filter(x=>x!==id):P.crew.concat([id]).slice(-2); opsBoard(); },
  opsKit:el=>{ const P=OPS_PLAN, id=el.dataset.v; P.kit=P.kit.includes(id)?P.kit.filter(x=>x!==id):P.kit.concat([id]).slice(-(typeof opsKitMax==='function'?opsKitMax():3)); opsBoard(); },
  opsGo:()=>{ closeModal(); opsStart(OPS_PLAN); }, opsBoard:()=>opsBoard() });

/* ---------- the run ---------- */
function opsSpot(D,cands,minD){ for(const [dx,dy] of cands){ const p=wdNearPass(D[0]+dx,D[1]+dy); if(p&&Math.hypot(p[0]-D[0],p[1]-D[1])>=minD&&wdPath(p[0],p[1],D[0],D[1]+1)) return p; } return null; }
function opsStart(P){ if(grScene()) return; const J=OPS_JOBS[P.job], D=J.door(); if(!D){ toast('Can’t find the place.','gold'); return; }
  const O=opsS(), crew=P.crew.filter(id=>opsCrewS(id).hired&&opsCrewS(id).loyal>=20), has=k=>P.kit.includes(k)&&O.kit[k];
  const lvl=id=>crew.includes(id)?opsCrewS(id).lvl:0, recog=opsHeat(J.loc)>=50;
  const obj=[D[0],D[1]+1], start=opsSpot(D,[[0,11],[11,5],[-11,5],[0,-9],[9,-6],[-9,-6],[0,8],[7,7],[-7,7]],7)||[D[0],D[1]+6];
  const exit=lvl('wheels')?(opsSpot(D,[[0,5],[5,3],[-5,3],[3,4]],4)||start):start;
  stReset(); const hud=document.createElement('section'); hud.className='op-hud ops-hud'; GR.el.appendChild(hud); GR.el.classList.add('story-running');
  const r=OPS.run={J,P,id:P.job,D,obj,start,exit,hud,crew,lvl,has,recog,stage:0,phase:'travel',t0:0,susp:0,alarm:false,alarmMeter:0,stam:(P.app==='loud'?2:0)+lvl('brick')*1+(lvl('brick')?1:0)+1,
    noise:has('noise')?Math.min(3,O.kit.noise):0,smoke:has('smoke')?1:0,smokeT:0,used:{},stats:{alarms:0,shoves:0},prog:0,hold:false,crouch:false,take:opsTake(J)*(P.app==='loud'?.7:1),cpUsed:false,comp:null,dead:false,btns:[]};
  hud.onclick=e=>{ const b=e.target.closest('[data-b]'); if(!b) return; if(b.dataset.b==='x'){ opsAbort(); return; } const B=r.btns[+b.dataset.b]; B&&B.fn&&B.fn(); };
  hud.onpointerdown=e=>{ const b=e.target.closest('[data-b]'); const B=b&&r.btns[+b.dataset.b]; if(B&&B.hold){ r.hold=true; } };
  hud.onpointerup=hud.onpointercancel=hud.onpointerleave=()=>{ r.hold=false; };
  // the crew walk with you
  crew.forEach((id,i)=>{ const a=stActor('crew'+i,{name:OPS_CREW[id].name,look:OPS_CREW[id].look,speed:84,tint:'#ffe9b0'}); a.x=GR.me.x-14-i*10; a.y=GR.me.y; a.crewId=id; });
  if(typeof shOpsMods==='function') shOpsMods(r);
  if(typeof cwOpsMods==='function') cwOpsMods(r);
  STG.marks=[{x:start[0]*16+8,y:start[1]*16+4,col:'#ffd84a'}];
  opsHud('Get to the staging point near '+J.name+'.',[]); r.update=dt=>{ if(opsNear(start,1.5)) opsEnter(r); }; }
const opsNear=(t,n)=>Math.hypot(GR.me.x-(t[0]*16+8),GR.me.y-(t[1]*16+15))<=(n||1)*16;
function opsEnter(r){ const J=r.J, D=r.D, O=opsS(), extra=Math.floor(opsHeat(J.loc)/35);
  r.phase='entry'; r.t0=performance.now(); STG.marks=[];
  const loop=[[-4,1],[4,1],[4,5],[-4,5]].map(([dx,dy])=>wdNearPass(D[0]+dx,D[1]+dy)||[D[0],D[1]+2]); r.loop=loop; r.guards=[];
  for(let i=0;i<J.guards+extra+(r.extraGuards||0);i++){ const g=stActor('g'+i,{name:'Guard',look:OPS_GUARD,speed:26+i*3}); stPlace(g,...loop[i%4]); g.wp=(i+1)%4; g.susp=0; g.stun=0; stGo(g,...loop[g.wp]); r.guards.push(g); }
  // a random complication per run (power cut, shift change, a guard dog, a rival crew)
  r.comp=J.raid?null:r.P.compFor===r.P.job&&r.P.comp!==undefined?r.P.comp:[null,'power','shift','dog','rival'][Math.floor(Math.random()*5)]; if(r.P.compFor===r.P.job){ r.P.comp=undefined; r.P.compFor=null; }
  if(r.comp==='dog'){ const d=stActor('dog',{name:'',look:{h:'#5a3a1a',s:'#5a3a1a',c:'#5a3a1a',C:'#3a2410',b:'#5a3a1a'},speed:48}); stPlace(d,...loop[2]); d.wp=3; d.susp=0; d.stun=0; d.dog=1; stGo(d,...loop[3]); r.guards.push(d); setTimeout(()=>opsSay('A guard dog on the grounds tonight.'),600); }
  if(r.comp==='power') setTimeout(()=>opsSay('Power’s out — darker, shorter sight lines.'),600);
  if(r.comp==='rival'){ const rv=stActor('rival',{name:'Rival',look:{h:'#c8c8c8',s:'#e0b090',c:'#4a1a1a',C:'#2a0e0e',b:'#c8a45c'},speed:22,tint:'#ff9c88'}); stPlace(rv,...(opsSpot(D,[[-10,0],[10,0],[0,-10]],6)||loop[0])); stGo(rv,...r.obj); setTimeout(()=>opsSay('Another crew is going for the same score — be quick.'),600); }
  if(r.P.app==='loud') setTimeout(()=>opsAlarm(r,'You kick the door — alarm’s ringing!'),400);
  if(J.raid&&typeof raidEnter==='function') raidEnter(r);
  opsStageHud(r); r.update=dt=>opsTick(r,dt); }
function opsSay(t){ const r=OPS.run; if(!r) return; const a=STG.actors.get('crew0'); if(a) stSay(a,t,2200); else toast(t,'gold'); }
function opsAlarm(r,why){ if(r.alarm) return; r.alarm=true; if(r.crewS&&typeof cwEmit==='function') cwEmit('alarm'); r.stats.alarms++; r.alarmMax=r.alarmT=40+r.lvl('wheels')*15+(r.escBonus||0); stEmote(r.guards[0]||{},'!'); tone(220,.3,'sawtooth',.05); tone(180,.3,'sawtooth',.05,.2); opsSay(why||'Alarm! Get out!'); opsStageHud(r); }
function opsTick(r,dt){ const me=GR.me, J=r.J, dark=r.comp==='power';
  // guards: patrol the loop, investigate sounds, chase during an alarm; suspicion fills inside their sight cones
  STG.cones=[]; STG.marks=[]; const lookout=r.lvl('hobb')>0, scan=r.has('scanner')||r.tracker;
  for(const g of r.guards){
    if(g.cam){ g.path=[]; g.wait=(g.wait||0)+dt; g.look=[Math.cos(g.wait*.9+g.ph),Math.sin(g.wait*.9+g.ph)*.7]; if(!(g.jam>0)){ STG.cones.push({g,len:64,half:.45,alert:g.susp>45});   // a sweeping security camera: sees, never chases
        if(!r.alarm&&stSees(g,64,.45)>0){ g.susp=Math.min(100,g.susp+dt*70); if(g.susp>=100) opsAlarm(r,'A camera caught you!'); } else g.susp=Math.max(0,g.susp-dt*30); } continue; }
    if(g.stun>0){ g.stun-=dt; g.path=[]; if(g.stun<=0) stGo(g,...r.loop[g.wp]); continue; }
    if(r.alarm&&r.smokeT<=0){ g.ct=(g.ct||0)-dt; if(g.ct<=0){ g.ct=.45; const t=wdMeT(); stGo(g,t[0],t[1],g.dog?70:58); } }
    else if(g.inv){ if(!g.path.length){ g.wait=(g.wait||0)+dt; g.look=[Math.cos(g.wait*2),Math.sin(g.wait*2)*.6]; if(g.wait>2.4){ g.inv=null; g.wait=0; g.look=null; stGo(g,...r.loop[g.wp]); } } }
    else if(!g.path.length){ g.wait=(g.wait||0)+dt; g.look=[Math.cos(g.wait*1.7),Math.sin(g.wait*1.7)*.5]; if(g.wait>1.3){ g.wait=0; g.look=null; g.wp=(g.wp+1)%4; stGo(g,...r.loop[g.wp]); } }
    const len=(g.dog?34:r.crouch?34:56)*(dark?.7:1), half=g.dog?1.3:.55, near=Math.hypot(g.x-me.x,g.y-me.y)<120;
    if((lookout||near)&&!(g.jam>0)) STG.cones.push({g,len,half,alert:g.susp>45});
    if(scan||lookout) STG.marks.push({x:g.x,y:g.y-14,col:'#ff6a5a'});
    if(!r.alarm&&!(g.jam>0)){ const s=stSees(g,len,half); if(s>0){ let rate=(55+120*s)*(r.hold?1.5:1); if(r.P.app==='social'&&!r.recog&&!g.dog) rate*=(r.lvl('duchess')?.22:.35)*(r.disgMul||1); g.susp=Math.min(100,g.susp+dt*rate); if(g.susp>45&&g.emoteT<=0) stEmote(g,'?',600); if(g.susp>=100) opsAlarm(r,r.P.app==='social'?'Your cover’s blown!':'Spotted!'); }
      else g.susp=Math.max(0,g.susp-dt*28); }
    // arcade confrontation: a guard who reaches you grabs you — shove free or you're done
    if(r.alarm&&!g.dog&&!r.grab&&g.stun<=0&&Math.hypot(g.x-me.x,g.y-me.y)<11&&r.smokeT<=0){ if(r.dogGuard&&!r.dogUsed){ r.dogUsed=1; g.stun=3; stEmote(g,'!',1200); opsSay((r.dog?r.dog.name:'Your dog')+' tackles the guard!'); } else { r.grab={g,t:1.8}; opsStageHud(r); } }
    if(r.alarm&&g.dog&&Math.hypot(g.x-me.x,g.y-me.y)<10&&!r.grab&&r.smokeT<=0){ r.grab={g,t:1.8}; opsStageHud(r); } }
  if(lookout){ const c=STG.actors.get('crew'+r.crew.indexOf('hobb')); if(c&&r.guards.some(g=>g.susp>30)&&c.emoteT<=0) stEmote(c,'!',700); }
  if(r.smokeT>0) r.smokeT-=dt;
  if(r.grab){ r.grab.t-=dt; if(r.grab.t<=0){ r.grab=null; return opsBusted(r); } }
  // crew follow
  for(const a of STG.actors.values()) if(a.crewId&&Math.hypot(a.x-me.x,a.y-me.y)>26&&!a.path.length){ const t=wdMeT(); stGo(a,t[0]-1,t[1],84); }
  // rival crew racing you to the objective
  const rv=STG.actors.get('rival'); if(rv&&!r.rivalDone&&Math.hypot(rv.x-(r.obj[0]*16+8),rv.y-(r.obj[1]*16+15))<12){ r.rivalDone=true; r.take*=.6; opsSay('The rival crew got there first — they took a cut.'); stGo(rv,...r.start,40); }
  // objectives
  const st=J.stages[r.stage];
  if(r.phase==='entry'&&st){ if(st.k==='hold'||st.k==='vault'){ STG.marks.push({x:r.obj[0]*16+8,y:r.obj[1]*16+2,col:'#ffd84a'}); }
    if(st.k==='hold'&&r.hold&&opsNear(r.obj,1)){ r.prog+=dt/st.t; opsMeter(r.prog); if(r.prog>=1) opsStageDone(r); }
    if(st.k==='lift'){ const c=opsCourier(r); STG.marks.push({x:c.x,y:c.y-16,col:'#ffd84a'}); const behind=stSees(c,40,.9)===0, close=Math.hypot(c.x-me.x,c.y-me.y)<16;
      if(r.hold&&close&&behind){ r.prog+=dt/1.4; opsMeter(r.prog); if(r.prog>=1){ STG.actors.delete('courier'); opsStageDone(r); } } else if(r.hold&&close&&!behind&&!r.alarm){ c.susp=(c.susp||0)+dt*90; if(c.susp>=100) opsAlarm(r,'The courier shouts for help!'); } } }
  if(r.phase==='escape'){ STG.marks.push({x:r.exit[0]*16+8,y:r.exit[1]*16+4,col:'#7af07a'}); if(opsNear(r.exit,1.2)) return opsSuccess(r);
    if(r.alarm){ r.alarmT-=dt; opsMeter(Math.max(0,r.alarmT)/(r.alarmMax||40)); if(r.alarmT<=0) return opsBusted(r,'They boxed you in.'); } }
  if(typeof cwTickRun==='function') cwTickRun(r,dt);
  if(r.dial) opsDialTick(r,dt); }
function opsCourier(r){ let c=STG.actors.get('courier'); if(!c){ c=stActor('courier',{name:'Courier',look:{h:'#3a2a1a',s:'#e0b090',c:'#d8d0c0',C:'#a8a090',b:'#c8a45c'},speed:24,tint:'#ffe9b0'}); const a=opsSpot(r.D,[[-8,3],[8,3]],5)||r.loop[0], b=opsSpot(r.D,[[8,7],[-8,7],[0,8]],5)||r.loop[2]; c.route=[a,b]; c.leg=0; stPlace(c,...a); }
  if(!c.path.length){ c.leg^=1; stGo(c,...c.route[c.leg]); } return c; }
function opsStageDone(r){ if(r.crewS&&typeof cwEmit==='function') cwEmit('objective'); r.prog=0; r.hold=false; r.stage++; r.cp=r.stage; tone(880,.08,'square',.05);
  if(r.stage>=r.J.stages.length){ r.phase='escape'; opsSay(r.alarm?'Got it — run!':'Got it. Walk out like you belong.'); if(r.comp==='shift') opsShift(r); }
  else opsSay('Keycard in hand. Now the safe.'); opsStageHud(r); }
function opsShift(r){ const g=stActor('g'+r.guards.length,{name:'Guard',look:OPS_GUARD,speed:34}); stPlace(g,...r.exit); g.wp=0; g.susp=0; g.stun=0; stGo(g,...r.loop[0]); r.guards.push(g); opsSay('Shift change — a fresh guard by the exit.'); }

/* ---------- the safe dial (same component as the lodge heists) ---------- */
function opsDialOpen(r){ const st=r.J.stages[r.stage]; if(!st||st.k!=='vault') return; if(!opsNear(r.obj,1)){ toast('Get to the marked door first.','gold'); return; }
  if(r.crewS&&r.powerLock<1){ toast('Power lock: stand at the door while overwatch holds the bypass','gold'); return; }
  const n=Math.max(2,st.dials-(r.has('token')?2:0)), zone=30+(r.P.app==='loud'?14:0)+r.lvl('nell')*6+(r.lvl('nell')?4:0)+(r.techZone||0)+(r.bypass?10:0);
  if(r.has('token')) r.used.token=1; r.dial={n,i:0,zone,ang:0,spd:170,targets:Array.from({length:n},()=>Math.random()*360)}; opsStageHud(r); }
function opsDialTick(r,dt){ const d=r.dial; d.ang=(d.ang+d.spd*dt)%360; const n=r.hud.querySelector('.hg-dial .needle'); if(n) n.setAttribute('transform','rotate('+d.ang+')'); }
function opsDialZone(r){ const d=r.dial, t=d.targets[d.i]*Math.PI/180, z=d.zone*Math.PI/360, R=52, p=a=>[Math.sin(a)*R,-Math.cos(a)*R], [x1,y1]=p(t-z), [x2,y2]=p(t+z); const el=r.hud.querySelector('.hg-dial .zone'); if(el) el.setAttribute('d','M0 0 L'+x1+' '+y1+' A'+R+' '+R+' 0 0 1 '+x2+' '+y2+' Z'); }
function opsDialTap(r){ const d=r.dial; if(!d) return; if(!opsNear(r.obj,1.3)){ r.dial=null; opsStageHud(r); return; } const diff=Math.abs(((d.ang-d.targets[d.i])%360+540)%360-180);
  if(diff<=d.zone/2){ tone(880+d.i*90,.07,'square',.05); const pip=r.hud.querySelector('.hg-pips [data-p="'+d.i+'"]'); if(pip) pip.className='ok'; d.i++; d.spd*=1.12; if(d.i>=d.n){ r.dial=null; opsStageDone(r); return; } opsDialZone(r); }
  else { tone(200,.1,'square',.04); if(r.P.app==='quiet'){ r.alarmMeter+=35; if(r.alarmMeter>=100) opsAlarm(r,'The safe’s tamper alarm trips!'); else opsSay('Careful — the safe is getting twitchy.'); }
    else if(r.P.app==='social'){ const g=r.guards.filter(g=>!g.dog).sort((a,b)=>stDist(a,GR.me)-stDist(b,GR.me))[0]; if(g){ g.susp=Math.min(99,g.susp+40); g.inv=wdMeT(); g.wait=0; stGo(g,...g.inv); } } } }

/* ---------- HUD (same markup/classes as mission HUDs: .op-hud / .op-btns / .op-meter) ---------- */
function opsHud(obj,btns,meter){ const r=OPS.run; if(!r) return; r.btns=btns;
  r.hud.innerHTML='<small>OPERATION · '+esc(r.J.name.toUpperCase())+' · '+esc(r.P.app.toUpperCase())+(r.alarm?' · <span class="ops-alarm">ALARM</span>':'')+'</small><b>'+esc(obj)+'</b>'+(meter?'<i class="op-meter"><u style="width:0%"></u><span>'+esc(meter)+'</span></i>':'')
    +(r.dial?'<div class="hg ops-dial"><div class="hg-pips">'+Array.from({length:r.dial.n},(_,i)=>'<i data-p="'+i+'" class="'+(i<r.dial.i?'ok':'')+'"></i>').join('')+'</div><svg class="hg-dial" viewBox="-60 -60 120 120"><circle r="52" class="rim"/><path class="zone"/><line class="needle" x1="0" y1="0" x2="0" y2="-46"/><circle r="6" class="hub"/></svg></div>':'')
    +'<div class="op-btns">'+btns.map((b,i)=>'<button data-b="'+i+'" class="'+(b.gold?'gold':'')+'">'+esc(b.label)+'</button>').join('')+'<button data-b="x" aria-label="Abort">II</button></div>'; if(r.dial) opsDialZone(r); }
const opsMeter=v=>{ const u=OPS.run&&OPS.run.hud.querySelector('.op-meter u'); if(u) u.style.width=Math.round(Math.max(0,Math.min(1,v))*100)+'%'; };
function opsStageHud(r){ const st=r.J.stages[r.stage], B=[];
  if(r.grab){ B.push({label:r.stam>0?'Shove! ('+r.stam+')':'Struggle',gold:true,fn:()=>opsShove(r)}); opsHud(r.grab.g.dog?'The dog has your sleeve!':'A guard grabs you!',B); return; }
  if(r.crewS) B.push({label:'Call overwatch',fn:()=>{ const s=r.J.stages[r.stage]; cwEmit('say',{v:s&&s.k==='vault'&&r.powerLock<1?'bypass':'distract'}); toast('📣 Called overwatch','gold'); }});
  if(r.P.app==='quiet') B.push({label:r.crouch?'Stand':'Crouch',fn:()=>{ r.crouch=!r.crouch; GR.slow=r.crouch?.55:1; opsStageHud(r); }});
  if(r.noise>0) B.push({label:'Noise ×'+r.noise,fn:()=>{ r.armed=true; toast('Tap where to make the noise','gold'); }});
  if(r.alarm&&r.smoke>0) B.push({label:'Smoke',fn:()=>{ r.smoke--; r.used.smoke=1; r.smokeT=4; r.guards.forEach(g=>{ g.path=[]; stEmote(g,'?',900); }); opsSay('Smoke! Move!'); opsStageHud(r); }});
  if(r.phase==='escape'){ opsHud(r.alarm?'Escape to the green marker before they box you in!':'Walk out to the green marker.',B,r.alarm?'Clock':null); return; }
  if(st.k==='hold'){ B.push({label:st.label+' (hold)',gold:true,hold:true}); opsHud(st.label+' at the marked door without being seen.',B,'Progress'); return; }
  if(st.k==='lift'){ B.push({label:'Lift the keycard (hold)',gold:true,hold:true}); opsHud('Lift the courier’s keycard — come up behind him.',B,'Lift'); return; }
  if(st.k==='vault'){ if(r.dial) B.unshift({label:'Crack',gold:true,fn:()=>opsDialTap(r)}); else B.push({label:'Work the safe',gold:true,fn:()=>opsDialOpen(r)}); opsHud(r.dial?'Tap Crack when the needle is in the gold.':'Crack the safe at the marked door.',B,r.P.app==='quiet'&&!r.dial?'Tamper':null); if(r.P.app==='quiet') opsMeter(r.alarmMeter/100); } }
function opsShove(r){ const g=r.grab&&r.grab.g; if(!g) return; if(r.stam<=0){ r.grab=null; return opsBusted(r); } r.stam--; r.stats.shoves++; g.stun=2.4+r.lvl('brick')*1.2; const dx=g.x-GR.me.x, dy=g.y-GR.me.y, d=Math.hypot(dx,dy)||1; g.x+=dx/d*14; g.y+=dy/d*6; stEmote(g,'*',1200); r.grab=null; tone(330,.06,'square',.05); opsStageHud(r); }

/* ---------- endings ---------- */
function opsClear(){ const r=OPS.run; if(!r) return; r.dead=true; r.hud.remove(); stReset(); GR.slow=1; OPS.run=null; GR.el&&GR.el.classList.remove('story-running'); }
function opsCrewAfter(r,ok){ for(const id of r.crew){ const c=opsCrewS(id); c.jobs++; c.loyal=Math.max(0,Math.min(100,c.loyal+(ok?6:-8))); if(ok){ c.xp+=r.J.tier*20; while(c.lvl<5&&c.xp>=c.lvl*60){ c.xp-=c.lvl*60; c.lvl++; toast('⬆️ '+OPS_CREW[id].name+' is now level '+c.lvl,'gold'); } } } }
function opsUseKit(r){ const O=opsS(); if(r.P.kit.includes('noise')) O.kit.noise=Math.max(0,(O.kit.noise||0)-(Math.min(3,O.kit.noise||0)-r.noise)); for(const k of ['smoke','token']) if(r.used[k]) O.kit[k]=Math.max(0,(O.kit[k]||0)-1); }
function opsSuccess(r){ const O=opsS(), J=r.J, secs=(performance.now()-r.t0)/1000, stars=Math.min(r.cpUsed?2:3,1+(r.stats.alarms?0:1)+(!r.stats.alarms&&secs<=J.par?1:0));
  if(J.raid&&typeof raidDone==='function') return raidDone(r,true,stars);
  const cut=r.crew.length*.15, take=Math.round(r.take*(1-cut)); if(r.crewS&&typeof cwFinish==='function') cwFinish(r,true,take,stars); else setBank(take); opsUseKit(r); opsCrewAfter(r,true);
  const xp=J.tier*40+stars*15; O.xp+=xp; const before=O.done[r.id]; O.done[r.id]={stars:Math.max(stars,before?before.stars:0),runs:(before?before.runs:0)+1,best:Math.min(secs,before?before.best:1e9)}; O.cd[r.id]=Date.now()+45*60e3;
  opsAddHeat(J.loc,J.fac,(r.P.app==='loud'?45:r.stats.alarms?30:10)*J.tier/(J.tier>1?1.5:1)); fgEmit('operation',{job:r.id,ok:true,stars,take,alarms:r.stats.alarms,coop:!!r.crewS}); save();
  const rk=opsRank(); opsClear(); try{ fx.confetti(stars===3?120:60); }catch(e){} [523,659,784,1047].forEach((f,i)=>tone(f,.1,'square',.04,i*.08));
  modal('<div class="cel"><div class="cel-t">'+esc(J.name)+'</div><div class="cel-big">'+(r.crewS?'Crew take '+esc(fmt$(take)):'+'+esc(fmt$(take)))+'</div><p style="text-align:center">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+' · +'+xp+' xp · '+esc(OPS_RANKS[rk][1])+(r.crew.length?' · crew cut '+Math.round(cut*100)+'%':'')+'<br><span class="muted">Heat at '+esc(J.loc)+': '+Math.round(opsHeat(J.loc))+'</span></p><div class="fgm-row"><button class="btn gold" data-a="closeModal">Lay low</button></div></div>'); }
function opsBusted(r,why){ if(r.dead) return; const J=r.J; if(J.raid&&typeof raidDone==='function'){ tone(200,.4,'sawtooth',.06); return raidDone(r,false,0); } if(r.crewS&&typeof cwFinish==='function') cwFinish(r,false,0,0); tone(200,.4,'sawtooth',.06); opsAddHeat(J.loc,J.fac,40); opsCrewAfter(r,false); fgEmit('operation',{job:r.id,ok:false}); save();
  const canCp=!r.cpUsed&&r.stage>0; const P=r.P, stage=r.stage; opsUseKit(r); opsClear();
  modal('<div class="cel"><div class="cel-t">Busted</div><p style="text-align:center">'+esc(why||'They’ve got you.')+' You’re escorted off the grounds empty-handed.<br><span class="muted">No money lost · heat +40 · crew shaken</span></p><div class="fgm-row" style="flex-direction:column;gap:8px">'
    +(canCp?'<button class="btn gold wide" data-a="opsRetry" data-v="'+stage+'">Try again from the checkpoint</button>':'')+'<button class="btn wide" data-a="closeModal">Walk away</button></div></div>');
  OPS.retry=canCp?{P,stage}:null; }
ACT.opsRetry=()=>{ closeModal(); const R=OPS.retry; if(!R) return; OPS.retry=null; opsStart(R.P); const r=OPS.run; if(!r) return; r.cpUsed=true; r.update=null; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; opsEnter(r); r.stage=Math.min(R.stage,r.J.stages.length-1); opsStageHud(r); };
function opsAbort(){ const r=OPS.run; if(!r) return; if(r.phase==='travel'){ opsClear(); return; } modal('<div class="fgm-k">Abort the operation?</div><p class="muted" style="text-align:center">You slip away with nothing. Heat +10.</p><div class="fgm-row"><button class="btn" data-a="closeModal">Keep going</button><button class="btn gold" data-a="opsAbortYes">Abort</button></div>'); }
ACT.opsAbortYes=()=>{ closeModal(); const r=OPS.run; if(!r) return; opsAddHeat(r.J.loc,r.J.fac,10); opsUseKit(r); opsClear(); };

/* ---------- hooks into the Grounds ---------- */
if(typeof storyGroundDraw==='function'){ const _sgdOps=storyGroundDraw; storyGroundDraw=function(ctx,t,cx,cy,VW,VH){ const ret=_sgdOps.apply(this,arguments); const r=OPS.run; if(!r) return ret;
  const now=performance.now(), dt=Math.min(.05,(now-(STG.last||now))/1000); STG.last=now; if(!document.querySelector('.lvlup,#fgModal.on')){ r.update&&r.update(dt); stUpdate(dt); }
  if(r.comp==='power'&&r.phase!=='travel'){ ctx.fillStyle='rgba(6,8,20,.45)'; ctx.fillRect(0,0,VW,VH); }
  if(r.alarm&&Math.sin(t*8)>0){ ctx.fillStyle='rgba(224,32,58,.10)'; ctx.fillRect(0,0,VW,VH); }
  if(r.smokeT>0){ ctx.fillStyle='rgba(200,200,210,'+(.35*r.smokeT/4)+')'; ctx.beginPath(); ctx.arc(GR.me.x-cx,GR.me.y-cy-8,40,0,7); ctx.fill(); }
  stDraw(ctx,t,cx,cy,VW,VH); if(r.dial||r.grab) {} return ret; }; }
if(typeof storyGroundTap==='function'){ const _sgtOps=storyGroundTap; storyGroundTap=function(tx,ty){ const r=OPS.run; if(!r) return _sgtOps.apply(this,arguments);
  if(r.armed&&r.noise>0){ r.armed=false; r.noise--; const px=tx*16+8, py=ty*16+12; tone(900,.03,'square',.02); for(const g of r.guards) if(!g.dog&&Math.hypot(g.x-px,g.y-py)<120&&!r.alarm){ g.inv=[tx,ty]; g.wait=0; stEmote(g,'?'); stGo(g,tx,ty,34); } opsStageHud(r); return true; }
  wdWalkTo(tx,ty); return true; }; }
if(typeof closeGrounds==='function'){ const _cgOps=closeGrounds; closeGrounds=function(){ if(OPS.run){ const r=OPS.run; if(r.phase!=='travel') opsAddHeat(r.J.loc,r.J.fac,10); opsClear(); } return _cgOps.apply(this,arguments); }; }

/* ---------- phone: Ops tab (rank, heat, crew hiring, kit) ---------- */
function opsPhoneHTML(){ const O=opsS(); if(!O.unlocked) return '<p class="muted" style="text-align:center">No one has offered you work. The underground is where offers are made.</p>';
  const rk=opsRank(), next=OPS_RANKS[rk+1], locs=Object.keys(O.heat).filter(k=>opsHeat(k)>=1);
  return '<div class="cas-rep"><b>'+esc(OPS_RANKS[rk][1])+'</b><span>'+O.xp+(next?' / '+next[0]:'')+' xp</span><u><i style="width:'+(next?Math.min(100,O.xp/next[0]*100):100)+'%"></i></u><small>Operations rank · separate from casino reputation and relationships</small></div>'
    +'<div class="rg-list"><p class="small muted">Heat: '+(locs.length?locs.map(k=>esc(k)+' '+Math.round(opsHeat(k))).join(' · '):'none — you’re a ghost')+(Object.keys(O.fheat).length?' · factions '+Object.keys(O.fheat).map(k=>esc(k)+' '+Math.round(opsHeat(k,true))).join(' · '):'')+'</p>'
    +(locs.length?'<button class="btn wide" data-a="opsClean">Pay the fixer to cool your hottest spot · '+esc(k$(nice(Math.max(50000,cashNow()*.01))))+'</button>':'')
    +Object.entries(OPS_CREW).map(([id,C])=>{ const c=opsCrewS(id), fee=nice(Math.max(100000,cashNow()*C.fee));
      return '<div class="rg-card" style="--t:'+C.look.c+'"><div><b>'+esc(C.name)+'</b> <small>'+esc(C.role)+'</small><em>'+(c.hired?'Level '+c.lvl+' · loyalty '+c.loyal:'Available')+'</em></div><p>'+esc(C.does)+(c.hired?' · '+c.jobs+' jobs':'')+'</p>'
        +(c.hired?'':'<div class="rg-btns"><button class="btn" data-a="opsHire" data-v="'+id+'" '+(S.bank<fee?'disabled':'')+'>Hire · '+esc(k$(fee))+'</button></div>')+'</div>'; }).join('')
    +'<p class="small muted">Kit</p>'+Object.entries(OPS_KIT).map(([id,K])=>{ const price=nice(Math.max(25000,cashNow()*K.buy)), have=O.kit[id]||0, own=K.perm&&have;
      return '<div class="rg-card" style="--t:#c8a45c"><div><b>'+esc(K.name)+'</b><em>'+(K.perm?(own?'Owned':''):'×'+have)+'</em></div><p>'+esc(K.does)+'</p>'+(own?'':'<div class="rg-btns"><button class="btn" data-a="opsBuy" data-v="'+id+'" '+(S.bank<price?'disabled':'')+'>Buy'+(K.uses>1?' '+K.uses:'')+' · '+esc(k$(price))+'</button></div>')+'</div>'; }).join('')+'</div>'; }
phoneTab('ops','Ops',opsPhoneHTML);
Object.assign(ACT,{ opsHire:el=>{ const id=el.dataset.v, C=OPS_CREW[id], fee=nice(Math.max(100000,cashNow()*C.fee)); if(S.bank<fee) return; setBank(-fee); opsCrewS(id).hired=true; save(); toast('🤝 '+C.name+' joins your crew','gold'); phoneOpen('ops'); },
  opsBuy:el=>{ const id=el.dataset.v, K=OPS_KIT[id], price=nice(Math.max(25000,cashNow()*K.buy)); if(S.bank<price) return; setBank(-price); const O=opsS(); O.kit[id]=K.perm?1:(O.kit[id]||0)+(K.uses||1); save(); toast('🧰 '+K.name,'gold'); phoneOpen('ops'); },
  opsClean:()=>{ const O=opsS(), k=Object.keys(O.heat).sort((a,b)=>opsHeat(b)-opsHeat(a))[0], fee=nice(Math.max(50000,cashNow()*.01)); if(!k||S.bank<fee) return; setBank(-fee); O.heat[k]={v:Math.max(0,opsHeat(k)-30),at:Date.now()}; const f=Object.values(OPS_JOBS).find(j=>j.loc===k); if(f&&O.fheat[f.fac]) O.fheat[f.fac]={v:Math.max(0,opsHeat(f.fac,true)-20),at:Date.now()}; save(); toast('🧹 The fixer makes some calls. Heat at '+k+' drops.','gold'); phoneOpen('ops'); } });
