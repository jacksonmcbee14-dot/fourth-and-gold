// Opening chapter (Campaign Missions 01–05). SPOILER-SENSITIVE content — engine in js/story/stage.js.
// Every mission is played: a foot pursuit, the real blackjack table, a real round of golf + stealth,
// a house defense (your pet and cameras help), and a real horse race. Checkpoints survive leaving the Grounds.
// Save: completion flags gsState().deductions.openingWin0..4 (kept from the first version) + gsState().op.
const OPEN={run:null,guide:true};
const OPEN_TITLES=['Last witness','The house seat','Playing through','Blackout','Down the stretch'];
const OP_LOOK={vale:{h:'#3e2327',s:'#ab7156',c:'#48b9a5',C:'#255e58',b:'#e9c77e'},pike:{h:'#262230',s:'#e5b497',c:'#b64948',C:'#642c39',b:'#f0d080'},
  guard:{h:'#1a1a1a',s:'#c99872',c:'#4a4a58',C:'#2a2a34',b:'#8a8a98'},crew:{h:'#111111',s:'#b98a68',c:'#2a2a3a',C:'#16161e',b:'#3a3a4a'}};
function opState(){ const q=gsState(); q.op=Object.assign({cp:{},choices:{},best:{},rel:{vale:0,pike:0},paid:{},away:null},q.op||{}); return q.op; }
function openingIndex(){ const f=gsState().deductions; const i=OPEN_TITLES.findIndex((_,n)=>!f['openingWin'+n]); return i<0?5:i; }
const opDone=n=>!!gsState().deductions['openingWin'+n];
function opDoor(k,v){ const L=wdGen().L.find(o=>o.k===k&&(v==null||o.course===v||o.track===v)); return L?L.door.slice():null; }
const opNear=(p,r)=>Math.abs(Math.floor(GR.me.x/16)-p[0])+Math.abs(Math.floor((GR.me.y-1)/16)-p[1])<=(r||1);
const opPx=p=>({x:p[0]*16+8,y:p[1]*16+15});

/* ---------- the chapter card (Story button / journal) ---------- */
function openingCard(){ const n=openingIndex(), op=opState();
  return '<section class="gs-lead op-card"><small>OPENING NIGHT</small><h3>'+(n<5?esc(OPEN_TITLES[n]):'Chapter complete')+'</h3>'
    +OPEN_TITLES.map((t,i)=>'<div class="op-row '+(opDone(i)?'done':i===n?'now':'lock')+'"><b>'+(i+1)+'</b><span>'+esc(opDone(i)||i===n?t:'???')+'</span><em>'+(op.best[i]?'★'.repeat(op.best[i])+'☆'.repeat(3-op.best[i]):'')+'</em>'
      +(opDone(i)?'<button data-a="openingStart" data-v="'+i+'">Replay</button>':i===n?'<button class="gold" data-a="openingStart" data-v="'+i+'">Play</button>':'')+'</div>').join('')+'</section>';
}
ACT.openingStart=el=>{ const n=el&&el.dataset&&el.dataset.v!=null?+el.dataset.v:openingIndex()%5; closeModal(); if(!GR.open) openGrounds(); openingStart(n); };
ACT.openingArchive=()=>{ GS_UI.tab='evidence'; gsJournal(); };
ACT.openingWaypoint=()=>{ const r=OPEN.run; if(!r||!r.target) return; closeModal(); wdWalkTo(...r.target); };

/* ---------- compact HUD ---------- */
function opHud(obj,meter,buttons){ const r=OPEN.run; if(!r) return; r.obj=obj;
  r.hud.innerHTML='<small>'+(r.n+1)+' / 5 · '+esc(OPEN_TITLES[r.n].toUpperCase())+(r.replay?' · REPLAY':'')+'</small><b>'+esc(obj)+'</b>'+(meter?'<i class="op-meter"><u style="width:0%"></u><span>'+esc(meter)+'</span></i>':'')
    +'<div class="op-btns">'+(buttons||[]).map((b,i)=>'<button data-b="'+i+'" class="'+(b.gold?'gold':'')+'">'+esc(b.label)+'</button>').join('')+'<button data-b="x" aria-label="Pause mission">II</button></div>';
  r.btns=buttons||[]; }
function opMeter(v){ const u=OPEN.run&&OPEN.run.hud.querySelector('.op-meter u'); if(u) u.style.width=Math.round(Math.max(0,Math.min(1,v))*100)+'%'; }
function opBtnLabel(i,label){ const b=OPEN.run&&OPEN.run.hud.querySelector('[data-b="'+i+'"]'); if(b) b.textContent=label; }

/* ---------- run lifecycle ---------- */
function openingStop(){ const r=OPEN.run; if(!r) return; r.dead=true; r.hud.remove(); stReset(); GR.slow=1; OPEN.run=null; if(GR.el) GR.el.classList.remove('story-running'); }
class OpStop extends Error{}
function openingStart(n){
  openingStop(); if(typeof FIELD!=='undefined'){ FIELD.run=null; GR.el.querySelector('.field-tracker')?.remove(); }
  const hud=document.createElement('section'); hud.className='op-hud'; GR.el.appendChild(hud); GR.el.classList.add('story-running');
  const r=OPEN.run={n,hud,target:null,update:null,dead:false,t0:performance.now(),replay:opDone(n),stats:{}}; STG.talkTime=0;
  hud.onclick=e=>{ const b=e.target.closest('[data-b]'); if(!b) return; if(b.dataset.b==='x'){ opPause(); return; } const B=r.btns[+b.dataset.b]; if(B&&B.fn) B.fn(); };
  hud.onpointerdown=e=>{ const b=e.target.closest('[data-b]'); const B=b&&r.btns[+b.dataset.b]; if(B&&B.hold) B.hold(true); };
  hud.onpointerup=hud.onpointercancel=hud.onpointerleave=()=>r.btns.forEach(B=>B.hold&&B.hold(false));
  const alive=()=>{ if(r.dead||OPEN.run!==r) throw new OpStop(); };
  r.alive=alive;
  [m1,m2,m3,m4,m5][n](r).catch(e=>{ if(!(e instanceof OpStop)) console.error(e); });
}
function opPause(){ const r=OPEN.run; if(!r) return; modal('<div class="fgm-k">⏸ Mission paused</div><p class="muted" style="text-align:center">Your last checkpoint is saved.</p><div class="fgm-row" style="flex-direction:column;gap:8px"><button class="btn gold wide" data-a="closeModal">Keep playing</button><button class="btn wide" data-a="openingQuit">Leave the mission</button></div>'); }
ACT.openingQuit=()=>{ closeModal(); openingStop(); };
const opUntil=(r,fn)=>new Promise((res,rej)=>{ const chk=()=>{ if(r.dead||OPEN.run!==r) return rej(new OpStop()); if(fn()) res(); else setTimeout(chk,50); }; chk(); });
async function opCp(r,name){ const op=opState(); op.cp[r.n]=name; save(); }
function opFinish(r,stars,line){ const op=opState(), first=!opDone(r.n); gsState().deductions['openingWin'+r.n]=true; op.best[r.n]=Math.max(op.best[r.n]||0,stars); op.cp[r.n]=null; save();
  if(typeof gainXP==='function'&&first) gainXP(60+r.n*20,'Opening night');
  const secs=Math.round((performance.now()-r.t0)/1000), talk=Math.round(STG.talkTime);
  r.stats.secs=secs; r.stats.talk=talk; opLog(r.n,secs,talk);
  opHud(line,null,r.n<4?[{label:'Next mission',gold:true,fn:()=>openingStart(r.n+1)},{label:'Explore',fn:()=>openingStop()}]:[{label:'Done',gold:true,fn:()=>openingStop()}]);
  r.hud.querySelector('small').textContent=(r.n+1)+' / 5 · COMPLETE · '+'★'.repeat(stars)+'☆'.repeat(3-stars);
  try{ fx.confetti(first?120:50); }catch(e){} [523,659,784,1047].forEach((f,i)=>tone(f,.1,'square',.04,i*.08)); }
// Play-time vs. bubble-reading time per run, kept for the reading-ratio check (TEST_MATRIX).
function opLog(n,secs,talk){ const op=opState(); op.log=(op.log||[]).concat([[n,secs,talk]]).slice(-20); save(); }

/* ---------- Mission 01: foot pursuit ---------- */
async function m1(r){
  const home=opDoor('home'), op=opState(); op.intro=1; save();
  const me=GR.me; me.x=home[0]*16+8; me.y=(home[1]+1)*16+15; me.path=[];
  const vale=stActor('vale',{name:'Vale',look:OP_LOOK.vale,speed:110,tint:'#93f3d5'}), pike=stActor('pike',{name:'Pike',look:OP_LOOK.pike,speed:70,carry:'case',tint:'#ff9c88'});
  stPlace(vale,home[0]+9,home[1]+1); stPlace(pike,home[0],home[1]);
  await stCine(async()=>{ stFocus(pike); stEmote(pike,'!'); await stWalk(pike,home[0]-2,home[1]+1,60); r.alive();
    await stSay(pike,'Lovely place. Shame it’s mine now.'); r.alive();
    stFocus(vale); stEmote(vale,'!'); await stWalk(vale,home[0]+2,home[1]+1,120); r.alive();
    await stSay(vale,'He just lifted the deed to your lodge!'); r.alive(); await stSay(vale,'Run him down. I’ll cut the path.'); r.alive(); });
  // escape routes: west first; Vale blocks, he doubles back east, then north
  const exits=[wdNearPass(home[0]-30,home[1]+1),wdNearPass(home[0]+27,home[1]+1),wdNearPass(home[0]+1,home[1]-21)].filter(Boolean);
  let leg=0, stam=1.2, tired=0, fails=0, caught=false; stGo(pike,...exits[0],78);
  const route=pike.path.slice(), choke=route[Math.floor(route.length*.55)]||exits[0]; stGo(vale,...choke,96);
  opHud('Catch Pike before he gets away.','Pike',null); r.target=exits[0]; STG.marks=[{x:pike.x,y:pike.y-12,col:'#ff9c88'}];
  // Pike sprints when you close in, then tires — that's your window. Vale blocks his first escape; he doubles back.
  const chase=dt=>{ const d=stDist(pike,me); STG.marks[0].x=pike.x; STG.marks[0].y=pike.y-12; r.target=[Math.floor(pike.x/16),Math.floor((pike.y-1)/16)];
    if(tired>0){ tired-=dt; pike.speed=50-fails*4; if(tired<=0) stam=1.2; }
    else if(d<46&&stam>0){ pike.speed=100-fails*6; stam-=dt; if(stam<=0){ tired=1.3+fails*.3; stEmote(pike,'?',900); } }
    else pike.speed=78-Math.min(18,fails*9);
    if(leg===0&&stDist(pike,vale)<26){ leg=1; stEmote(pike,'!'); stSay(vale,'Not this way!',1200); stGo(pike,...exits[1]); stGo(vale,home[0]+4,home[1]+1,90); }
    else if(leg===1&&d<34&&tired<=0&&Math.random()<dt*.5&&exits[2]){ leg=2; stGo(pike,...exits[2]); stSay(pike,'Too slow!',1100); }
    opMeter(1-Math.min(1,d/150));
    if(d<11){ caught=true; r.update=null; } else if(!pike.path.length){ fails++; r.update=null; r.fail=true; } };
  r.update=chase;
  while(!caught){ await opUntil(r,()=>caught||r.fail); if(caught) break;
    r.fail=false; await stCine(async()=>{ stFocus(pike); await stSay(pike,'Ha! See you around.'); r.alive(); stFocus(vale); await stSay(vale,'He’s doubling back past the lodge!'); r.alive(); });
    stPlace(pike,home[0]-6,home[1]+1); leg=1; stam=1.2; tired=0; stGo(pike,...exits[1]); opHud('Catch Pike — he’s tiring.','Pike',null); r.update=chase; }
  r.alive(); STG.marks=[]; const secs=(performance.now()-r.t0)/1000;
  const cx=pike.x, cy=pike.y; let caseAt=null;
  await stCine(async()=>{ stEmote(pike,'!'); pike.carry=null; caseAt={x:cx,y:cy}; r.caseAt=caseAt; await stSay(pike,'Ow! Fine — keep the box!'); r.alive();
    stGo(pike,...exits[2],120); await stWait(500); stWalk(vale,Math.floor(cx/16)+1,Math.floor(cy/16),100); await stSay(vale,'He dropped the case. Grab it.'); r.alive(); });
  opHud('Pick up the case.',null,null); r.target=[Math.floor(cx/16),Math.floor((cy-1)/16)]; STG.marks=[{x:cx,y:cy-4}];
  await opUntil(r,()=>Math.hypot(me.x-cx,me.y-cy)<12); STG.marks=[]; r.caseAt=null; pike.hidden=true;
  await stCine(async()=>{ stFocus(vale); await stSay(GR_ME_ACTOR,'It’s empty. Just a black chip.'); r.alive(); await stSay(vale,'A house chip. Pike wants you at his table.'); r.alive(); await stSay(vale,'Then let’s give him a reason.'); r.alive(); });
  opState().rel.vale+=1; opFinish(r,secs<30?3:secs<60?2:1,'Pike ran. The case held only a black house chip.');
}
const GR_ME_ACTOR={id:'me',name:''};

/* ---------- Mission 02: the real blackjack table ---------- */
async function m2(r){
  const home=opDoor('home'), op=opState(), vale=stActor('vale',{name:'Vale',look:OP_LOOK.vale,tint:'#93f3d5'}); stPlace(vale,home[0]+1,home[1]+1);
  if(op.away&&op.away.n===1&&op.away.done){ op.away=null; save(); return m2b(r,vale); }
  opHud('Meet Vale at the lodge door.'); r.target=[home[0]+1,home[1]+1]; STG.marks=[opPx(r.target)];
  await opUntil(r,()=>stDist(vale,GR.me)<20); STG.marks=[];
  let pick=op.choices.m2;
  await stCine(async()=>{ stFocus(vale); await stSay(vale,'Pike works the blackjack tables tonight.'); r.alive(); await stSay(vale,'Win big, or win often. He’ll notice either.'); r.alive();
    pick=await stChoice('How do you play it?',['Bold — big bets','Patient — steady hands']); r.alive(); op.choices.m2=pick; save();
    await stSay(vale,pick?'Smart. He trusts patient players.':'Loud. Good. He loves a show.'); r.alive(); });
  opHud('Win Pike’s attention at the blackjack table.',null,[{label:'Go to the table',gold:true,fn:()=>opToTable(r)}]);
}
function opToTable(r){ const op=opState(); op.away={n:1,attn:0,done:false,style:op.choices.m2|0}; save();
  closeGrounds(); S.mode='casino'; S.ctab='blackjack'; if(typeof LODGE!=='undefined') LODGE.from=true; save(); if(typeof lodgeActive==='function'&&lodgeActive()) lodgeHide(); scrollTo(0,0); render(); opAwayHud(); }
fgOn('blackjack',d=>{ const op=opState(), a=op.away; if(!a||a.n!==1||a.done) return;
  const ratio=Math.max(1,Math.min(4,(d.bet||0)/Math.max(1,d.min||1000))), bold=!a.style;
  let gain=d.wins*(bold?18+14*Math.sqrt(ratio):26)+d.losses*(bold?9:5)+d.pushes*4; a.attn=Math.min(100,a.attn+gain);
  const lines=a.attn>=100?['Pike: Nice hands. The Links — now.']:d.wins?[bold?'Pike glances over at your stack.':'Pike nods. He’s counting your wins.']:['Pike smirks. Keep going.'];
  if(a.attn>=100) a.done=true; save(); opAwayHud(lines[0]); });
function opAwayHud(line){ let el=document.getElementById('openingAway'); const a=opState().away;
  if(!a||(GR&&GR.open)){ if(el) el.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='openingAway'; el.className='opening-away'; document.body.appendChild(el);
    el.onclick=e=>{ const b=e.target.dataset.away; if(b==='back'){ el.remove(); openGrounds(); openingStart(1); } else if(b==='quit'){ opState().away=null; save(); el.remove(); } }; }
  el.innerHTML='<small>2 / 5 · THE HOUSE SEAT</small><b>'+(a.done?'Pike wants a round of golf. Head out back.':'Win Pike’s attention')+'</b>'+(a.done?'<button data-away="back">Out back</button>':'')+'<button data-away="quit" aria-label="Leave mission">×</button>'
    +'<i class="op-meter"><u style="width:'+Math.round(a.attn)+'%"></u><span>Pike’s attention</span></i>'+(line?'<em>'+esc(line)+'</em>':'');
}
const _renderOpAway=render; render=function(){ _renderOpAway.apply(this,arguments); opAwayHud(); };
async function m2b(r,vale){
  const home=opDoor('home'), links=opDoor('golf','links'), pike=stActor('pike',{name:'Pike',look:OP_LOOK.pike,tint:'#ff9c88'}); stPlace(pike,home[0],home[1]);
  await stCine(async()=>{ stFocus(pike); await stSay(pike,'You play like you’ve got nothing to lose.'); r.alive(); await stSay(pike,'Links. Three holes. Bring your nerve.'); r.alive();
    stGo(pike,links[0],links[1]+1,58); await stSay(vale,'Follow him. Not too close.'); r.alive(); });
  opHud('Follow Pike to the Links clubhouse.','Keep your distance'); r.target=links; let close=0;
  r.update=dt=>{ const d=stDist(pike,GR.me); opMeter(1-Math.min(1,Math.abs(d-60)/60)); if(d<24){ close+=dt; if(close>1.2){ close=0; stEmote(pike,'?'); stSay(pike,'Shadowing me?',1100); pike.speed=40; r.stats.spotted=(r.stats.spotted||0)+1; } } else { close=Math.max(0,close-dt); pike.speed=58; } };
  await opUntil(r,()=>!pike.path.length&&stDist(pike,GR.me)<70); r.update=null;
  opState().rel.pike+=1; opFinish(r,(r.stats.spotted||0)===0?3:r.stats.spotted<2?2:1,'Pike waits at the first tee.');
}

/* ---------- Mission 03: real golf vs. Pike, then stealth ---------- */
async function m3(r){
  const links=opDoor('golf','links'), op=opState(), me=GR.me;
  const vale=stActor('vale',{name:'Vale',look:OP_LOOK.vale,tint:'#93f3d5'}), pike=stActor('pike',{name:'Pike',look:OP_LOOK.pike,tint:'#ff9c88'});
  stPlace(pike,links[0]+1,links[1]+1); stPlace(vale,links[0]-2,links[1]+1);
  if(op.cp[2]!=='stealth'){
    opHud('Meet Pike at the Links clubhouse.'); r.target=[links[0],links[1]+1]; STG.marks=[opPx(r.target)];
    await opUntil(r,()=>stDist(pike,me)<24); STG.marks=[];
    await stCine(async()=>{ stFocus(pike); await stSay(pike,'Three holes. Lowest score calls the shots.'); r.alive(); stFocus(vale); await stSay(vale,'Keep him busy. I’ll find where he stashed it.'); r.alive(); });
    const pk=[0,0,0]; let mine=[];
    const offH=fgOn('golfHole',d=>{ if(!d.mission||d.course!=='links') return; const ps=d.par+[-1,0,0,0,1,1][Math.floor(Math.random()*6)]; pk[d.hole]=ps; mine[d.hole]=d.strokes;
      const diff=d.strokes-ps; opGolfBubble('Pike: '+ps+(diff<0?' — “Lucky.”':diff>0?' — “Keep up.”':' — “Square.”')); });
    const res=await new Promise(res=>{ opHud('Beat Pike over three holes.',null,[{label:'Tee off',gold:true,fn:()=>openGolf({course:'links',holes:3,mission:true,vs:'vs Pike'})}]);
      const off=fgOn('golf',d=>{ if(!d.mission||d.course!=='links') return; off(); res(d); }); }); offH(); r.alive();
    const pt=pk.reduce((a,b)=>a+(b||0),0), beat=res.total<pt; r.stats.beat=beat; op.choices.m3golf=beat?1:0; op.rel.pike+=beat?2:0; save();
    await opUntil(r,()=>!document.querySelector('.golf.on'));
    await stCine(async()=>{ stFocus(pike); await stSay(pike,beat?'Beginner’s luck. Rematch soon.':res.total===pt?'A draw. Annoying.':'Carry my bag next time.'); r.alive();
      stGo(pike,links[0]+12,links[1]+6,50); stFocus(vale); stWalk(vale,links[0]-1,links[1]+1); await stSay(vale,'Found it. His crew guards the tool shed.'); r.alive();
      await stSay(vale,'Stay low. A tossed pebble turns heads.'); r.alive(); });
    await opCp(r,'stealth');
  }
  return m3stealth(r,links,vale);
}
function opGolfBubble(t){ const g=document.getElementById('golf'); if(!g) return; const b=document.createElement('div'); b.className='op-golfbub'; b.textContent=t; g.appendChild(b); setTimeout(()=>b.remove(),3200); }
async function m3stealth(r,links,vale){
  const me=GR.me, start=[links[0],links[1]+1];
  let shed=null; for(const [dx,dy] of [[8,-4],[-8,-4],[8,4],[-8,5],[10,0],[-10,0]]){ const p=wdNearPass(links[0]+dx,links[1]+dy); if(p&&wdPath(start[0],start[1],p[0],p[1])){ shed=p; break; } }
  if(!shed) shed=[links[0]+3,links[1]+3];
  const g1=stActor('g1',{name:'Guard',look:OP_LOOK.guard,speed:30}), g2=stActor('g2',{name:'Guard',look:OP_LOOK.guard,speed:26});
  const patrol=[[[shed[0]-3,shed[1]+1],[shed[0]+3,shed[1]+1]],[[shed[0],shed[1]-3],[shed[0]+1,shed[1]+3]]];
  const reset=()=>{ me.x=start[0]*16+8; me.y=start[1]*16+15; me.path=[]; [g1,g2].forEach((g,i)=>{ stPlace(g,...patrol[i][0]); g.leg=1; g.wait=0; g.inv=null; g.susp=0; g.look=null; stGo(g,...patrol[i][1]); }); r.pebbles=3; r.pick=0; };
  reset(); STG.cones=[{g:g1,len:56,half:.55},{g:g2,len:56,half:.55}]; r.shed=shed; r.target=shed; STG.marks=[opPx([shed[0],shed[1]])]; r.stats.seen=r.stats.seen||0;
  let crouch=false, holding=false, got=false;
  const btns=()=>[{label:crouch?'Stand up':'Crouch',fn:()=>{ crouch=!crouch; GR.slow=crouch?.55:1; opBtnLabel(0,crouch?'Stand up':'Crouch'); }},{label:'Pebble ×'+r.pebbles,fn:()=>{ if(r.pebbles>0){ r.armed=true; opBtnLabel(1,'Tap where to toss'); } }},{label:'Pick the lock (hold)',gold:true,hold:v=>holding=v}];
  opHud('Get into Pike’s shed without being seen.','Lock',btns());
  r.update=dt=>{ for(const [i,g] of [g1,g2].entries()){ const c=STG.cones[i]; c.len=crouch?34:56;
      if(g.inv){ if(!g.path.length){ g.wait+=dt; g.look=[Math.cos(g.wait*2),Math.sin(g.wait*2)*.6]; if(g.wait>2.6){ g.inv=null; g.look=null; g.wait=0; stGo(g,...patrol[i][g.leg]); } } }
      else if(!g.path.length){ g.wait+=dt; g.look=[Math.cos(g.wait*1.6+i),Math.sin(g.wait*1.6+i)*.5]; if(g.wait>1.4){ g.wait=0; g.look=null; g.leg^=1; stGo(g,...patrol[i][g.leg]); } }
      const s=stSees(g,c.len,c.half); if(s>0){ g.susp=Math.min(100,g.susp+dt*(55+120*s)*(holding?1.5:1)); c.alert=g.susp>45; if(g.susp>45&&g.emoteT<=0) stEmote(g,'?',600); } else { g.susp=Math.max(0,g.susp-dt*30); c.alert=false; }
      if(g.susp>=100&&!r.caught){ r.caught=true; } }
    if(holding&&opNear(shed,1)&&!r.caught){ r.pick+=dt/2.2; opMeter(r.pick); if(r.pick>=1) got=true; } };
  while(!got){ await opUntil(r,()=>got||r.caught); if(got) break; r.update&&(r.uSave=r.update); r.update=null; r.stats.seen++;
    const g=[g1,g2].find(x=>x.susp>=100)||g1; await stCine(async()=>{ stFocus(g); stEmote(g,'!'); await stSay(g,'Hey! Who’s back there?'); r.alive(); await stSay(vale,'Back off — try again from the clubhouse.',1600); r.alive(); });
    r.caught=false; reset(); crouch=false; GR.slow=1; holding=false; opHud('Get into Pike’s shed without being seen.','Lock',btns()); r.update=r.uSave; }
  r.update=null; STG.cones=[]; GR.slow=1; STG.marks=[opPx(start)];
  await stCine(async()=>{ await stSay(GR_ME_ACTOR,'Got it — the deed. Signed and sealed.'); r.alive(); });
  opHud('Slip back to Vale with the deed.'); r.target=start; r.update=dt=>{ for(const g of [g1,g2]) if(stSees(g,40,.5)>0&&!r.caught){ r.caught=true; } };
  await opUntil(r,()=>opNear(start,1)||r.caught); r.update=null;
  if(r.caught){ r.stats.seen++; await stCine(async()=>{ await stSay(g1,'Stop! …Huh. Gone.'); r.alive(); }); }
  STG.marks=[]; await stCine(async()=>{ stFocus(vale); await stSay(vale,'Clean work. Now get it home.'); r.alive(); await stSay(vale,'They’ll come looking tonight.'); r.alive(); });
  opState().rel.vale+=1; opFinish(r,r.stats.seen?r.stats.seen>1?1:2:3,'The deed is yours again — for now.');
}

/* ---------- Mission 04: defend your lodge (you, Vale, your pet and your cameras) ---------- */
async function m4(r){
  const home=opDoor('home'), op=opState(), me=GR.me, vale=stActor('vale',{name:'Vale',look:OP_LOOK.vale,speed:62,tint:'#93f3d5'});
  stPlace(vale,home[0]+2,home[1]+1);
  if(!opNear([home[0],home[1]+1],3)){ opHud('Head back to your lodge.'); r.target=[home[0],home[1]+1]; STG.marks=[opPx(r.target)]; await opUntil(r,()=>opNear([home[0],home[1]+1],2)); STG.marks=[]; }
  r.dark=0; let pick=op.choices.m4;
  await stCine(async()=>{ for(let i=0;i<10;i++){ r.dark=i/10*.5; await stWait(50); } stFocus(vale); await stSay(vale,'Lights are out. They’re here for the deed.'); r.alive();
    pick=await stChoice('Where’s the deed?',['Locked inside','In my pocket']); r.alive(); op.choices.m4=pick; save();
    await stSay(vale,pick?'Then they come for you. Stay moving.':'Then guard the door. I’ll take the east side.'); r.alive(); });
  const cams=typeof camsOwned==='function'&&camsOwned()>0, dog=typeof owns==='function'&&owns('decor_guard_dog'), pet=!!(S.pet&&GR.pet);
  const dirs=[[0,-13],[11,-9],[14,2],[9,11],[-12,8],[-14,-3],[-4,13],[6,-14]];
  const target=()=>pick?{x:me.x,y:me.y}:{x:home[0]*16+8,y:(home[1]+1)*16+15};
  let crew=[], waves=[2,3,3].map(n=>dog?n-1:n), deed={held:pick?'me':'home',x:0,y:0}, breaches=0, repelled=0;
  if(dog) toast('🐕 Your guard dog growls — fewer of them dare come close','gold');
  const door=[home[0],home[1]+1], reach=q=>q&&wdPath(q[0],q[1],door[0],door[1]);
  const spawn=(i,w)=>{ let p=null; for(let k=0;k<dirs.length&&!p;k++){ const d=dirs[(i*3+w*2+k)%dirs.length], q=wdNearPass(home[0]+d[0],home[1]+d[1]); if(reach(q)) p=q; }
    if(!p){ const q=wdNearPass(home[0]+(i%2?5:-5),home[1]+3); p=reach(q)?q:door; } const a=stActor('c'+w+'_'+i,{name:'',look:OP_LOOK.crew,speed:40+w*7}); stPlace(a,...p); a.home=p; crew.push(a); };
  const repel=a=>{ a.out=true; stEmote(a,'!',800); const loot=deed.held===a.id; if(loot){ deed.held='ground'; deed.x=a.x; deed.y=a.y; stSay(vale,'He dropped the deed — grab it!',1500); } stGo(a,...a.home,80); repelled++; };
  for(let w=0;w<3;w++){
    opHud(w?'More are coming — hold them off.':'Stop the intruders before they reach '+(pick?'you':'your door')+'.','Wave '+(w+1)+' of 3',null);
    for(let i=0;i<waves[w];i++){ spawn(i,w); await stWait(500); r.alive(); }
    r.update=dt=>{ const T=target(); STG.marks=[]; if(deed.held==='ground') STG.marks.push({x:deed.x,y:deed.y-4,col:'#ffd84a'});
      for(const a of crew){ if(a.out){ if(!a.path.length) a.hidden=true; continue; }
        const mv=Math.hypot(a.x-(a.lx||0),a.y-(a.ly||0)); a.lx=a.x; a.ly=a.y; a.still=mv<.01?(a.still||0)+dt:0; if(a.still>6){ if(deed.held===a.id){ deed.held=pick?'me':'home'; breaches=Math.max(0,breaches-1); stSay(vale,'He tossed it in the hedge — I’ve got it.',1500); } a.out=true; a.hidden=true; continue; } if(cams||stDist(a,me)<VWish()) STG.marks.push({x:a.x,y:a.y-14,col:'#ff6a5a'});
        if(deed.held===a.id){ if(!a.path.length){ a.out=true; a.hidden=true; deed.held='ground'; deed.x=a.x; deed.y=a.y; continue; } }
        else { if(!a.path.length||Math.random()<dt*.8){ const tx=deed.held==='ground'?deed:T; stGo(a,Math.floor(tx.x/16),Math.floor((tx.y-1)/16)); } }
        if(stDist(a,me)<12){ repel(a); continue; }
        if(stDist(a,vale)<12){ repel(a); continue; }
        if(pet&&GR.pet&&Math.hypot(GR.pet.x-a.x,GR.pet.y-a.y)<10){ repel(a); stSay(GR_ME_ACTOR,'Good '+(S.pet.species==='cat'?'kitty':'dog')+'!',900); continue; }
        const tgt=deed.held==='ground'?deed:T; if(Math.hypot(a.x-tgt.x,a.y-tgt.y)<10&&deed.held!==a.id&&(deed.held==='ground'||deed.held==='home'||deed.held==='me')){
          breaches++; deed.held=a.id; stEmote(a,'!'); stSay(vale,deed.held&&pick?'He pickpocketed you — after him!':'He’s got the deed — after him!',1500); stGo(a,...a.home,52); } }
      if(deed.held==='ground'){ deed.t=(deed.t||0)+dt; if(Math.hypot(me.x-deed.x,me.y-deed.y)<12||Math.hypot(vale.x-deed.x,vale.y-deed.y)<12||deed.t>14){ deed.held=pick?'me':'home'; deed.t=0; toast('📜 Deed back in hand','gold'); } } else deed.t=0;
      const live=crew.filter(a=>!a.out); const near=live.sort((p,q)=>stDist(p,vale)-stDist(q,vale))[0]; if(near&&!vale.path.length) stGo(vale,Math.floor(near.x/16),Math.floor((near.y-1)/16),62);
      if(pet&&GR.pet){ const n2=live.sort((p,q)=>Math.hypot(p.x-GR.pet.x,p.y-GR.pet.y)-Math.hypot(q.x-GR.pet.x,q.y-GR.pet.y))[0]; GR.pet.chase=n2?[n2.x,n2.y]:null; }
      opMeter(1-live.length/Math.max(1,waves[w])); };
    await opUntil(r,()=>crew.every(a=>a.out)&&deed.held!=='ground'&&!crew.some(a=>deed.held===a.id)); r.update=null; crew.forEach(a=>STG.actors.delete(a.id)); crew=[]; if(GR.pet) GR.pet.chase=null;
    if(w<2){ await stCine(async()=>{ stFocus(vale); await stSay(vale,w?'Last group. Coming from the trees.':'More of them. Hold steady.',1500); r.alive(); }); }
  }
  STG.marks=[]; await stCine(async()=>{ for(let i=10;i>=0;i--){ r.dark=i/10*.5; await stWait(45); } stFocus(vale); await stSay(vale,'That’s all of them.'); r.alive();
    await stSay(vale,'Hoofbeats — Pike’s making a run from the track!'); r.alive(); });
  op.rel.vale+=breaches?0:1; save(); opFinish(r,breaches===0?3:breaches<2?2:1,'Your lodge held. Pike is running for the racetrack.');
}
const VWish=()=>Math.max(GR.VW,GR.VH)*.6;

/* ---------- Mission 05: a real horse race, then the finale ---------- */
async function m5(r){
  const track=opDoor('track','meadow')||opDoor('track'), op=opState(), me=GR.me;
  const vale=stActor('vale',{name:'Vale',look:OP_LOOK.vale,tint:'#93f3d5'}), pike=stActor('pike',{name:'Pike',look:OP_LOOK.pike,tint:'#ff9c88'});
  stPlace(pike,track[0]+2,track[1]+1); stPlace(vale,track[0]-2,track[1]+1);
  if(op.cp[4]!=='finale'){
    opHud('Get to Clover Downs.'); r.target=[track[0],track[1]+1]; STG.marks=[opPx(r.target)]; await opUntil(r,()=>stDist(pike,me)<30); STG.marks=[];
    await stCine(async()=>{ stFocus(pike); await stSay(pike,'That deed? A copy. The original rides with me.'); r.alive(); await stSay(pike,'Beat me to the wire and it’s yours.'); r.alive();
      if(!S.horse){ S.horse={breed:'pony',name:'Bluebell',spd:22,sta:22,acc:22,tier:0,wins:0,races:0,silk:'#48b9a5'}; save(); stFocus(vale); await stSay(vale,'Take Bluebell. She’s quicker than she looks — and she’s yours.'); r.alive(); }
      else { stFocus(vale); await stSay(vale,'Ride. Time your strides on the green.'); r.alive(); } });
    let tries=0;
    while(true){ const d=await new Promise(res=>{ opHud('Beat Pike — finish in the top three.',null,[{label:'Race at Clover Downs',gold:true,fn:()=>{ grPause(); openHorses(); setTimeout(()=>hrStart('meadow',true),80); }}]);
        const off=fgOn('race',x=>{ if(x.track!=='meadow') return; off(); res(x); }); }); r.alive(); tries++;
      await opUntil(r,()=>!document.querySelector('.golf.on'));
      if(d.place<=3){ r.stats.place=d.place; break; }
      if(tries>=3){ r.stats.place=d.place; await stCine(async()=>{ await stSay(vale,'I grabbed his reins at the far turn. Go!'); r.alive(); }); break; }
      await stCine(async()=>{ stFocus(pike); await stSay(pike,'Again? Sure.'); r.alive(); await stSay(vale,'Hit the stride when the marker’s green.'); r.alive(); }); }
    await opCp(r,'finale');
  }
  // finale
  const rider=stActor('rider',{name:'',horse:{breed:'thoroughbred'},silk:'#48b9a5'}); stPlace(rider,track[0]-8,track[1]+3); rider.hidden=true;
  await stCine(async()=>{ stFocus(pike); stEmote(pike,'!'); await stSay(pike,'Fine! Take your precious paper.'); r.alive(); await stSay(GR_ME_ACTOR,'The original deed. Finally.'); r.alive();
    rider.hidden=false; stFocus(rider); stGo(rider,track[0]+14,track[1]+3,120); await stWait(700); r.alive(); stEmote(vale,'!'); await stSay(vale,'Those are my racing colors.'); r.alive();
    await stSay(vale,'That isn’t me riding.'); r.alive(); stFocus(pike); await stSay(pike,'You’re not the only one with a seat at that table.'); r.alive(); rider.hidden=true; });
  let pick=op.choices.m5;
  await stCine(async()=>{ pick=await stChoice('What about Pike?',['Hand him to resort security','Let him go — he owes you']); r.alive(); op.choices.m5=pick; save();
    if(pick){ op.rel.pike+=2; await stSay(pike,'I won’t forget this.'); r.alive(); stGo(pike,track[0]+12,track[1]-4,80); }
    else { op.rel.pike-=3; op.rel.vale+=1; await stSay(vale,'He’ll be talking by morning.'); r.alive(); stGo(pike,track[0],track[1]-8,40); } });
  if(!op.paid.ch1){ op.paid.ch1=1; const cash=nice(Math.max(250000,cashNow()*.01)); setBank(cash); S.lodge.owned=(S.lodge.owned||[]).concat(['prize_opening_tux']); save(); toast('🎩 Opening Night tux in your closet · +'+k$(cash),'gold'); }
  opFinish(r,(r.stats.place||9)===1?3:(r.stats.place||9)<=3?2:1,'Opening night is over. Someone else wears Vale’s colors.');
}
(()=>{ const it={id:'prize_opening_tux',cat:'prize',sub:'body',slot:'body',lvl:1,price:0,name:'Opening Night Tux',desc:'Earned on opening night.',colors:{c:'#1a1a22',C:'#0e0e12',b:'#e0c070'}}; ITEMS.push(it); ITEM[it.id]=it; })();

/* ---------- drawing + taps (called from js/story/gilded.js) ---------- */
function openingDraw(ctx,t,cx,cy,VW,VH){ const r=OPEN.run; if(!r) return; const now=performance.now(), dt=Math.min(.05,(now-(STG.last||now))/1000); STG.last=now;
  const held=document.querySelector('.lvlup,#fgModal.on');   // level-up card or the pause menu: freeze the scene
  if(!held){ if(r.update&&!GR.lock) r.update(dt); stUpdate(dt); }
  if(r.dark){ ctx.fillStyle='rgba(6,8,20,'+r.dark+')'; ctx.fillRect(0,0,VW,VH); const g=ctx.createRadialGradient(GR.me.x-cx,GR.me.y-cy-8,6,GR.me.x-cx,GR.me.y-cy-8,60); g.addColorStop(0,'rgba(255,220,150,.18)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH); }
  if(r.shed){ const x=r.shed[0]*16-cx, y=r.shed[1]*16-cy; ctx.fillStyle='#5a3a22'; ctx.fillRect(x+1,y+2,14,13); ctx.fillStyle='#3a2414'; ctx.fillRect(x,y,16,4); ctx.fillStyle='#2a1a10'; ctx.fillRect(x+5,y+7,6,8); ctx.fillStyle='#ffd84a'; ctx.fillRect(x+10,y+11,1,1); }
  if(r.caseAt){ const x=Math.round(r.caseAt.x-cx), y=Math.round(r.caseAt.y-cy); ctx.fillStyle='#6b3f26'; ctx.fillRect(x-5,y-6,10,6); ctx.fillStyle='#e9b864'; ctx.fillRect(x-2,y-8,4,2); }
  if(r.pebble){ r.pebble.t+=dt; const k=Math.min(1,r.pebble.t/.4), x=r.pebble.sx+(r.pebble.x-r.pebble.sx)*k-cx, y=r.pebble.sy+(r.pebble.y-r.pebble.sy)*k-cy-Math.sin(k*Math.PI)*14; ctx.fillStyle='#cfcfd8'; ctx.fillRect(Math.round(x),Math.round(y),2,2); if(r.pebble.t>1) r.pebble=null; }
  stDraw(ctx,t,cx,cy,VW,VH); }
function openingWalk(tx,ty){ const r=OPEN.run; if(!r) return;
  if(GR.lock){ stSkip(); return; }
  if(r.armed){ r.armed=false; r.pebbles--; opBtnLabel(1,'Pebble ×'+r.pebbles); const px=tx*16+8, py=ty*16+12; r.pebble={sx:GR.me.x,sy:GR.me.y-10,x:px,y:py,t:0}; tone(900,.03,'square',.02);
    for(const g of [STG.actors.get('g1'),STG.actors.get('g2')]) if(g&&Math.hypot(g.x-px,g.y-py)<110){ g.inv=[tx,ty]; g.wait=0; stEmote(g,'?'); stGo(g,tx,ty,34); } return; }
  wdWalkTo(tx,ty); }

/* ---------- first encounter: stepping out back starts the chapter for everyone who hasn't played it ---------- */
const _openGroundsOp=openGrounds; openGrounds=function(){ const r=_openGroundsOp.apply(this,arguments);
  try{ const op=opState(); if(!opDone(0)&&!op.intro&&!OPEN.run) setTimeout(()=>{ if(GR.open&&!OPEN.run&&!opDone(0)) openingStart(0); },700);
    else if(op.away&&op.away.done&&!OPEN.run) setTimeout(()=>{ if(GR.open&&!OPEN.run) openingStart(1); },400); }catch(e){}
  return r; };
if(typeof lodgeHub==='function'){ const _lodgeHubOp=lodgeHub; let told=false; lodgeHub=function(){ const r=_lodgeHubOp.apply(this,arguments); try{ if(!told&&!opDone(0)){ told=true; setTimeout(()=>toast('🚪 Someone is pounding on the back door — head Out the Back','gold'),1800); } }catch(e){} return r; }; }
if(S.openingAway) { S.openingAway=null; }
