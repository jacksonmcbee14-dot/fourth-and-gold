// 🤝 Co-op operations (spec 34, 113, 114, 117, 123, 126) on supabase/update-29-crew-sessions.sql.
// Asymmetric roles: the INSIDE player runs the operation in the Grounds (their client simulates guards and publishes them);
// OVERWATCH players run a camera console of the same site: they see every guard's sight line live and can jam a guard's
// radio, lure guards with a noise, hold the power bypass, reset the safe's tamper alarm and ping spots. Co-op safes carry a
// power lock that opens only while the inside player is at the door AND overwatch holds the bypass (synchronized puzzle);
// solo players never meet it, and if overwatch drops, an NPC operator takes over (NPC substitution).
// Sessions survive reloads (rejoin by code), the host moves to whoever can keep it alive, and rewards are claimed once
// per member as a contribution-aware share of the take. Communication is quick actions only — no typing beyond the code.
const CW={s:null,after:0,q:[],busy:false,iv:null,ui:null,cool:{},sel:-1,arm:null,lastOver:0,bypass:false,view:null};
const cwOn=()=>typeof cloudOn==='function'&&cloudOn()&&PROF.me&&PROF.me.token;
const cwMe=()=>CW.s&&CW.s.members&&CW.s.members.find(m=>m.id===CW.s.me);
const cwRole=()=>{ const m=cwMe(); return m?m.role:null; };
function cwEmit(k,o){ CW.q.push(Object.assign({k},o||{})); }
async function cwCall(fn,args){ try{ const r=await rpc(fn,Object.assign({p_token:PROF.me.token},args)); if(r&&r.error){ if(r.error!=='already_claimed') toast('Crew: '+({no_session:'no open crew with that code',full:'that crew is full',signed_out:'sign in first',not_member:'you are not in that crew'}[r.error]||r.error),'gold'); return null; } return r; }catch(e){ return null; } }
function cwKeep(){ const O=opsS(); O.crewSess=CW.s&&CW.s.status!=='done'?{id:CW.s.id,code:CW.s.code}:null; save(); }

/* ---------- lobby ---------- */
async function cwCreate(){ if(!cwOn()) return toast('Sign in to play operations with friends','gold'); const P=OPS_PLAN; if(!P) return;
  const r=await cwCall('fg_crew_create',{p_job:P.job,p_app:P.app}); if(!r) return; CW.s=r; CW.after=0; cwKeep(); cwLoop(); P.crew=P.crew.slice(0,1); phoneOpen('crew'); }
async function cwJoin(code,role){ if(!cwOn()) return toast('Sign in to play operations with friends','gold'); const r=await cwCall('fg_crew_join',{p_code:String(code||'').toUpperCase().trim(),p_role:role||'overwatch'}); if(!r) return;
  CW.s=r; CW.after=0; cwKeep(); cwLoop(); closeModal(); if(cwRole()==='overwatch') cwConsole(); else if(r.status==='live'&&r.shared&&r.shared.job) cwResumeInside(); else phoneOpen('crew'); }
function cwLeave(){ if(CW.s) cwCall('fg_crew_leave',{p_id:CW.s.id}); CW.s=null; clearInterval(CW.iv); CW.iv=null; cwConsoleClose(); const O=opsS(); O.crewSess=null; save(); }
function cwPhoneHTML(){ if(!cwOn()) return '<p class="muted" style="text-align:center">Sign in to your profile to run operations with friends.</p>';
  const s=CW.s, O=opsS();
  if(!s) return '<p class="small muted">Run an operation together: one player goes in, the others work the cameras.</p>'
    +'<div class="cw-join"><input class="cw-code" maxlength="6" placeholder="CODE" autocapitalize="characters" value="'+esc(O.crewSess?O.crewSess.code:'')+'"><button class="btn gold" data-a="cwJoinGo">'+(O.crewSess?'Rejoin':'Join')+'</button></div>'
    +'<p class="small muted">To host, open the operations table and tap “Bring a crew”.</p>';
  const J=OPS_JOBS[s.job]||{name:s.job};
  return '<div class="cas-rep"><b>Crew '+esc(s.code)+'</b><span>'+esc(J.name)+' · '+esc(s.status)+'</span><small>Share the code. Roles: inside (goes in) · overwatch (cameras)</small></div>'
    +'<div class="rg-list">'+s.members.map(m=>'<div class="rg-card" style="--t:'+(m.role==='inside'?'#ffd84a':'#6af0ff')+'"><div><b>'+esc(m.name)+'</b> <small>'+esc(m.role)+'</small><em>'+(m.live?'● here':'○ away')+'</em></div><p>Contribution '+m.contrib+'</p></div>').join('')+'</div>'
    +'<div class="fgm-row" style="flex-direction:column;gap:8px">'+(cwRole()==='inside'&&s.status==='lobby'?'<button class="btn gold wide" data-a="cwStart">Start the operation</button>':'')+(cwRole()==='overwatch'?'<button class="btn gold wide" data-a="cwConsoleGo">Open the camera console</button>':'')+'<button class="btn wide" data-a="cwLeaveGo">Leave the crew</button></div>'; }
phoneTab('crew','Crew',cwPhoneHTML);
Object.assign(ACT,{ cwJoinGo:()=>{ const v=(document.querySelector('.cw-code')||{}).value; cwJoin(v,'overwatch'); }, cwLeaveGo:()=>{ cwLeave(); phoneOpen('crew'); },
  cwConsoleGo:()=>{ closeModal(); cwConsole(); }, cwStart:()=>{ closeModal(); cwStartInside(); }, cwCreateGo:()=>{ closeModal(); cwCreate(); } });
// the operations table gets a "Bring a crew" button (hooked from js/ops/operations.js)
function cwBoardExtra(){ if(!cwOn()) return ''; return CW.s?'<p class="small" style="color:var(--gold2)">Crew '+esc(CW.s.code)+' · '+CW.s.members.length+' aboard — Go starts it for everyone.</p>':'<button class="btn wide" data-a="cwCreateGo">Bring a crew (co-op)</button>'; }

/* ---------- sync loop (≈0.7 s) ---------- */
function cwLoop(){ clearInterval(CW.iv); CW.iv=setInterval(cwTick,700); cwTick(); }
async function cwTick(){ if(!CW.s||CW.busy||!cwOn()) return; CW.busy=true; const r=OPS.run, inside=cwRole()==='inside'&&r&&r.crewS;
  const slot=inside?{x:Math.round(GR.me.x),y:Math.round(GR.me.y),stage:r.stage,phase:r.phase}:{bypass:CW.bypass?1:0};
  const shared=inside?cwShared(r):null; const ev=CW.q.splice(0,10);
  try{ const s=await rpc('fg_crew_sync',{p_token:PROF.me.token,p_id:CW.s.id,p_after:CW.after,p_slot:slot,p_events:ev,p_shared:shared});
    if(!s||s.error){ if(s&&s.error==='not_member') cwLeave(); return; }
    const evs=s.events||[]; CW.after=Math.max(CW.after,...evs.map(e=>e.seq),CW.after); CW.s=Object.assign(CW.s,s); for(const e of evs) cwOnEvent(e);
    if(cwRole()==='overwatch') CW.view=s.shared; if(inside) cwInsideWatch(r,s);
    if(s.status==='done'&&!CW.claimed) cwClaim(); }
  catch(e){} finally{ CW.busy=false; } }
function cwShared(r){ return {job:r.id,app:r.P.app,D:r.D,obj:r.obj,exit:r.exit,stage:r.stage,phase:r.phase,alarm:r.alarm?1:0,tamper:Math.round(r.alarmMeter||0),power:r.powerLock==null?null:Math.round(r.powerLock*100),
  me:[Math.round(GR.me.x),Math.round(GR.me.y)],g:(r.guards||[]).map(g=>[Math.round(g.x),Math.round(g.y),Math.round(Math.atan2(...(()=>{ const f=g.look||g.dir||[g.face,0]; return [f[1],f[0]]; })())*100)/100,g.dog?1:0,(g.jam||0)>0?1:0,Math.round(g.susp||0)])}; }

/* ---------- inside: applying overwatch actions to the real guard simulation ---------- */
function cwOnEvent(e){ const r=OPS.run, mine=e.by===CW.s.me;
  if(cwRole()==='inside'&&r&&r.crewS&&!mine){
    if(e.k==='jam'){ const g=r.guards[e.v|0]; if(g){ g.jam=6; g.susp=0; stEmote(g,'~',1200); opsSay('Overwatch jammed a guard’s radio.'); } }
    if(e.k==='lure'&&e.x!=null){ const tx=Math.floor(e.x/16), ty=Math.floor((e.y-1)/16); for(const g of r.guards) if(!g.dog&&Math.hypot(g.x-e.x,g.y-e.y)<130&&!r.alarm){ g.inv=[tx,ty]; g.wait=0; stEmote(g,'?'); stGo(g,tx,ty,34); } }
    if(e.k==='reset'){ r.alarmMeter=Math.max(0,(r.alarmMeter||0)-40); opsSay('Overwatch reset the safe’s tamper alarm.'); opsStageHud(r); }
    if(e.k==='ping'&&e.x!=null){ r.ping={x:e.x,y:e.y,t:4}; toast('📍 Overwatch: look here','gold'); }
    if(e.k==='say') toast('📣 '+({help:'Overwatch: “I’ve got you.”',wait:'Overwatch: “Hold — guard coming.”',go:'Overwatch: “Go now!”'}[e.v]||e.v),'gold'); }
  if(cwRole()==='overwatch'&&!mine){ if(e.k==='say') cwToast({distract:'Inside: “I need a distraction!”',bypass:'Inside: “Hold the bypass!”',go:'Inside: “Going in.”'}[e.v]||String(e.v)); if(e.k==='alarm') cwToast('🚨 Alarm on site!'); if(e.k==='objective') cwToast('✔ Objective done'); if(e.k==='bust') cwToast('Inside got caught.'); } }
// overwatch presence: if nobody is watching for 15 s, an NPC operator covers the power lock
function cwInsideWatch(r,s){ const ow=s.members.filter(m=>m.role==='overwatch'), live=ow.some(m=>m.live); r.bypass=ow.some(m=>m.live&&m.slot&&m.slot.bypass);
  if(!live&&ow.length&&!r.npcOver){ r.npcOver=true; opsSay('Overwatch dropped — '+(opsCrewS('hobb').hired?'Hobb':'an NPC operator')+' takes the cameras.'); } if(live) r.npcOver=false; }
function cwOpsMods(r){ if(!CW.s||cwRole()!=='inside'||CW.s.status==='done') return; r.crewS=CW.s.id; r.extraGuards=1; r.take*=1.3; r.powerLock=0; }
// called every frame from the operation: the synchronized power lock on co-op safes
function cwTickRun(r,dt){ if(!r.crewS) return; const st=r.J.stages[r.stage]; if(r.ping){ r.ping.t-=dt; STG.marks.push({x:r.ping.x,y:r.ping.y,col:'#6af0ff'}); if(r.ping.t<=0) r.ping=null; }
  for(const g of r.guards) if(g.jam>0) g.jam-=dt;
  if(st&&st.k==='vault'&&r.powerLock<1&&opsNear(r.obj,1)&&(r.bypass||r.npcOver)){ r.powerLock=Math.min(1,r.powerLock+dt/(r.npcOver?5:2.5)); if(r.powerLock>=1){ opsSay('Power lock open — crack it!'); opsStageHud(r); } } }
function cwStartInside(){ if(!CW.s) return; if(!OPS_PLAN){ OPS_PLAN={job:CW.s.job,app:CW.s.app,crew:[],kit:[]}; } OPS_PLAN.job=CW.s.job; cwEmit('start'); opsStart(OPS_PLAN); }
function cwResumeInside(){ const sh=CW.s.shared; OPS_PLAN={job:sh.job,app:sh.app||'quiet',crew:[],kit:[]}; opsStart(OPS_PLAN); const r=OPS.run; if(!r) return; r.update=null; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; opsEnter(r); r.stage=Math.min(sh.stage||0,r.J.stages.length-1); opsStageHud(r); toast('↩️ Back in — resumed from the crew checkpoint','gold'); }
function cwFinish(r,ok,take,stars){ cwEmit(ok?'escape':'bust'); cwEmit('finish',{ok,take:Math.round(take||0),stars:stars||0}); cwTick(); }
async function cwClaim(){ CW.claimed=true; const s=CW.s; const r=await cwCall('fg_crew_claim',{p_id:s.id}); if(!r) return; const res=r.result||{};
  let pay=0; if(res.ok&&res.take){ pay=Math.round(res.take*r.share); setBank(pay); const O=opsS(); O.xp+=Math.round((OPS_JOBS[s.job]?OPS_JOBS[s.job].tier:1)*40*(.5+r.share)); O.coop=(O.coop||0)+1; save(); }
  cwConsoleClose(); modal('<div class="cel"><div class="cel-t">Crew '+esc(s.code)+' · '+(res.ok?'Clean getaway':'Busted')+'</div>'+(res.ok?'<div class="cel-big">+'+esc(fmt$(pay))+'</div>':'')+'<p style="text-align:center">Your share '+Math.round(r.share*100)+'% · contribution '+r.contrib+' of '+r.total+(res.stars?' · '+'★'.repeat(res.stars):'')+'</p><div class="fgm-row"><button class="btn gold" data-a="closeModal">Nice work</button></div></div>');
  setTimeout(()=>{ CW.s=null; CW.claimed=false; clearInterval(CW.iv); CW.iv=null; const O=opsS(); O.crewSess=null; save(); },500); }

/* ---------- overwatch console: a live camera view of the site (reuses world chunks + sprites) ---------- */
function cwToast(t){ const el=CW.ui&&CW.ui.el.querySelector('.cw-msg'); if(el){ el.textContent=t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); } }
function cwConsoleClose(){ if(CW.ui){ cancelAnimationFrame(CW.ui.raf); CW.ui.el.remove(); CW.ui=null; } }
function cwConsole(){ cwConsoleClose(); const el=document.createElement('div'); el.className='cw-ov';
  el.innerHTML='<header><button data-cw="x" aria-label="Close console">‹</button><b>Overwatch · Crew '+esc(CW.s.code)+'</b><span class="cw-st"></span></header><canvas width="192" height="200"></canvas><p class="cw-msg"></p>'
    +'<div class="cw-act"><button data-cw="jam">Jam radio</button><button data-cw="lure">Lure</button><button data-cw="bypass" class="gold">Hold bypass</button><button data-cw="reset">Reset tamper</button><button data-cw="ping">Ping</button></div>'
    +'<div class="cw-say"><button data-cw="say" data-v="go">“Go now”</button><button data-cw="say" data-v="wait">“Hold”</button><button data-cw="say" data-v="help">“I’ve got you”</button></div>';
  document.body.appendChild(el); const cv=el.querySelector('canvas'), x=cv.getContext('2d'); x.imageSmoothingEnabled=false; const sm=new Map(); CW.ui={el,raf:0,positions:sm};
  const cool=(k,s)=>{ const left=(CW.cool[k]||0)-Date.now(); if(left>0){ cwToast('Ready in '+Math.ceil(left/1000)+'s'); return false; } CW.cool[k]=Date.now()+s*1000; return true; };
  const worldAt=e=>{ const r=cv.getBoundingClientRect(), V=CW.view; if(!V||!V.D) return null; // The feed is object-fit:contain. Ignore the unused side or top bars.
    const scale=Math.min(cv.clientWidth/cv.width,cv.clientHeight/cv.height);
    if(!scale)return null;
    const px=(e.clientX-r.left-r.width/2)/scale+cv.width/2;
    const py=(e.clientY-r.top-r.height/2)/scale+cv.height/2;
    if(px<0||py<0||px>=cv.width||py>=cv.height)return null;
    return [V.D[0]*16+8-96+px, V.D[1]*16+40-100+py]; };
  cv.addEventListener('pointerdown',e=>{ const w=worldAt(e); if(!w) return; const V=CW.view;
    if(CW.arm){ const k=CW.arm; CW.arm=null; cwEmit(k,{x:Math.round(w[0]),y:Math.round(w[1])}); cwToast(k==='lure'?'Noise placed.':'Pinged.'); tone(900,.03,'square',.02); return; }
    let best=-1, bd=14; (V.g||[]).forEach((g,i)=>{ const sprite=sm.get('g'+i);
      const d=Math.hypot((sprite?.x??g[0])-w[0],(sprite?.y??g[1])-6-w[1]); if(d<bd){ bd=d; best=i; } }); CW.sel=best; if(best>=0) cwToast('Guard '+(best+1)+' selected'); });
  el.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-cw]'); if(!b) return; const a=b.dataset.cw, V=CW.view||{};
    if(a==='x'){ cwConsoleClose(); return; }
    if(a==='bypass'){ CW.bypass=true; b.classList.add('on'); const st=CW.view&&CW.view.power; if(st!=null&&st<100&&(CW.cool.bypassEv||0)<Date.now()){ CW.cool.bypassEv=Date.now()+8000; cwEmit('bypass'); } return; }
    if(a==='jam'){ if(CW.sel<0) return cwToast('Tap a guard first'); if(cool('jam',14)){ cwEmit('jam',{v:CW.sel}); cwToast('Radio jammed for 6 seconds'); } return; }
    if(a==='lure'){ if(cool('lure',10)){ CW.arm='lure'; cwToast('Tap where to make the noise'); } return; }
    if(a==='ping'){ CW.arm='ping'; cwToast('Tap a spot to ping'); return; }
    if(a==='reset'){ if(CW.resetUsed) return cwToast('Already used'); if(!(V.tamper>0)) return cwToast('Nothing to reset'); CW.resetUsed=true; cwEmit('reset'); cwToast('Tamper alarm reset'); return; }
    if(a==='say'){ cwEmit('say',{v:b.dataset.v}); return; } });
  const up=()=>{ CW.bypass=false; el.querySelector('[data-cw=bypass]')?.classList.remove('on'); }; el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up); el.addEventListener('pointerleave',up);
  const draw=()=>{ if(!el.isConnected) return; CW.ui.raf=requestAnimationFrame(draw); const V=CW.view, t=performance.now()/1000, st=el.querySelector('.cw-st');
    if(!V||!V.D){ x.fillStyle='#050805'; x.fillRect(0,0,192,200); ptext(x,'WAITING FOR INSIDE…',40,96,'#9af0a0'); if(st) st.textContent=CW.s?CW.s.status:''; return; }
    const T=WD.T, CH=WD.CH, vx=V.D[0]*16+8-96, vy=V.D[1]*16+40-100;
    x.fillStyle='#000'; x.fillRect(0,0,192,200); for(let gy=Math.floor(vy/(T*CH));gy<=Math.floor((vy+200)/(T*CH));gy++) for(let gx=Math.floor(vx/(T*CH));gx<=Math.floor((vx+192)/(T*CH));gx++) if(gx>=0&&gy>=0) x.drawImage(wdChunk(gx,gy),gx*T*CH-vx,gy*T*CH-vy);
    // markers: objective (gold), exit (green)
    for(const [p,col] of [[V.obj,'#ffd84a'],[V.exit,'#7af07a']]) if(p){ x.strokeStyle=col; x.globalAlpha=.6+.4*Math.sin(t*6); x.strokeRect(p[0]*16+1-vx,p[1]*16+3-vy,14,12); x.globalAlpha=1; }
    (V.g||[]).forEach((g,i)=>{ const k='g'+i, o=sm.get(k)||{x:g[0],y:g[1]}; o.x+=(g[0]-o.x)*.15; o.y+=(g[1]-o.y)*.15; sm.set(k,o); const X=o.x-vx, Y=o.y-vy;
      if(!g[4]){ x.fillStyle=g[5]>45?'rgba(255,80,60,.3)':'rgba(255,220,120,.22)'; x.beginPath(); x.moveTo(X,Y-6); x.arc(X,Y-6,g[3]?34:56,g[2]-(g[3]?1.3:.55),g[2]+(g[3]?1.3:.55)); x.closePath(); x.fill(); }
      if(g[3]&&typeof drawPet==='function') drawPet(x,{species:'dog',breed:'husky',tier:0},X,Y,1,t,0,1); else drawPerson(x,'player','idle0',OPS_GUARD,X,Y,Math.cos(g[2])<0?-1:1);
      if(i===CW.sel){ x.strokeStyle='#6af0ff'; x.strokeRect(X-8,Y-PERSON_H-4,16,PERSON_H+6); } if(g[4]) ptext(x,'~',X-2,Y-PERSON_H-8,'#6af0ff'); });
    const ins=CW.s.members.find(m=>m.role==='inside'); const mp=V.me; if(mp){ const o=sm.get('me')||{x:mp[0],y:mp[1]}; o.x+=(mp[0]-o.x)*.2; o.y+=(mp[1]-o.y)*.2; sm.set('me',o); drawPerson(x,'player','idle0',null,o.x-vx,o.y-vy,1); ptext(x,(ins?ins.name:'INSIDE').toUpperCase().slice(0,10),o.x-vx-14,o.y-vy-PERSON_H-8,'#ffe9b0'); }
    x.fillStyle='rgba(20,40,30,.22)'; x.fillRect(0,0,192,200); for(let y=0;y<200;y+=3){ x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(0,y,192,1); } if(V.alarm&&Math.sin(t*8)>0){ x.fillStyle='rgba(224,32,58,.18)'; x.fillRect(0,0,192,200); }
    if(st) st.textContent=(V.alarm?'ALARM · ':'')+(V.phase==='escape'?'Escaping':'Stage '+((V.stage|0)+1))+(V.power!=null&&V.power<100&&V.phase!=='escape'?' · power lock '+V.power+'%':'')+(V.tamper?' · tamper '+V.tamper:''); };
  draw(); }
