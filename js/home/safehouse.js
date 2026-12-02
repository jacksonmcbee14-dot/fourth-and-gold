// 🏚️ Safe house & security (spec 18–26). Your existing home becomes headquarters: a walkable HQ floor (entered at the
// lodge door) where facilities you build actually do things. Existing homes, rooms, decor, vault, cameras, the guard-dog
// and bouncer decor, butlers and your companion pet are untouched — this layers on top of them.
//   Facilities (money AND an accomplishment each): Surveillance room · Kennel · Staff quarters · Operations room ·
//   Wardrobe · Garage.
//   Dogs: several, individually named, with personality, specialisation (guard / tracker / retriever), level, loyalty
//   and a role (patrol HQ / join operations / join hunts). Trained by a real drill and by use. Never lost or killed.
//   Staff: guards, a security chief, a surveillance operator, a technician, a concierge, a driver — wages, loyalty,
//   personalities, physical posts at HQ and by your door.
//   Incidents: visitors, malfunctions, deliveries and intruders arrive at your door in the Grounds; you, your dogs and
//   your staff physically deal with them. Nothing you own can be lost; breaches only cost security standing.
//   Cameras: a camera wall (and remote access from the phone) shows live views of the world around your home,
//   flags motion and logs incidents. Only the active feed renders, at a low frame rate.
// State: S.sh (additive). Hooks into operations (dogs, intel, wardrobe, garage, extra kit slot) and hunting (retrievers).
const SH_FAC={
  surv:{name:'Surveillance room',cost:.01,why:'Own at least one security camera',ok:()=>camsOwned()>0,does:'Camera wall with live feeds, motion alerts, incident log; earlier warning of trouble.'},
  kennel:{name:'Kennel',cost:.008,why:'Own a dog, the guard-dog decor, or reach Associate in operations',ok:()=>(S.pet&&S.pet.species==='dog')||owns('decor_guard_dog')||opsRank()>=1,does:'House and train guard dogs; assign them to patrol, operations or hunts.'},
  staffq:{name:'Staff quarters',cost:.012,why:'Live in a Chalet or bigger',ok:()=>homeTier()>=2,does:'Hire security staff with posts and wages.'},
  opsroom:{name:'Operations room',cost:.015,why:'Operations rank Associate',ok:()=>opsRank()>=1,does:'Plan here: intel on the night’s complication and a fourth kit slot.'},
  wardrobe:{name:'Wardrobe',cost:.01,why:'Operations rank Operator',ok:()=>opsRank()>=2,does:'Disguises tailored to a target — stronger, and harder to recognise.'},
  garage:{name:'Garage',cost:.02,why:'Casino reputation Known (35)',ok:()=>btCasino().rep>=35,does:'A getaway car: escape point closer and a longer escape clock.'}};
const SH_STAFF={guard:{name:'Guard',w:.0006,does:'Stands at your door; intercepts intruders.'},chief:{name:'Security chief',w:.001,does:'Everyone on staff works better.'},
  operator:{name:'Surveillance operator',w:.0007,does:'Watches the feeds while you’re out; identifies visitors in advance.'},technician:{name:'Technician',w:.0007,does:'Fixes malfunctions; remote safe support on operations.'},
  concierge:{name:'Concierge',w:.0006,does:'Signs for deliveries and handles harmless visitors.'},driver:{name:'Driver',w:.0007,does:'With a garage, drives the getaway on operations.'}};
const SH_PERS=['bold','calm','curious','diligent','nervous','loyal'];
const SH_NAMES={dog:['Duke','Biscuit','Nova','Rook','Pepper','Atlas','Juno','Moose','Echo','Tank'],staff:['Barlow','Imogen','Teague','Priya','Whitlock','Odette','Rafe','Collins','Mabel','Sefton']};
const SH_DISG={valet:{name:'Valet',fac:'house'},groom:{name:'Stable hand',fac:'estates'},courier:{name:'Courier',fac:null}};
let SHI={inc:null,actors:[],last:0,feed:null};

/* ---------- state ---------- */
function shS(){ const H=S.sh=S.sh||{}; H.fac=H.fac||{}; H.dogs=H.dogs||[]; H.staff=H.staff||[]; H.log=H.log||[]; H.rating=H.rating==null?50:H.rating; return H; }
const shHas=k=>!!shS().fac[k];
function shLog(kind,text,res){ const H=shS(); H.log.unshift({at:Date.now(),kind,text,res}); H.log=H.log.slice(0,30); save(); }
const shCost=k=>nice(Math.max(250000,cashNow()*SH_FAC[k].cost));
const shStaffOn=role=>shS().staff.filter(s=>s.role===role&&s.loyal>=15);
const shChief=()=>shStaffOn('chief').length?1.25:1;
const shDogCap=()=>2+(shS().fac.kennel>=2?2:0);
const shStaffCap=()=>2+(shS().fac.staffq>=2?2:0);
function shPick(a,seed){ return a[Math.floor((seed==null?Math.random():seed)*a.length)%a.length]; }
// wages: paid once a day on the first visit (up to three missed days); unpaid staff lose loyalty, and leave below 10
function shPayday(){ const H=shS(), day=dayKey(); if(H.payDay===day||!H.staff.length){ H.payDay=day; return; } const days=Math.min(3,H.payDay?Math.max(1,Math.round((Date.now()-(H.payAt||Date.now()))/864e5)):1);
  const bill=H.staff.reduce((t,s)=>t+nice(Math.max(15000,cashNow()*SH_STAFF[s.role].w)),0)*days;
  if(S.bank>=bill){ setBank(-bill); H.staff.forEach(s=>s.loyal=Math.min(100,s.loyal+2)); toast('💼 Paid your staff '+k$(bill),'gold'); }
  else { H.staff.forEach(s=>s.loyal-=15); const gone=H.staff.filter(s=>s.loyal<10); H.staff=H.staff.filter(s=>s.loyal>=10); gone.forEach(s=>shLog('staff',s.name+' quit — unpaid wages','bad')); toast('⚠️ Couldn’t cover staff wages — morale is dropping','gold'); }
  H.payDay=day; H.payAt=Date.now(); save(); }

/* ---------- dogs ---------- */
function shDogAdd(o){ const H=shS(); const d=Object.assign({id:'d'+Date.now().toString(36)+Math.floor(Math.random()*99),name:shPick(SH_NAMES.dog),breed:shPick(['golden','husky','dalmatian','pug']),lvl:1,xp:0,loyal:50,pers:shPick(['bold','calm','curious']),spec:'guard',role:'patrol'},o||{}); H.dogs.push(d); save(); return d; }
function shDogXP(d,n){ d.xp+=n*(d.pers==='curious'?1.15:1); while(d.lvl<10&&d.xp>=d.lvl*50){ d.xp-=d.lvl*50; d.lvl++; toast('🐕 '+d.name+' reached level '+d.lvl,'gold'); } d.loyal=Math.min(100,d.loyal+1); save(); }
const shDogPet=d=>({species:'dog',breed:d.breed,tier:0});
function shDogFor(role){ return shS().dogs.filter(d=>d.role===role&&d.loyal>=15).sort((a,b)=>b.lvl-a.lvl)[0]; }
// the drill: call the command the dog's ears show; personalities change the pace
function shDrill(id){ const d=shS().dogs.find(x=>x.id===id); if(!d) return; if(d.drilled===dayKey()){ toast(d.name+' has trained enough today','gold'); return; }
  const cmds=['Sit','Stay','Come','Search'], seq=Array.from({length:6},()=>shPick(cmds)), pace={bold:900,calm:1300,curious:1100}[d.pers]; let i=0, ok=0, timer=null;
  const show=()=>{ const el=document.querySelector('.sh-drill'); if(!el) return; if(i>=seq.length){ clearTimeout(timer); d.drilled=dayKey(); const xp=10+ok*8; shDogXP(d,xp); d.loyal=Math.min(100,d.loyal+ok); save();
      el.innerHTML='<p style="text-align:center">'+esc(d.name)+' got '+ok+' of 6 · +'+xp+' xp</p><div class="fgm-row"><button class="btn gold" data-a="closeModal">Good dog</button></div>'; return; }
    el.querySelector('b').textContent=seq[i]+'!'; el.querySelector('i').style.animation='none'; void el.offsetWidth; el.querySelector('i').style.animation='sh-t '+pace+'ms linear forwards';
    clearTimeout(timer); timer=setTimeout(()=>{ i++; show(); },pace); };
  modal('<div class="fgm-k">🐕 Drill with '+esc(d.name)+'</div><div class="sh-drill"><p class="muted" style="text-align:center">Tap the command '+esc(d.name)+' is waiting for.</p><b class="sh-cmd"></b><i class="sh-timer"></i><div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+cmds.map(c=>'<button class="btn" data-a="shCmd" data-v="'+c+'">'+c+'</button>').join('')+'</div></div>','stay');
  ACT.shCmd=el=>{ if(i>=seq.length) return; if(el.dataset.v===seq[i]){ ok++; tone(880,.05,'square',.03); } else tone(200,.05,'square',.03); i++; show(); }; show(); }

/* ---------- staff ---------- */
function shHire(role){ const H=shS(); if(!H.fac.staffq||H.staff.length>=shStaffCap()) return; const fee=nice(Math.max(100000,cashNow()*SH_STAFF[role].w*20)); if(S.bank<fee) return; setBank(-fee);
  const s={id:'s'+Date.now().toString(36),role,name:shPick(SH_NAMES.staff.filter(n=>!H.staff.some(x=>x.name===n))),lvl:1,xp:0,loyal:60,pers:shPick(['diligent','nervous','loyal','sharp','calm'])}; H.staff.push(s); H.payAt=H.payAt||Date.now(); save(); toast('🤝 '+s.name+' joins as '+SH_STAFF[role].name,'gold'); return s; }
function shStaffXP(s,n){ s.xp+=n*(s.pers==='diligent'?1.25:1); while(s.lvl<5&&s.xp>=s.lvl*60){ s.xp-=s.lvl*60; s.lvl++; } s.loyal=Math.min(100,s.loyal+(s.pers==='loyal'?3:1)); }

/* ---------- headquarters floor (walkable; built from the same pixel primitives as the other interiors) ---------- */
const SH_BAYS=[{k:'surv',x:8,y:128,w:56,h:44,at:[36,190]},{k:'kennel',x:128,y:128,w:56,h:44,at:[156,190]},{k:'opsroom',x:68,y:196,w:56,h:40,at:[96,248]},
  {k:'staffq',x:8,y:210,w:50,h:40,at:[34,262]},{k:'wardrobe',x:134,y:210,w:50,h:40,at:[158,262]},{k:'garage',x:8,y:20,w:70,h:60,at:[44,128]}];
function shOpen(){ ixClose(); grPause(); shPayday(); const H=shS(); const el=document.createElement('div'); el.className='gs-safe sh-hq';
  el.innerHTML='<header><button class="lg-btn" data-sh="exit">← Outside</button><strong>Headquarters</strong><span>Security '+Math.round(H.rating)+'</span></header><div class="gs-safe-stage"></div><footer>Tap a station to use it, or an empty bay to build.</footer>';
  document.body.appendChild(el); const host=el.querySelector('.gs-safe-stage'), {c,ctx}=makeCanvas(host), me={x:96,y:286,tx:96,ty:286,face:1}; let arrive=null;
  const bg=document.createElement('canvas'); bg.width=PW; bg.height=PH; const x=bg.getContext('2d'), R=(a,b,w,h,col)=>rect(x,a,b,w,h,col);
  for(let y=0;y<120;y+=4) R(0,y,PW,4,y%8?'#2e3338':'#282d32'); R(0,112,PW,8,'#8a7048'); for(let y=120;y<PH;y+=6){ R(0,y,PW,6,y%12?'#5a4632':'#634d37'); for(let a=(y%12)*3;a<PW;a+=31) R(a,y,1,5,'#3a2c20'); }
  paintHQArchitecture(x);
  R(86,0,20,100,'#3a3f46'); R(88,4,16,92,'#4a5058'); ptext(x,'HQ',91,46,'#c8a45c');
  // your organization's banner and trophy cups on the wall (shared legacy, spec 115/122)
  if(S.org&&typeof orgEmblem==='function'){ R(110,6,30,40,S.org.emblem&&S.org.emblem.c1||'#7d1f2a'); R(110,6,30,2,'#c8a45c'); for(let k=0;k<5;k++) R(111+k*6,46,4,3,S.org.emblem&&S.org.emblem.c1||'#7d1f2a'); orgEmblem(x,S.org.emblem,119,14,1); ptext(x,String(S.org.tag||''),113,32,'#ffe9b0');
    for(let k=0;k<Math.min(6,S.org.trophies||0);k++){ R(146+k*7,40,5,4,'#ffd84a'); R(147+k*7,44,3,2,'#c8a45c'); R(146+k*7,46,5,1,'#8a6a2a'); } }
  for(const B of SH_BAYS){ const on=H.fac[B.k]; if(!on){ x.globalAlpha=.5; R(B.x,B.y,B.w,B.h,'#00000055'); for(let k=0;k<B.w;k+=6) R(B.x+k,B.y,3,1,'#c8a45c'); x.globalAlpha=1; continue; }
    if(B.k==='surv'){ R(B.x,B.y,B.w,30,'#1a1e24'); for(let k=0;k<6;k++) R(B.x+3+(k%3)*18,B.y+3+Math.floor(k/3)*13,15,11,'#2a5a7a'); R(B.x+10,B.y+34,36,8,'#5a4632'); }
    if(B.k==='kennel'){ R(B.x,B.y+10,B.w,B.h-10,'#7a5a3a'); for(let k=0;k<B.w;k+=7) R(B.x+k,B.y+10,2,B.h-10,'#4a3420'); R(B.x,B.y+B.h-4,B.w,4,'#c8b08a'); }
    if(B.k==='opsroom'){ R(B.x+4,B.y+10,B.w-8,24,'#3a2a1a'); R(B.x+6,B.y+12,B.w-12,20,'#4a6a4a'); for(let k=0;k<5;k++) R(B.x+10+k*8,B.y+16+(k%2)*6,3,3,'#e0203a'); }
    if(B.k==='staffq'){ R(B.x,B.y+8,22,14,'#6a2a3a'); R(B.x+26,B.y+8,22,14,'#6a2a3a'); R(B.x,B.y+8,22,3,'#e8e0d0'); R(B.x+26,B.y+8,22,3,'#e8e0d0'); }
    if(B.k==='wardrobe'){ R(B.x+4,B.y,B.w-8,B.h-4,'#5a3a22'); for(let k=0;k<5;k++) R(B.x+8+k*8,B.y+6,6,20,['#2a3a6a','#c8c0a8','#6a1a2a','#2a5a3a','#1a1a1a'][k]); }
    if(B.k==='garage'){ R(B.x,B.y,B.w,B.h,'#3a3a40'); for(let k=0;k<B.h;k+=5) R(B.x,B.y+k,B.w,1,'#2a2a30'); R(B.x+12,B.y+34,46,16,'#7d1f2a'); R(B.x+16,B.y+28,32,8,'#9a2a35'); R(B.x+14,B.y+48,8,6,'#111'); R(B.x+48,B.y+48,8,6,'#111'); } }
  R(77,295,38,25,'#1a1006'); R(77,295,38,2,'#c8a45c'); ptext(x,'EXIT',87,299,'#eed4a4');
  const posts={guard:[110,120],chief:[100,280],operator:[36,178],technician:[60,178],concierge:[120,280],driver:[60,120]};
  const loop=makeLoop((t,dt)=>{ ctx.drawImage(bg,0,0); const dx=me.tx-me.x, dy=me.ty-me.y, d=Math.hypot(dx,dy); if(d>.6){ const k=Math.min(d,70*dt); me.x+=dx/d*k; me.y+=dy/d*k; if(Math.abs(dx)>.1) me.face=dx<0?-1:1; } else if(arrive){ const f=arrive; arrive=null; f(); }
    if(H.fac.surv) for(let k=0;k<6;k++) if(Math.sin(t*3+k*2.1)>.6) rect(ctx,11+(k%3)*18,131+Math.floor(k/3)*13,15,11,'#4a8aaa');
    H.dogs.filter(g=>g.role==='patrol'||g.role==='ops'||g.role==='hunt').slice(0,4).forEach((g,i)=>{ const px=138+i*12+Math.sin(t*(g.pers==='bold'?2:1)+i)*3, py=168; drawPet(ctx,shDogPet(g),px,py,i%2?-1:1,t,Math.sin(t*4+i)>0?1:0,1); });
    H.staff.forEach((s,i)=>{ const p=posts[s.role]||[100,250]; drawPerson(ctx,'player',Math.sin(t+i)>.95?'idle1':'idle0',{h:'#2a1a10',s:['#f0c8a0','#a86a48','#e0b090'][i%3],c:s.role==='guard'||s.role==='chief'?'#1a1a1a':'#2a3a5a',C:'#141414',b:'#c8a45c'},p[0]+i*3,p[1],1); });
    drawPerson(ctx,'player',d>.6?'walk'+(t*9|0)%4:'idle0',typeof lodgeLook==='function'?lodgeLook():null,me.x,me.y,me.face); });
  SH_BAYS.forEach(B=>{ const b=document.createElement('button'); b.className='gs-safe-hot'; b.textContent=H.fac[B.k]?SH_FAC[B.k].name:'+ '+SH_FAC[B.k].name; b.dataset.sh=B.k; b.style.cssText='left:'+B.x/PW*100+'%;top:'+B.y/PH*100+'%;width:'+B.w/PW*100+'%;height:'+B.h/PH*100+'%'; host.appendChild(b); });
  c.addEventListener('click',ev=>{ const r=c.getBoundingClientRect(), px=(ev.clientX-r.left)/r.width*PW, py=(ev.clientY-r.top)/r.height*PH; if(py>294&&px>70&&px<122){ shClose(); return; } if(py>=124){ me.tx=Math.max(8,Math.min(184,px)); me.ty=Math.max(124,Math.min(290,py)); arrive=null; } });
  el.addEventListener('click',ev=>{ const b=ev.target.closest('[data-sh]'); if(!b) return; const k=b.dataset.sh; if(k==='exit') return shClose(); const B=SH_BAYS.find(z=>z.k===k); me.tx=B.at[0]; me.ty=B.at[1]; arrive=()=>shStation(k); });
  SHI.ui={el,loop}; loop.start(); }
function shClose(){ const u=SHI.ui; if(u){ u.loop.stop(); u.el.remove(); } SHI.ui=null; shFeedClose(); grResume(); }
function shReopen(){ if(SHI.ui){ const u=SHI.ui; u.loop.stop(); u.el.remove(); SHI.ui=null; } shOpen(); }
function shStation(k){ const H=shS(), F=SH_FAC[k];
  if(!H.fac[k]){ const ok=F.ok(), cost=shCost(k); modal('<div class="fgm-k">Build: '+esc(F.name)+'</div><p class="muted" style="text-align:center">'+esc(F.does)+'<br><b>Needs:</b> '+esc(F.why)+(ok?' ✓':'')+'</p><div class="fgm-row" style="flex-direction:column;gap:8px"><button class="btn gold wide" data-a="shBuild" data-v="'+k+'" '+(ok&&S.bank>=cost?'':'disabled')+'>Build · '+esc(k$(cost))+'</button><button class="btn wide" data-a="closeModal">Later</button></div>'); return; }
  if(k==='surv') return shSurvMenu(); if(k==='kennel') return shKennel(); if(k==='staffq') return shStaffMenu(); if(k==='opsroom'){ return opsBoard(); }
  if(k==='wardrobe'){ const cur=H.disg||'courier'; modal('<div class="fgm-k">Wardrobe</div><p class="muted" style="text-align:center">Pick tonight’s disguise. A disguise that fits the target’s crowd works better.</p><div class="fgm-row" style="flex-direction:column;gap:8px">'+Object.entries(SH_DISG).map(([id,D])=>'<button class="btn wide '+(cur===id?'gold':'')+'" data-a="shDisg" data-v="'+id+'">'+esc(D.name)+(D.fac?' · best at '+esc(D.fac==='house'?'casinos':'estates'):' · fits anywhere, never great')+'</button>').join('')+'</div>'); return; }
  if(k==='garage'){ const drv=shStaffOn('driver')[0]; modal('<div class="fgm-k">Garage</div><p class="muted" style="text-align:center">Your getaway car waits near every operation: the escape point is closer and the clock is longer.'+(drv?'<br>'+esc(drv.name)+' is driving — even better.':'<br>Hire a driver to make it better.')+'</p><div class="fgm-row"><button class="btn" data-a="closeModal">Close</button></div>'); } }
Object.assign(ACT,{ shBuild:el=>{ const k=el.dataset.v, cost=shCost(k); if(!SH_FAC[k].ok()||S.bank<cost) return; setBank(-cost); shS().fac[k]=1; if(k==='kennel'&&!shS().dogs.length) shDogAdd(owns('decor_guard_dog')?{name:'Rex',breed:'husky',pers:'bold'}:{}); shLog('build','Built the '+SH_FAC[k].name,'ok'); save(); closeModal(); toast('🔨 '+SH_FAC[k].name+' ready','gold'); shReopen(); },
  shDisg:el=>{ shS().disg=el.dataset.v; save(); closeModal(); toast('🎭 '+SH_DISG[el.dataset.v].name+' disguise laid out','gold'); } });

/* ---------- kennel & staff menus (compact; restyle freely — see AGENT_COORDINATION.md) ---------- */
function shKennel(){ const H=shS(), price=nice(Math.max(200000,cashNow()*.004));
  modal('<div class="fgm-k">Kennel</div><div class="rg-list">'+H.dogs.map(d=>'<div class="rg-card" style="--t:#c8a45c"><div><b>'+esc(d.name)+'</b> <small>'+esc(PET_BREEDS.dog[d.breed].name)+' · '+esc(d.pers)+'</small><em>Lv '+d.lvl+' · loyalty '+d.loyal+'</em></div>'
      +'<div class="rg-btns">'+['guard','tracker','retriever'].map(s=>'<button class="btn '+(d.spec===s?'gold':'')+'" data-a="shSpec" data-v="'+d.id+'" data-s="'+s+'">'+s+'</button>').join('')+'</div>'
      +'<div class="rg-btns">'+[['patrol','Patrol HQ'],['ops','Operations'],['hunt','Hunts']].map(([r,l])=>'<button class="btn '+(d.role===r?'gold':'')+'" data-a="shRole" data-v="'+d.id+'" data-s="'+r+'">'+l+'</button>').join('')+'<button class="btn" data-a="shDrillGo" data-v="'+d.id+'" '+(d.drilled===dayKey()?'disabled':'')+'>Drill</button></div></div>').join('')
    +(H.dogs.length<shDogCap()?'<button class="btn wide" data-a="shDogBuy" '+(S.bank<price?'disabled':'')+'>Take in another dog · '+esc(k$(price))+'</button>':'<p class="small muted">Kennel full'+(H.fac.kennel<2?' — upgrade for more runs':'')+'.</p>')
    +(H.fac.kennel<2?'<button class="btn wide" data-a="shUp" data-v="kennel" '+(S.bank<shCost('kennel')*2?'disabled':'')+'>Bigger kennel · '+esc(k$(shCost('kennel')*2))+'</button>':'')+'</div>'); }
function shStaffMenu(){ const H=shS();
  modal('<div class="fgm-k">Staff</div><div class="rg-list">'+H.staff.map(s=>'<div class="rg-card" style="--t:#8a929e"><div><b>'+esc(s.name)+'</b> <small>'+esc(SH_STAFF[s.role].name)+' · '+esc(s.pers)+'</small><em>Lv '+s.lvl+' · loyalty '+s.loyal+'</em></div><p>'+esc(SH_STAFF[s.role].does)+' · wage '+esc(k$(nice(Math.max(15000,cashNow()*SH_STAFF[s.role].w))))+'/day</p><div class="rg-btns"><button class="btn" data-a="shLet" data-v="'+s.id+'">Let go</button></div></div>').join('')
    +(H.staff.length<shStaffCap()?'<p class="small muted">Hire ('+H.staff.length+'/'+shStaffCap()+')</p><div class="rg-btns">'+Object.entries(SH_STAFF).map(([r,R])=>'<button class="btn" data-a="shHire" data-v="'+r+'">'+esc(R.name)+' · '+esc(k$(nice(Math.max(100000,cashNow()*R.w*20))))+'</button>').join('')+'</div>':'<p class="small muted">Quarters full'+(H.fac.staffq<2?' — expand for more beds':'')+'.</p>')
    +(H.fac.staffq<2?'<button class="btn wide" data-a="shUp" data-v="staffq" '+(S.bank<shCost('staffq')*2?'disabled':'')+'>Expand quarters · '+esc(k$(shCost('staffq')*2))+'</button>':'')+'</div>'); }
Object.assign(ACT,{ shSpec:el=>{ const d=shS().dogs.find(x=>x.id===el.dataset.v); d.spec=el.dataset.s; save(); shKennel(); }, shRole:el=>{ const d=shS().dogs.find(x=>x.id===el.dataset.v); d.role=el.dataset.s; save(); shKennel(); },
  shDrillGo:el=>{ closeModal(); setTimeout(()=>shDrill(el.dataset.v),60); }, shDogBuy:()=>{ const price=nice(Math.max(200000,cashNow()*.004)); if(S.bank<price||shS().dogs.length>=shDogCap()) return; setBank(-price); const d=shDogAdd(); toast('🐕 Meet '+d.name,'gold'); shKennel(); },
  shUp:el=>{ const k=el.dataset.v, c=shCost(k)*2; if(S.bank<c) return; setBank(-c); shS().fac[k]=2; save(); k==='kennel'?shKennel():shStaffMenu(); },
  shHire:el=>{ shHire(el.dataset.v); shStaffMenu(); }, shLet:el=>{ const H=shS(); const s=H.staff.find(x=>x.id===el.dataset.v); H.staff=H.staff.filter(x=>x!==s); shLog('staff',s.name+' left your service','ok'); save(); shStaffMenu(); } });

/* ---------- cameras: live feeds of the world around your home (only the open feed renders, ~8 fps) ---------- */
function shCams(){ const h=opDoor('home'), n=Math.min(4,Math.max(1,camsOwned())); return [['Front door',[h[0],h[1]+3]],['East lawn',[h[0]+9,h[1]+2]],['West lawn',[h[0]-9,h[1]+2]],['Back path',[h[0],h[1]-6]]].slice(0,n); }
function shSurvMenu(){ const H=shS(); modal('<div class="fgm-k">Surveillance</div><canvas class="sh-feed" width="192" height="112"></canvas><div class="fgm-row sh-camrow" style="flex-wrap:wrap;gap:6px">'+shCams().map((c,i)=>'<button class="btn sm '+(i===0?'gold':'')+'" data-a="shCam" data-v="'+i+'">'+esc(c[0])+'</button>').join('')+'</div>'
  +'<p class="small muted">Incident log</p><div class="sh-log">'+(H.log.slice(0,8).map(l=>'<p class="small"><b>'+new Date(l.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'</b> '+esc(l.text)+'</p>').join('')||'<p class="small muted">Quiet so far.</p>')+'</div>'); shFeed(0); }
ACT.shCam=el=>{ document.querySelectorAll('.sh-camrow .btn').forEach(b=>b.classList.toggle('gold',b===el)); shFeed(+el.dataset.v); };
function shFeedClose(){ if(SHI.feed){ clearInterval(SHI.feed.iv); SHI.feed=null; } }
function shFeed(i){ shFeedClose(); const cam=shCams()[i]; if(!cam) return; const down=SHI.inc&&SHI.inc.kind==='malfunction'&&SHI.inc.cam===i;
  const draw=()=>{ const cv=document.querySelector('.sh-feed'); if(!cv){ shFeedClose(); return; } const x=cv.getContext('2d'); x.imageSmoothingEnabled=false; const T=WD.T, CH=WD.CH, vx=cam[1][0]*T+8-96, vy=cam[1][1]*T+8-56, t=performance.now()/1000;
    if(down){ for(let k=0;k<400;k++){ x.fillStyle=Math.random()<.5?'#222':'#555'; x.fillRect(Math.random()*192|0,Math.random()*112|0,2,1); } ptext(x,'NO SIGNAL',70,52,'#e0203a'); return; }
    x.fillStyle='#000'; x.fillRect(0,0,192,112); for(let gy=Math.floor(vy/(T*CH));gy<=Math.floor((vy+112)/(T*CH));gy++) for(let gx=Math.floor(vx/(T*CH));gx<=Math.floor((vx+192)/(T*CH));gx++) if(gx>=0&&gy>=0) x.drawImage(wdChunk(gx,gy),gx*T*CH-vx,gy*T*CH-vy);
    let motion=false; const people=[...(typeof RG!=='undefined'?RG.actors.values():[]),...SHI.actors];
    for(const a of people){ const X=a.x-vx, Y=a.y-vy; if(X<-10||Y<-10||X>202||Y>122) continue; if(a.hostile) motion=true; drawPerson(x,'player','idle0',a.look,X,Y,a.face||1); }
    if(GR.me){ const X=GR.me.x-vx, Y=GR.me.y-vy; if(X>-10&&Y>-10&&X<202&&Y<122) drawPerson(x,'player','idle0',typeof lodgeLook==='function'?lodgeLook():null,X,Y,GR.me.face||1); }
    x.fillStyle='rgba(20,40,30,.25)'; x.fillRect(0,0,192,112); for(let y=0;y<112;y+=3){ x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(0,y,192,1); }
    ptext(x,('CAM '+(i+1)+' '+cam[0]).toUpperCase(),4,4,'#9af0a0'); if(Math.sin(t*4)>0) { x.fillStyle='#e0203a'; x.fillRect(184,4,4,4); } if(motion) ptext(x,'MOTION',140,100,'#ff6a5a'); };
  draw(); SHI.feed={iv:setInterval(draw,125)}; }

/* ---------- incidents at your door (optional, occasional, always recoverable) ---------- */
const SH_LOOK={visitor:{h:'#6a5a4a',s:'#e0b090',c:'#7a6a4a',C:'#4a3a2a',b:'#c8c0a8'},thief:{h:'#1a1a1a',s:'#c89070',c:'#2a2a2a',C:'#141414',b:'#3a3a3a'},courier:{h:'#3a2a1a',s:'#a86a48',c:'#c8902a',C:'#7a5418',b:'#ffffff'}};
function shDoor(){ const h=opDoor('home'); return [h[0],h[1]+1]; }
function shIncident(kind){ if(SHI.inc||grScene()) return; const H=shS(), door=shDoor(), seed=Math.random();
  kind=kind||shPick(['visitor','visitor','delivery','intruder','malfunction'].filter(k=>k!=='malfunction'||camsOwned()>0));
  const op=shStaffOn('operator')[0]&&H.fac.surv, inc=SHI.inc={kind,at:Date.now(),door};
  const spawn=(look,o)=>{ const p=wdNearPass(door[0]+(Math.random()<.5?-9:9),door[1]+4)||door; const a=Object.assign({x:p[0]*16+8,y:p[1]*16+15,look,speed:40,path:[],walk:0,face:1,emoteT:0},o||{}); SHI.actors.push(a); stGo(a,door[0]+(o&&o.off||0),door[1]); return a; };
  if(kind==='visitor'){ inc.truth=seed<.45?'tourist':seed<.75?'salesman':'casing'; inc.a=spawn(SH_LOOK.visitor,{visitor:1,friendly:inc.truth!=='casing'});
    shAlert(op?'Operator: visitor at the door — looks like a '+(inc.truth==='casing'?'thief casing the place':inc.truth==='salesman'?'salesman':'lost tourist')+'.':'Someone is walking up to your door.'); }
  if(kind==='delivery'){ inc.a=spawn(SH_LOOK.courier,{friendly:1}); shAlert('A courier is bringing a crate to your door.'); }
  if(kind==='malfunction'){ inc.cam=Math.floor(Math.random()*shCams().length); const tech=shStaffOn('technician')[0]; shAlert('Camera '+(inc.cam+1)+' ('+shCams()[inc.cam][0]+') just went dark.'+(tech?' '+tech.name+' is on it.':' Fix it at the marked post.'));
    if(tech){ setTimeout(()=>{ if(SHI.inc===inc){ shStaffXP(tech,15); shResolve('Camera '+(inc.cam+1)+' repaired by '+tech.name,'ok',4); } },8000); } else inc.fix=shCams()[inc.cam][1]; }
  if(kind==='intruder'){ const n=1+(Math.random()<.4?1:0); inc.n=n; for(let k=0;k<n;k++) spawn(SH_LOOK.thief,{hostile:1,speed:30+k*6,off:k}); shAlert((op?'Operator: ':'')+(n>1?'Two intruders':'An intruder')+' heading for your door'+(H.fac.surv?' — they’re on camera.':'!'));
    shDefenders(); }
  save(); }
function shAlert(t){ toast('🚨 '+t,'gold'); shLog('alert',t,''); }
// dogs on patrol and guards on duty physically run interference
function shDefenders(){ const door=shDoor(), H=shS(); const d=shDogFor('patrol'); if(d){ const a={x:door[0]*16+8+10,y:door[1]*16+15,look:null,dog:d,speed:70+d.lvl*4,path:[],walk:0,friendly:1,def:1,face:1}; SHI.actors.push(a); }
  shStaffOn('guard').slice(0,2).forEach((s,i)=>SHI.actors.push({x:door[0]*16+8-10-i*10,y:door[1]*16+15,look:{h:'#2a1a10',s:'#e0b090',c:'#1a1a1a',C:'#141414',b:'#c8a45c'},staff:s,speed:(52+s.lvl*4)*shChief(),path:[],walk:0,friendly:1,def:1,face:1})); }
function shResolve(text,res,dr){ const H=shS(); H.rating=Math.max(0,Math.min(100,H.rating+(dr||0))); shLog(SHI.inc?SHI.inc.kind:'incident',text,res); SHI.inc=null; SHI.actors=[]; save(); toast((res==='ok'?'✅ ':'⚠️ ')+text,'gold'); }
function shUpdate(dt){ const inc=SHI.inc, me=GR.me; for(const a of SHI.actors){ stStep(a,dt); if(a.emoteT>0) a.emoteT-=dt; }
  if(!inc) return; const door=shDoor(), dpx=door[0]*16+8, dpy=door[1]*16+15, atDoor=a=>Math.hypot(a.x-dpx,a.y-dpy)<14;
  if(inc.kind==='intruder'){ const foes=SHI.actors.filter(a=>a.hostile&&!a.out);
    for(const def of SHI.actors.filter(a=>a.def)){ const tgt=foes.sort((p,q)=>Math.hypot(p.x-def.x,p.y-def.y)-Math.hypot(q.x-def.x,q.y-def.y))[0]; def.ct=(def.ct||0)-dt; if(tgt&&def.ct<=0){ def.ct=.5; stGo(def,Math.floor(tgt.x/16),Math.floor((tgt.y-1)/16),def.speed); }
      for(const f of foes) if(Math.hypot(f.x-def.x,f.y-def.y)<11){ f.out=true; f.emote='!'; f.emoteT=1; stGo(f,door[0]+12,door[1]+6,80); if(def.dog) shDogXP(def.dog,12); if(def.staff) shStaffXP(def.staff,12); } }
    for(const f of foes){ if(Math.hypot(f.x-me.x,f.y-me.y)<12){ f.out=true; stGo(f,door[0]-12,door[1]+6,80); } else if(atDoor(f)){ f.out=true; f.breach=true; stGo(f,door[0]+12,door[1]-4,80); } }
    if(foes.every(f=>f.out)&&!inc.done){ inc.done=true; const breach=SHI.actors.some(a=>a.breach); setTimeout(()=>shResolve(breach?'Intruder reached the door and fled — nothing taken, but they got close':'Intruders driven off',breach?'bad':'ok',breach?-6:5),1500); } }
  if(inc.kind==='malfunction'&&inc.fix){ if(Math.hypot(me.x-(inc.fix[0]*16+8),me.y-(inc.fix[1]*16+15))<20){ inc.prog=(inc.prog||0)+dt/3; if(inc.prog>=1){ inc.fix=null; shResolve('You rewired camera '+(inc.cam+1),'ok',3); } } }
  if((inc.kind==='visitor'||inc.kind==='delivery')&&inc.a&&!inc.a.path.length&&atDoor(inc.a)&&!inc.arr){ inc.arr=true;
    const con=shStaffOn('concierge')[0]; if(inc.kind==='delivery'&&con){ setTimeout(()=>shDeliver(con),900); }
    else if(inc.kind==='visitor'&&inc.truth==='casing'&&(shDogFor('patrol')||shStaffOn('guard').length)){ const g=shStaffOn('guard')[0], d=shDogFor('patrol'); setTimeout(()=>{ if(SHI.inc!==inc) return; inc.a.emote='!'; inc.a.emoteT=1; stGo(inc.a,door[0]+14,door[1]+6,80); if(d) shDogXP(d,10); if(g) shStaffXP(g,10); shResolve('A thief casing the place was run off by '+(d?d.name:g.name),'ok',4); },1200); }
    else if(inc.kind==='visitor'&&inc.truth!=='casing'&&con){ setTimeout(()=>{ if(SHI.inc!==inc) return; shStaffXP(con,8); stGo(inc.a,door[0]-14,door[1]+6,50); shResolve(con.name+' handled a '+(inc.truth==='salesman'?'salesman':'lost tourist'),'ok',1); },1200); } }
  // unattended incidents wind down on their own after a while (nothing is lost)
  if(Date.now()-inc.at>150e3&&inc.kind!=='malfunction'){ shResolve(inc.kind==='intruder'?'Intruders gave up':'Nobody answered — they left','',inc.kind==='intruder'?-2:0); } }
function shDeliver(by){ const roll=Math.random(), O=opsS(); let what;
  if(O.unlocked&&roll<.5){ const k=shPick(['noise','smoke','token']); O.kit[k]=(O.kit[k]||0)+(k==='noise'?3:1); what=OPS_KIT[k].name; }
  else { const c=nice(Math.max(25000,cashNow()*.002)); setBank(c); what=k$(c)+' in a thank-you envelope'; }
  if(by) shStaffXP(by,6); shResolve('Delivery signed for'+(by?' by '+by.name:'')+': '+what,'ok',1); }
// talking to a visitor yourself (universal interaction engine)
ixRegister((wx,wy)=>{ if(grScene()||!SHI.inc||!SHI.inc.a) return null; const a=SHI.inc.a; if(Math.abs(a.x-wx)>11||wy<a.y-PERSON_H-6||wy>a.y+6) return null; const inc=SHI.inc;
  if(inc.kind==='delivery') return {x:a.x,y:a.y,follow:a,title:'Courier',sub:'Delivery for you',actions:[{label:'Sign for it',gold:true,fn:()=>shDeliver(null)}]};
  return {x:a.x,y:a.y,follow:a,title:'Visitor',sub:'At your door',actions:[{label:'Ask their business',gold:true,fn:()=>shVisitor()},{label:'Send them away',fn:()=>{ stGo(a,inc.door[0]-14,inc.door[1]+6,60); shResolve('You sent a visitor away','',0); }}]}; });
function shVisitor(){ const inc=SHI.inc; if(!inc) return; const a=inc.a, t=inc.truth;
  if(t==='tourist'){ stGo(a,inc.door[0]-14,inc.door[1]+6,50); if(typeof gainXP==='function') gainXP(20,'Good neighbour'); shResolve('You pointed a lost tourist to the lake','ok',1); }
  else if(t==='salesman'){ const O=opsS(), k=shPick(['smoke','token']), price=nice(Math.max(20000,cashNow()*.0015));
    modal('<div class="fgm-k">A salesman</div><p class="muted" style="text-align:center">“Fell off a truck. '+esc(OPS_KIT[k].name)+', cheap.”</p><div class="fgm-row"><button class="btn gold" data-a="shBuyOff" data-v="'+k+'" '+(S.bank<price?'disabled':'')+'>Buy · '+esc(k$(price))+'</button><button class="btn" data-a="shNoBuy">No thanks</button></div>'); }
  else { stEmote(a,'!',1200); a.hostile=1; a.friendly=0; inc.kind='intruder'; inc.n=1; shAlert('The visitor makes a run for the side window!'); stGo(a,inc.door[0]+2,inc.door[1],46); shDefenders(); } }
ACT.shBuyOff=el=>{ closeModal(); const price=nice(Math.max(20000,cashNow()*.0015)); if(S.bank<price) return; setBank(-price); const O=opsS(); O.kit[el.dataset.v]=(O.kit[el.dataset.v]||0)+1; stGo(SHI.inc.a,SHI.inc.door[0]-14,SHI.inc.door[1]+6,50); shResolve('Bought '+OPS_KIT[el.dataset.v].name+' off a salesman','ok',0); };
ACT.shNoBuy=()=>{ closeModal(); if(SHI.inc&&SHI.inc.a) stGo(SHI.inc.a,SHI.inc.door[0]-14,SHI.inc.door[1]+6,50); shResolve('Turned a salesman away','',0); };

/* ---------- Grounds hooks: draw incident actors and the malfunction post; schedule incidents ---------- */
if(typeof storyGroundDraw==='function'){ const _sgdSH=storyGroundDraw; storyGroundDraw=function(ctx,t,cx,cy,VW,VH){ const ret=_sgdSH.apply(this,arguments); if(grScene()) return ret;
  const now=performance.now(), dt=Math.min(.05,(now-(SHI.last||now))/1000); SHI.last=now; if(!document.querySelector('#fgModal.on,.lvlup')) shUpdate(dt);
  for(const a of SHI.actors.slice().sort((p,q)=>p.y-q.y)){ const X=Math.round(a.x-cx), Y=Math.round(a.y-cy); if(X<-20||Y<-30||X>VW+20||Y>VH+30) continue;
    if(a.dog){ drawPet(ctx,shDogPet(a.dog),X,Y,a.face||1,t,a.path.length?Math.floor(t*8)%2:0,1); continue; }
    ctx.fillStyle='rgba(0,0,0,.3)'; ctx.fillRect(X-5,Y-1,10,2); ctx.save(); ctx.translate(X,Y-PERSON_H); if((a.face||1)<0) ctx.scale(-1,1); ctx.drawImage(personSprite('player',a.path.length?'walk'+((a.walk*8|0)%4):'idle0',a.look),-6,0); ctx.restore();
    if(a.emoteT>0&&a.emote){ ctx.fillStyle='#fff6dc'; ctx.fillRect(X-4,Y-PERSON_H-11,8,9); ptext(ctx,a.emote,X-1,Y-PERSON_H-9,'#e0203a'); } }
  const inc=SHI.inc; if(inc&&inc.fix){ const X=inc.fix[0]*16+8-cx, Y=inc.fix[1]*16-cy; ctx.fillStyle='#3a3a40'; ctx.fillRect(X-1,Y-10,2,14); ctx.fillStyle=Math.sin(t*8)>0?'#e0203a':'#5a1a1a'; ctx.fillRect(X-3,Y-14,6,4); if(inc.prog){ ctx.fillStyle='#ffd84a'; ctx.fillRect(X-8,Y+6,16*inc.prog,2); } }
  return ret; }; }
setInterval(()=>{ if(!GR.open||GR.paused||grScene()||SHI.inc) return; const H=shS(); if(!Object.keys(H.fac).length) return; if(Date.now()-(H.lastInc||0)<6*60e3) return; if(Math.random()<.35){ H.lastInc=Date.now(); shIncident(); } },60e3);

/* ---------- integrations: operations (dogs, intel, wardrobe, garage, kit slot) and hunting (retrievers) ---------- */
const opsKitMax=()=>shHas('opsroom')?4:3;
function shOpsMods(r){ const H=shS(); const dog=shDogFor('ops'); r.dog=dog||null;
  if(dog){ const a=stActor('opsdog',{name:dog.name,look:null,speed:90}); a.pet=shDogPet(dog); a.x=GR.me.x-12; a.y=GR.me.y; a.crewId='dog'; if(dog.spec==='tracker') r.tracker=true; if(dog.spec==='guard') r.dogGuard=true; if(dog.spec==='retriever') r.take*=1.06; }
  if(H.fac.wardrobe&&r.P.app==='social'){ const D=SH_DISG[H.disg||'courier']; r.recog=opsHeat(r.J.loc)>=70; r.disgMul=D.fac===r.J.fac?.7:D.fac?1:.9; }
  if(H.fac.garage){ const drv=shStaffOn('driver')[0]; r.escBonus=10+(drv?10:0); const near=opsSpot(r.D,[[0,5],[5,3],[-5,3],[3,4]],4); if(near) r.exit=near; if(drv) shStaffXP(drv,8); }
  const tech=shStaffOn('technician')[0]; if(tech&&H.fac.surv) r.techZone=4; }
function shIntel(P){ if(!shHas('opsroom')) return ''; if(P.comp===undefined||P.compFor!==P.job){ P.comp=[null,'power','shift','dog','rival'][Math.floor(Math.random()*5)]; P.compFor=P.job; }
  return '<p class="small" style="color:var(--gold2)">Intel: '+esc({null:'a quiet night — no surprises expected.',power:'the power is due to fail — darker, shorter sight lines.',shift:'a shift change is due around the time you finish.',dog:'a guard dog will be on the grounds.',rival:'another crew is eyeing the same score.'}[P.comp])+'</p>'; }
function shBoardExtra(P){ const dogs=shS().dogs.filter(d=>d.loyal>=15); if(!shHas('kennel')||!dogs.length) return ''; const cur=shDogFor('ops');
  return '<div class="ops-sec"><b>Dog</b><div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+dogs.map(d=>'<button class="btn sm '+(d.role==='ops'?'gold':'ghost')+'" data-a="shOpsDog" data-v="'+d.id+'">'+esc(d.name)+' · '+esc(d.spec)+'</button>').join('')+'</div><p class="small muted">'+(cur?esc({guard:'Guard dogs tackle the first guard who grabs you.',tracker:'Trackers mark every guard and the courier.',retriever:'Retrievers sniff out a little extra (+6% take).'}[cur.spec]):'Pick a dog to bring along.')+'</p></div>'; }
ACT.shOpsDog=el=>{ const H=shS(); H.dogs.forEach(d=>{ if(d.role==='ops') d.role='patrol'; }); const d=H.dogs.find(x=>x.id===el.dataset.v); d.role='ops'; save(); opsBoard(); };
fgOn('operation',e=>{ const d=shDogFor('ops'); if(d){ shDogXP(d,e.ok?15:5); d.loyal=Math.max(0,Math.min(100,d.loyal+(e.ok?3:-4))); save(); } });
fgOn('hunt',e=>{ const d=shDogFor('hunt'); if(!d) return; const found=Math.round(e.hits*(d.spec==='retriever'?1:.5)); if(found>0){ const c=nice(Math.max(5000,cashNow()*.0002*found)); setBank(c); toast('🐕 '+d.name+' retrieved '+found+' bird'+(found>1?'s':'')+' — '+k$(c)+' at the game dealer','gold'); } shDogXP(d,6+found); });

/* ---------- entry points: the lodge door, and the phone (remote management) ---------- */
if(typeof casDoor==='function'){ const _casDoorSH=casDoor; casDoor=function(id,s){ const t=_casDoorSH.apply(this,arguments); if(id==='lodge'&&t&&t.actions) t.actions.splice(1,0,{label:'Headquarters',fn:()=>shOpen()}); return t; }; }
function shPhoneHTML(){ const H=shS(), inc=SHI.inc;
  return '<div class="cas-rep"><b>Security standing</b><span>'+Math.round(H.rating)+'/100</span><u><i style="width:'+H.rating+'%"></i></u><small>'+Object.keys(H.fac).length+' facilities · '+H.dogs.length+' dogs · '+H.staff.length+' staff'+(inc?' · ⚠️ incident in progress':'')+'</small></div>'
    +'<div class="fgm-row" style="flex-wrap:wrap;gap:6px">'+(H.fac.surv?'<button class="btn" data-a="shRemoteCams">Cameras</button>':'')+(H.fac.kennel?'<button class="btn" data-a="shRemoteK">Kennel</button>':'')+(H.fac.staffq?'<button class="btn" data-a="shRemoteS">Staff</button>':'')+'</div>'
    +'<p class="small muted">Recent</p>'+(H.log.slice(0,6).map(l=>'<p class="small">'+esc(l.text)+'</p>').join('')||'<p class="small muted">Nothing yet. Build facilities from Headquarters (tap your lodge door).</p>'); }
phoneTab('security','Security',shPhoneHTML);
Object.assign(ACT,{ shRemoteCams:()=>shSurvMenu(), shRemoteK:()=>shKennel(), shRemoteS:()=>shStaffMenu() });
