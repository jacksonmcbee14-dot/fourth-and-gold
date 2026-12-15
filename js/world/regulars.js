// 🧑‍🤝‍🧑 The Regulars — a recurring cast who live in the Grounds (not campaign content).
// Each has a persistent identity, personality traits, skills, a daily routine on the world clock, friendships and
// rivalries with each other, and a separate relationship with YOU across several dimensions:
//   f friendship · t trust · r respect · v rivalry (rivalry and friendship can both be high) · owed/owe favors.
// They remember shared results (head-to-head records per game + significant moments) and show it in behaviour:
// rematch requests, improving after losses, invitations, refusing strangers, introductions, favors, companionship.
// Activities use the REAL games: a 3-hole golf match (they score each hole), a 5-hand blackjack chip race at the real
// table (they play their own fair hands), and a match race where their horse joins your real race field.
// Nothing here changes any game's odds. State lives in S.npc (additive).

const RG_CAST=[
  {id:'mags',name:'Mags',prof:'Club pro',look:{h:'#d8d0c0',s:'#8a5a3a',c:'#2f6e4a',C:'#1c4430',b:'#ffd84a'},tint:'#9ff0b0',
   tr:{comp:.85,gen:.4,caut:.3,soc:.5},sk:{golf:.78,cards:.35,ride:.3},course:'links',track:'meadow',
   day:[[0,'golf:links'],[.3,'golf:ridge'],[.62,'home'],[.82,'stables']],knows:{ossie:'friend',cass:'rival'},met:true,
   favor:{ask:'Beat Cass at golf for me. She’s been gloating.',kind:'beat',who:'cass',game:'golf'},service:'round',
   say:{hi:['Fairways are fast today.','You look like a golfer. Prove it.'],win:'Lucky bounce. Rematch.',loss:'That’s how it’s done.',rematch:'I want that one back. Three holes?'}},
  {id:'teddy',name:'Teddy',prof:'High roller',look:{h:'#3a2a1a',s:'#e8c09a',c:'#6a2a8a',C:'#3a1550',b:'#e0e0e0'},tint:'#e0b0ff',
   tr:{comp:.55,gen:.6,caut:.2,soc:.9},sk:{golf:.4,cards:.7,ride:.35},course:'lakes',track:'meadow',
   day:[[0,'golf:lakes'],[.22,'home'],[.7,'home'],[.86,'track:meadow']],knows:{ossie:'friend',cass:'rival',june:'friend'},met:true,
   favor:{ask:'Win three hands at double the table minimum. I like your nerve.',kind:'bj',need:3},service:'intro',
   say:{hi:['Cards are warm tonight.','Everyone worth knowing passes this door.'],win:'You read that table well.',loss:'The house had my number — and yours.',rematch:'Same seats? I’m feeling it.'}},
  {id:'june',name:'June',prof:'Horse trainer',look:{h:'#b0542a',s:'#f0c8a0',c:'#c8902a',C:'#7a5418',b:'#ffffff'},tint:'#ffd08a',
   tr:{comp:.7,gen:.55,caut:.4,soc:.45},sk:{golf:.3,cards:.4,ride:.8},course:'links',track:'meadow',
   day:[[0,'stables'],[.25,'track:meadow'],[.55,'track:timber'],[.8,'stables']],knows:{rosa:'friend',cass:'friend',teddy:'friend'},met:true,
   favor:{ask:'Finish top three at Timber. I want to see your horse on that ground.',kind:'race',track:'timber'},service:'train',
   say:{hi:['Your horse looks fit.','The meadow track is quick today.'],win:'Your horse ran a smart race.',loss:'Mine had a little more left.',rematch:'Match race? Mine’s rested.'}},
  {id:'ossie',name:'Ossie',prof:'Retired banker',look:{h:'#eeeeee',s:'#d8a888',c:'#2a3a6a',C:'#161e3a',b:'#c8a45c'},tint:'#b0d0ff',
   tr:{comp:.3,gen:.9,caut:.85,soc:.5},sk:{golf:.55,cards:.6,ride:.2},course:'lakes',track:'meadow',
   day:[[0,'marsh:2'],[.2,'golf:lakes'],[.6,'home'],[.8,'golf:lakes']],knows:{mags:'friend',teddy:'friend'},met:false,
   favor:{ask:'Shoot level par or better over a round. Humour an old man.',kind:'par'},service:'tip',
   say:{hi:['Lovely morning for it.','Patience is a strategy.'],win:'Splendid. Truly.',loss:'Steady wins it.',rematch:'Another quiet round?'}},
  {id:'rosa',name:'Rosa',prof:'Hunting guide',look:{h:'#1a1a1a',s:'#a86a48',c:'#5a6a2a',C:'#36401a',b:'#d0a050'},tint:'#c8e890',
   tr:{comp:.4,gen:.6,caut:.6,soc:.3},sk:{golf:.4,cards:.3,ride:.55},course:'ridge',track:'timber',
   day:[[0,'marsh:0'],[.3,'dogpark'],[.55,'marsh:1'],[.78,'gunsmith']],knows:{june:'friend',cass:'rival'},met:false,
   favor:{ask:'Bag eight birds in a single Dawn Flight.',kind:'hunt',need:8},service:'guide',
   say:{hi:['Birds are low today.','Quiet. Listen.'],win:'Good eye.',loss:'Patience beats speed.',rematch:'Again?'}},
  {id:'cass',name:'Cass',prof:'Up-and-comer',look:{h:'#e8c050',s:'#f0c8a8',c:'#c82a4a',C:'#7a1028',b:'#ffffff'},tint:'#ff9cb0',
   tr:{comp:.9,gen:.25,caut:.15,soc:.7},sk:{golf:.6,cards:.55,ride:.6},course:'ridge',track:'timber',
   day:[[0,'track:timber'],[.25,'golf:ridge'],[.6,'home'],[.85,'golf:links']],knows:{june:'friend',mags:'rival',teddy:'rival',rosa:'rival'},met:false,
   favor:{ask:'Take Teddy’s chips in a chip race. He needs humbling.',kind:'beat',who:'teddy',game:'cards'},service:'intro',
   say:{hi:['Watch me. Everyone else does.','I’m going places.'],win:'Fluke. Obviously.',loss:'Told you.',rematch:'Run it back. Now.'}}];
const RGC=Object.fromEntries(RG_CAST.map(c=>[c.id,c]));
const RG={actors:new Map(),act:null,last:0,tick:0,dirAt:0,comp:null,hud:null,lastReg:-1};
const RG_GAME={golf:'Golf',cards:'Cards',race:'Race'};

/* ---------- persistent state (additive) ---------- */
function rgS(){ const N=S.npc=S.npc||{}; for(const k of ['rel','mem','h2h','sk','met','cd','fav']) N[k]=N[k]||{}; return N; }
function rgRel(id){ const N=rgS(); return N.rel[id]=Object.assign({f:8,t:20,r:10,v:0,owed:0,owe:0,n:0},N.rel[id]||{}); }
function rgMet(id){ const N=rgS(); return !!(N.met[id]||(RGC[id].met&&N.met[id]!==false)); }
function rgMeet(id,f){ const N=rgS(); if(N.met[id]) return; N.met[id]=1; const R=rgRel(id); if(f) R.f=Math.max(R.f,f); rgRemember(id,'met','First met'); save(); }
const rgClamp=v=>Math.max(0,Math.min(100,Math.round(v)));
function rgAdj(id,d){ const R=rgRel(id); for(const k of ['f','t','r','v']) if(d[k]) R[k]=rgClamp(R[k]+d[k]); save(); return R; }
function rgSkill(id,g){ const N=rgS(); return Math.min(.95,(N.sk[id]&&N.sk[id][g])||RGC[id].sk[g]); }
function rgLearn(id,g,d){ const N=rgS(); N.sk[id]=N.sk[id]||{}; N.sk[id][g]=Math.min(.95,rgSkill(id,g)+d); }
function rgRemember(id,kind,text){ const N=rgS(), M=N.mem[id]=N.mem[id]||[]; const last=M[M.length-1];
  if(last&&last.k===kind&&last.x===text){ last.c=(last.c||1)+1; last.at=Date.now(); } else M.push({k:kind,x:text,at:Date.now()}); if(M.length>14) M.splice(0,M.length-14); }
function rgH2H(id,g,res){ const N=rgS(), H=N.h2h[id]=N.h2h[id]||{}; const a=H[g]=H[g]||[0,0,0]; a[res>0?0:res<0?1:2]++; rgRel(id).n++; }
function rgStatus(id){ const R=rgRel(id); if(!rgMet(id)) return 'Stranger';
  if(R.v>=40&&R.f>=40) return 'Friendly rival'; if(R.v>=45) return 'Rival'; if(R.t<12) return 'Wary of you'; if(R.f>=60&&R.t>=50) return 'Close friend'; if(R.f>=35) return 'Friend'; return R.n?'Acquaintance':'Just met'; }
function rgRecord(id){ const H=rgS().h2h[id]||{}; return Object.keys(RG_GAME).filter(g=>H[g]).map(g=>RG_GAME[g]+' '+H[g][0]+'–'+H[g][1]+(H[g][2]?'–'+H[g][2]:'')).join(' · '); }
// One line, chosen by what they remember most recently — memory shown through dialogue.
function rgLine(id){ const C=RGC[id], R=rgRel(id), M=(rgS().mem[id]||[]).slice(-1)[0], pick=a=>a[Math.floor(Math.random()*a.length)];
  if(M&&Date.now()-M.at<3*3600e3){ if(M.k==='standup') return 'You never showed. I waited.'; if(M.k==='youWon'&&C.tr.comp>.5) return C.say.rematch; if(M.k==='youWon') return 'Still thinking about '+M.x.toLowerCase()+'.';
    if(M.k==='theyWon') return C.tr.comp>.5?'Remember '+M.x.toLowerCase()+'? I do.':'Good game, '+M.x.toLowerCase()+'.'; if(M.k==='favor') return 'I owe you one. Don’t forget it.'; }
  if(R.t<12) return 'Hm. You.'; if(R.v>=45) return C.say.rematch; return pick(C.say.hi); }

/* ---------- places on the map and the daily routine ---------- */
function rgPlace(key,i){ const [k,v]=key.split(':'), L=wdGen().L.find(o=>o.k===k&&(v==null||String(o.course??o.track??o.m)===v)); const d=L?L.door:wdGen().L[0].door;
  const OFF=[[-1,1],[1,1],[0,2],[-2,2],[2,2],[1,3],[-1,3],[3,1],[-3,1],[0,4]], taken=new Set([...RG.actors.values()].filter(a=>a.i!==i).map(a=>a.goal&&a.goal.join(',')));
  for(let n=0;n<OFF.length;n++){ const o=OFF[(i+n)%OFF.length], q=wdNearPass(d[0]+o[0],d[1]+o[1]); if(q&&!taken.has(q.join(','))) return q; } return wdNearPass(d[0],d[1]+1)||d; }
const rgPhase=()=>(Date.now()/720000)%1;      // same clock as the Grounds' day/night
function rgSlot(C){ const p=rgPhase(); let s=C.day[0][1]; for(const [at,k] of C.day) if(p>=at) s=k; return s; }
function rgPlaceName(key){ const [k,v]=key.split(':'); if(k==='golf') return courseName(v); if(k==='track') return (HTRACKS[v]||{}).name+' track'; if(k==='home') return 'the lodge'; if(k==='marsh') return 'the marsh'; return ({stables:'the stables',dogpark:'the dog park',gunsmith:'the gunsmith'})[k]||k; }
const rgInside=a=>a.place&&a.place.startsWith('casino:')&&!a.path.length&&!a.invite&&!(RG.act&&RG.act.id===a.id)&&RG.comp!==a.id;
const rgHidden=()=>grScene()||(typeof FIELD!=='undefined'&&FIELD.run);

function rgActor(C,i){ let a=RG.actors.get(C.id); if(a) return a; const key=rgSlot(C), p=rgPlace(key,i);
  a={id:C.id,name:C.name,look:C.look,tint:C.tint,x:p[0]*16+8,y:p[1]*16+15,face:1,speed:58,path:[],walk:0,emote:null,emoteT:0,place:key,goal:p,i}; RG.actors.set(C.id,a); return a; }
function rgSend(a,tile,speed){ a.goal=tile; const far=Math.hypot(a.x-GR.me.x,a.y-GR.me.y)>Math.max(GR.VW,GR.VH)*.9;
  if(far&&Math.hypot(a.x-(tile[0]*16+8),a.y-(tile[1]*16+15))>Math.max(GR.VW,GR.VH)*.9){ a.x=tile[0]*16+8; a.y=tile[1]*16+15; a.path=[]; return; }   // lightweight simulation off-screen
  stGo(a,tile[0],tile[1],speed||58); }

/* ---------- per-frame simulation (only while the Grounds are open and no story scene runs) ---------- */
function rgUpdate(dt){ const me=GR.me, now=Date.now();
  RG_CAST.forEach((C,i)=>{ const a=rgActor(C,i); stStep(a,dt); if(a.emoteT>0) a.emoteT-=dt;
    const busy=(RG.act&&RG.act.id===C.id)||RG.comp===C.id||a.invite; if(busy) return;
    const key=rgSlot(C); if(key!==a.place){ a.place=key; rgSend(a,rgPlace(key,i)); } });
  // companion: walks a few steps behind you and reacts to where you go
  if(RG.comp){ const a=RG.actors.get(RG.comp), d=Math.hypot(a.x-me.x,a.y-me.y); if(d>200){ a.x=me.x-14; a.y=me.y; a.path=[]; } else if(d>28&&!a.path.length){ const t=wdMeT(); stGo(a,t[0]-1,t[1],84); }
    if(GR.ri!==RG.lastReg){ RG.lastReg=GR.ri; if(GR.ri>=0) rgBubble(a,['Never get tired of '+REG[GR.ri].name+'.','Where to next?','Lead on.'][Math.floor(Math.random()*3)],1600); }
    if(RG.comp==='rosa') rgGuide(); if(now>RG.compUntil) rgPart(); }
  // the social network made visible: friends chat, rivals bristle when their routines cross
  if(now-RG.tick>2500){ RG.tick=now; const L=[...RG.actors.values()];
    for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a=L[i], b=L[j], k=RGC[a.id].knows[b.id]; if(!k||Math.hypot(a.x-b.x,a.y-b.y)>40||Math.random()<.5) continue;
      stEmote(a,k==='rival'?'!':'♪',1200); stEmote(b,k==='rival'?'!':'♪',1200); if(k==='rival'&&!a.path.length){ a.face=b.x<a.x?-1:1; b.face=-a.face; } } }
  rgActUpdate(dt); rgDirector(now); ixTick(); }

/* ---------- drawing ---------- */
function rgDraw(ctx,t,cx,cy,VW,VH){ for(const a of [...RG.actors.values()].sort((p,q)=>p.y-q.y)){ if(rgInside(a)) continue; const X=Math.round(a.x-cx), Y=Math.round(a.y-cy); if(X<-20||Y<-30||X>VW+20||Y>VH+30) continue;
    ctx.fillStyle='rgba(0,0,0,.3)'; ctx.fillRect(X-5,Y-1,10,2); const fr=a.path.length?'walk'+((a.walk*8|0)%4):(Math.sin(t*.9+a.x)>.97?'idle1':'idle0');
    ctx.save(); ctx.translate(X,Y-PERSON_H); if(a.face<0) ctx.scale(-1,1); ctx.drawImage(personSprite('player',fr,a.look),-6,0); ctx.restore();
    if(a.emoteT>0&&a.emote){ ctx.fillStyle='#fff6dc'; ctx.fillRect(X-4,Y-PERSON_H-11,8,9); ptext(ctx,a.emote,X-1,Y-PERSON_H-9,a.emote==='!'?'#e0203a':'#1a1006'); }
    const near=Math.hypot(a.x-GR.me.x,a.y-GR.me.y)<56, met=rgMet(a.id), nm=met?a.name.toUpperCase():'?';
    if(near||a.invite||(RG.act&&RG.act.id===a.id)) ptext(ctx,nm,X-ptextW(nm)/2,Y-PERSON_H-(a.emoteT>0?19:8),met?a.tint:'#e8e0c8');
    if(a.invite&&Math.sin(t*6)>0){ ctx.fillStyle='#ffd84a'; ctx.fillRect(X+6,Y-PERSON_H-4,2,5); ctx.fillRect(X+6,Y-PERSON_H+2,2,1); } }
  // venue marker for an accepted activity, with an edge arrow when it’s off-screen
  const A=RG.act, mk=A&&A.phase!=='playing'?{x:A.venue[0]*16+8,y:A.venue[1]*16+4}:RG.guide; if(mk){ const x=mk.x-cx, y=mk.y-cy;
    if(x>=4&&y>=4&&x<VW-4&&y<VH-4){ ctx.strokeStyle='#ffd84a'; ctx.globalAlpha=.6+.4*Math.sin(t*6); ctx.strokeRect(Math.round(x)-7,Math.round(y)-10,14,12); ctx.globalAlpha=1; }
    else { const ang=Math.atan2(y-VH/2,x-VW/2); ctx.save(); ctx.translate(Math.round(VW/2+Math.cos(ang)*(VW/2-10)),Math.round(VH/2+Math.sin(ang)*(VH/2-26))); ctx.rotate(ang); ctx.fillStyle='#ffd84a'; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-5); ctx.lineTo(-4,5); ctx.fill(); ctx.restore(); } } }
function rgBubble(a,text,ms){ if(!GR.el) return; const el=document.createElement('div'); el.className='st-bub rg-bub'; el.innerHTML='<b>'+esc(a.name)+'</b>'+esc(text); GR.el.appendChild(el);
  const end=performance.now()+(ms||Math.max(1500,900+text.length*40)); const step=()=>{ if(!el.isConnected) return; if(performance.now()>end||!GR.open){ el.remove(); return; }
    el.style.left=Math.max(70,Math.min(innerWidth-70,(a.x-GR.cam[0])*GR.sc))+'px'; el.style.top=Math.max(80,(a.y-PERSON_H-6-GR.cam[1])*GR.sc)+'px'; requestAnimationFrame(step); }; step(); }
if(typeof storyGroundDraw==='function'){ const _sgdRG=storyGroundDraw;
  storyGroundDraw=function(ctx,t,cx,cy,VW,VH){ const r=_sgdRG.apply(this,arguments); if(rgHidden()) return r; const now=performance.now(), dt=Math.min(.05,(now-(RG.last||now))/1000); RG.last=now;
    if(!document.querySelector('.lvlup,#fgModal.on')) rgUpdate(dt); rgDraw(ctx,t,cx,cy,VW,VH); return r; }; }

/* ---------- tapping a regular: contextual actions (universal interaction engine) ---------- */
ixRegister((wx,wy)=>{ if(rgHidden()) return null; for(const a of RG.actors.values()) if(!rgInside(a)&&Math.abs(a.x-wx)<11&&wy>a.y-PERSON_H-6&&wy<a.y+6) return rgMenu(a); return null; });
function rgMenu(a){ const C=RGC[a.id], R=rgRel(a.id), met=rgMet(a.id), N=rgS(), acts=[];
  const t={x:a.x,y:a.y,follow:a,title:met?C.name:'Someone',sub:met?C.prof+' · '+rgStatus(a.id):'A regular you haven’t met',actions:acts,refresh:()=>rgMenu(a)};
  if(a.invite) return rgInviteMenu(a);
  if(!met){ acts.push({label:'Introduce yourself',gold:true,fn:()=>{ if(C.tr.caut>.6){ rgBubble(a,'I don’t know you. Get someone to introduce us.'); rgAdj(a.id,{t:-1}); return; } rgMeet(a.id,10); rgBubble(a,C.say.hi[0]); }}); return t; }
  acts.push({label:'Talk',fn:()=>{ rgBubble(a,rgLine(a.id)); if(Date.now()-(N.cd['talk_'+a.id]||0)>20*60e3){ N.cd['talk_'+a.id]=Date.now(); rgAdj(a.id,{f:C.tr.soc>.6?2:1}); } }});
  if(!RG.act){ for(const g of ['golf','cards','race']) if(C.sk[g==='race'?'ride':g]>=.5||R.v>=30) acts.push({label:{golf:'Golf match',cards:'Chip race',race:'Match race'}[g],gold:g===rgFavGame(C),off:g==='race'&&!S.horse,fn:()=>rgPropose(a.id,g,false)}); }
  const F=N.fav[a.id]; if(!F&&C.favor&&R.f>=15) acts.push({label:'Need a hand?',fn:()=>rgAskFavor(a)}); else if(F&&!F.done) acts.push({label:'Favor: '+rgFavProg(a.id),off:true});
  if(R.owed>0) acts.push({label:'Call in a favor',gold:true,fn:()=>rgService(a)});
  const intro=rgIntroTarget(a.id); if(intro&&R.f>=(C.tr.soc>.6?15:25)) acts.push({label:'Introduce me to '+RGC[intro].name,fn:()=>rgIntroduce(a,intro)});
  if(RG.comp===a.id) acts.push({label:'Part ways',fn:()=>rgPart()}); else if(R.f>=30&&!RG.comp&&!RG.act) acts.push({label:'Walk with me',fn:()=>rgJoin(a)});
  return t; }
const rgFavGame=C=>C.sk.golf>=C.sk.cards&&C.sk.golf>=C.sk.ride?'golf':C.sk.cards>=C.sk.ride?'cards':'race';
function rgIntroTarget(id){ return Object.keys(RGC[id].knows).find(k=>!rgMet(k)); }
function rgIntroduce(a,id){ const k=RGC[a.id].knows[id], b=RG.actors.get(id); rgMeet(id,k==='friend'?18:6); if(k==='rival') rgAdj(id,{v:15}); else rgAdj(id,{t:10});
  rgBubble(a,k==='rival'?'That’s '+RGC[id].name+'. We don’t get along. You might.':'Meet '+RGC[id].name+'. Good people.'); rgRemember(a.id,'intro','Introduced you to '+RGC[id].name);
  if(b){ const t=wdMeT(); if(Math.hypot(b.x-GR.me.x,b.y-GR.me.y)>300){ const p=wdNearPass(t[0]+3,t[1])||t; b.x=p[0]*16+8; b.y=p[1]*16+15; } b.invite=null; stGo(b,t[0]+1,t[1]); setTimeout(()=>{ if(GR.open) rgBubble(b,RGC[id].say.hi[0]); },2200); }
  rgAdj(a.id,{f:2}); toast('🤝 New contact: '+RGC[id].name,'gold'); }

/* ---------- invitations: the regulars come to you (activity director, cooldowns, harmless to decline) ---------- */
function rgDirector(now){ const N=rgS(); if(RG.act||RG.comp||GR.lock||now<RG.dirAt) return; RG.dirAt=now+15e3;
  if(now-(N.lastInvite||0)<4*60e3||Math.random()<.4) return;
  const cand=RG_CAST.filter(C=>rgMet(C.id)&&now>(N.cd[C.id]||0)&&rgRel(C.id).t>=12);
  if(!cand.length) return; const w=C=>{ const R=rgRel(C.id); return 5+R.f*.4+R.v*.5*C.tr.comp+C.tr.soc*20; }; let x=Math.random()*cand.reduce((s,C)=>s+w(C),0), C=cand[0]; for(const c of cand){ x-=w(c); if(x<=0){ C=c; break; } }
  const M=(N.mem[C.id]||[]).slice(-1)[0], lastG=M&&M.g; let g=M&&M.k==='youWon'&&C.tr.comp>.5&&lastG?lastG:rgFavGame(C); if(g==='race'&&!S.horse) g=C.sk.golf>=C.sk.cards?'golf':'cards';
  const a=RG.actors.get(C.id); if(!a) return; N.lastInvite=now; N.cd[C.id]=now+12*60e3; const t=wdMeT();
  if(Math.hypot(a.x-GR.me.x,a.y-GR.me.y)>Math.max(GR.VW,GR.VH)*.8){ const p=wdNearPass(t[0]+(Math.random()<.5?-7:7),t[1]+3)||t; a.x=p[0]*16+8; a.y=p[1]*16+15; }
  a.invite={g,at:now,rematch:M&&M.k==='youWon'&&C.tr.comp>.5}; stGo(a,t[0]+1,t[1]); stEmote(a,'!',1500);
  setTimeout(()=>{ if(a.invite&&GR.open) rgBubble(a,a.invite.rematch?C.say.rematch:{golf:'Three holes at '+courseName(C.course)+'?',cards:'Fancy a chip race inside?',race:'Match race at '+HTRACKS[C.track].name+'?'}[g],2600); },1800); }
function rgInviteMenu(a){ const C=RGC[a.id], I=a.invite;
  return {x:a.x,y:a.y,follow:a,title:C.name,sub:{golf:'Golf match',cards:'Chip race',race:'Match race'}[I.g]+(I.rematch?' · rematch':''),actions:[
    {label:'You’re on',gold:true,fn:()=>{ a.invite=null; rgPropose(a.id,I.g,true); }},
    {label:'Not now',fn:()=>{ a.invite=null; rgBubble(a,C.tr.comp>.7?'Scared? Fine.':'Another time.'); rgSend(a,rgPlace(rgSlot(C),RG_CAST.indexOf(C))); }}]}; }
// Unanswered invitations lapse quietly.
setInterval(()=>{ for(const a of RG.actors.values()) if(a.invite&&Date.now()-a.invite.at>40e3){ a.invite=null; a.place=''; } },5e3);

/* ---------- proposing an activity: stakes, refusals, travel to the venue ---------- */
function rgStake(){ return nice(Math.max(10000,Math.min(25e6,cashNow()*.005))); }
function rgPropose(id,g,invited){ const C=RGC[id], R=rgRel(id), a=RG.actors.get(id);
  if(!invited&&R.t<12){ rgBubble(a,'Not today. Not with you.'); return; }
  if(g==='race'&&!S.horse){ toast('🐴 You need a horse — the stables are on the Front Lawn','gold'); return; }
  const st=rgStake(), canStake=S.bank>=st, will=R.t>=30||C.tr.comp>.6;
  modal(`<div class="fgm-k">${{golf:'⛳ Golf match',cards:'🃏 Chip race',race:'🏇 Match race'}[g]} · ${esc(C.name)}</div><p class="muted" style="text-align:center">${esc({golf:'Three holes at '+courseName(C.course)+'. Lowest total wins.',cards:'Five hands each at the lodge blackjack table. Most units up wins.',race:'Their horse joins your race at '+HTRACKS[C.track].name+'. Finish ahead of it.'}[g])}</p>
    <div class="fgm-row" style="flex-direction:column;gap:8px"><button class="btn gold wide" data-a="rgGo" data-v="${id}" data-g="${g}" data-s="0">Friendly${g==='golf'&&C.tr.gen>.7&&R.f>=40?' · round’s on '+esc(C.name):''}</button>
    ${canStake?`<button class="btn wide" data-a="rgGo" data-v="${id}" data-g="${g}" data-s="${st}" ${will?'':'disabled'}>Play for ${k$(st)} ${will?'':'· '+esc(C.name)+' won’t bet with you yet'}</button>`:''}<button class="btn wide" data-a="closeModal">Never mind</button></div>`); }
ACT.rgGo=el=>{ closeModal(); const id=el.dataset.v, g=el.dataset.g, stake=+el.dataset.s||0, C=RGC[id], R=rgRel(id);
  const venue=g==='golf'?rgPlace('golf:'+C.course,5):g==='race'?rgPlace('track:'+C.track,5):rgPlace('home',5);
  RG.act={id,g,stake,venue,phase:'travel',t0:Date.now(),free:g==='golf'&&C.tr.gen>.7&&R.f>=40&&!stake}; const a=RG.actors.get(id); a.invite=null;
  const vt=[venue[0]+1,venue[1]]; stGo(a,vt[0],vt[1],70); rgBubble(a,'Meet you at '+rgPlaceName(g==='golf'?'golf:'+C.course:g==='race'?'track:'+C.track:'home')+'.'); rgHud(); };
function rgActUpdate(){ const A=RG.act; if(!A||A.phase==='playing') return; const a=RG.actors.get(A.id), me=GR.me;
  const meNear=Math.hypot(me.x-(A.venue[0]*16+8),me.y-(A.venue[1]*16+15))<40, npcNear=Math.hypot(a.x-(A.venue[0]*16+24),a.y-(A.venue[1]*16+15))<48;
  if(!a.path.length&&!npcNear) stGo(a,A.venue[0]+1,A.venue[1],70);
  const ready=meNear&&npcNear; if(ready!==(A.phase==='ready')){ A.phase=ready?'ready':'travel'; rgHud(); }
  if(Date.now()-A.t0>5*60e3&&A.phase==='travel'){ rgRemember(A.id,'standup','At '+rgPlaceName(A.g==='golf'?'golf:'+RGC[A.id].course:A.g==='race'?'track:'+RGC[A.id].track:'home')); rgAdj(A.id,{t:-10,f:-3}); RG.act=null; rgHud(); toast('⌛ '+RGC[A.id].name+' gave up waiting for you','gold'); } }
function rgHud(){ let el=RG.hud; const A=RG.act; if(!A||!GR.el){ el&&el.remove(); RG.hud=null; return; }
  if(!el||!el.isConnected){ el=RG.hud=document.createElement('section'); el.className='op-hud rg-hud'; GR.el.appendChild(el);
    el.onclick=e=>{ const b=e.target.closest('[data-rg]'); if(!b) return; if(b.dataset.rg==='go') rgBegin(); else if(b.dataset.rg==='off'){ const A=RG.act; if(A){ rgAdj(A.id,{t:Date.now()-A.t0>30e3?-3:0}); RG.act=null; } rgHud(); } }; }
  const C=RGC[A.id], what={golf:'Golf match',cards:'Chip race',race:'Match race'}[A.g];
  el.innerHTML='<small>'+esc(what.toUpperCase())+' · '+esc(C.name.toUpperCase())+(A.stake?' · FOR '+esc(k$(A.stake)):'')+'</small><b>'+(A.phase==='ready'?'Ready when you are.':'Meet '+esc(C.name)+' at the marker.')+'</b><div class="op-btns">'
    +(A.phase==='ready'?'<button data-rg="go" class="gold">'+({golf:'Tee off',cards:'Take your seats',race:'To the gate'}[A.g])+'</button>':'')+'<button data-rg="off">Call it off</button></div>'; }

/* ---------- the matches themselves (real games) ---------- */
function rgBegin(){ const A=RG.act; if(!A) return; A.phase='playing'; A.me=0; A.them=0; A.hands=0; A.holes=[]; rgHud(); RG.hud&&RG.hud.remove(); RG.hud=null; const C=RGC[A.id];
  if(A.stake&&S.bank<A.stake){ toast('Not enough cash for the stake — playing friendly','gold'); A.stake=0; }
  if(A.g==='golf'){ grPause(); openGolf({course:C.course,holes:3,mission:A.free,vs:'vs '+C.name,onFinish:tot=>rgGolfDone(tot)}); }
  else if(A.g==='race'){ grPause(); openHorses(); setTimeout(()=>hrStart(C.track,true),80); }
  else { closeGrounds(); S.mode='casino'; S.ctab='blackjack'; if(typeof LODGE!=='undefined') LODGE.from=true; save(); if(typeof lodgeActive==='function'&&lodgeActive()) lodgeHide(); scrollTo(0,0); render(); rgAway(); } }
// golf: they play every hole alongside you (their score comes from their skill and improves when they lose)
fgOn('golfHole',d=>{ const A=RG.act; if(!A||A.phase!=='playing'||A.g!=='golf') return; const s=rgSkill(A.id,'golf'), n=(Math.random()+Math.random()+Math.random()-1.5)*1.1, sc=Math.max(d.par-2,d.par+Math.round(n+(1-s)*1.7-.35));
  A.holes.push(sc); A.me+=d.strokes; A.them+=sc; const C=RGC[A.id], diff=A.them-A.me;
  if(typeof opGolfBubble==='function') opGolfBubble(C.name+' cards a '+sc+(sc<d.par?' — birdie!':sc>d.par?'':'')+' · '+(diff>0?'you lead by '+diff:diff<0?C.name+' leads by '+(-diff):'all square')); });
function rgGolfDone(tot){ const A=RG.act; if(!A||A.g!=='golf') return ''; const C=RGC[A.id], them=A.them, res=Math.sign(them-tot); rgFinish(res,'at '+courseName(C.course),'golf');
  return C.name+' shot '+them+' · '+(res>0?'you win':res<0?C.name+' wins':'halved')+(A.stake?' · '+(res>0?'+':res<0?'−':'±')+k$(A.stake):''); }
// cards: five hands each; they play their own hands (simple fair simulation), you play the real table
function rgBjHand(skill){ const d=()=>{ const v=1+Math.floor(Math.random()*13); return v>10?10:v; }, val=c=>{ const t=c.reduce((a,b)=>a+b,0); return c.includes(1)&&t+10<=21?t+10:t; };
  const p=[d(),d()], q=[d(),d()], pb=val(p)===21, qb=val(q)===21; if(pb||qb) return pb&&qb?0:pb?1.5:-1;
  const stand=skill>.65?(q[0]>=7||q[0]===1?17:13):skill>.45?16:15; while(val(p)<stand) p.push(d()); if(val(p)>21) return -1;
  while(val(q)<17) q.push(d()); const a=val(p), b=val(q); return b>21||a>b?1:a===b?0:-1; }
fgOn('blackjack',d=>{ const A=RG.act; if(!A||A.phase!=='playing'||A.g!=='cards'||A.hands>=5) return; A.hands++; A.me+=d.units||0; A.them+=rgBjHand(rgSkill(A.id,'cards'));
  if(A.hands>=5){ const res=Math.sign(A.me-A.them); rgFinish(res,'at the blackjack table','cards'); A.res=res; } rgAway(); });
function rgAway(){ let el=document.getElementById('rgAway'); const A=RG.act; if(!A||A.g!=='cards'||(GR&&GR.open)){ if(el) el.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='rgAway'; el.className='opening-away'; document.body.appendChild(el);
    el.onclick=e=>{ const b=e.target.dataset.rgaway; if(!b) return; if(b==='quit'&&A.hands<5){ rgAdj(A.id,{t:-4}); rgRemember(A.id,'standup','Walked out of a chip race'); } RG.act=null; el.remove(); if(b==='back') openGrounds(); }; }
  const C=RGC[A.id], f=v=>(v>0?'+':'')+(Math.round(v*10)/10), done=A.hands>=5;
  el.innerHTML='<small>CHIP RACE · '+esc(C.name.toUpperCase())+(A.stake?' · FOR '+esc(k$(A.stake)):'')+'</small><b>'+(done?(A.res>0?'You win the chip race':A.res<0?C.name+' wins the chip race':'Dead even'):'Hand '+(A.hands+1)+' of 5')+'</b>'
    +(done?'<button data-rgaway="back">Out back</button>':'')+'<button data-rgaway="quit" aria-label="Leave">×</button><em>You '+f(A.me)+' · '+esc(C.name)+' '+f(A.them)+' units</em>'; }
if(typeof render==='function'){ const _renderRG=render; render=function(){ _renderRG.apply(this,arguments); rgAway(); }; }
// racing: their horse is one of the real field; beat it home
if(typeof hrStart==='function'){ const _hrStartRG=hrStart; hrStart=function(track){ const r=_hrStartRG.apply(this,arguments); const A=RG.act;
  if(A&&A.phase==='playing'&&A.g==='race'&&HR.race&&HR.race.field[1]){ const C=RGC[A.id], f=HR.race.field[1], s=rgSkill(A.id,'ride');
    f.name=C.name+'’s '+['Ember','Lark','Rook','Saffron','Juniper','Cinder'][RG_CAST.indexOf(C)]; f.rating=Math.max(8,HT_BASE[S.horse.tier]+(s-.5)*26); f.silk=C.tint; f.npc=1; } return r; }; }
if(typeof hrFinish==='function'){ const _hrFinishRG=hrFinish; hrFinish=function(R){ const A=RG.act, order=R.finish.concat(R.field.filter(f=>!f.done).sort((a,b)=>b.pos-a.pos));
  const r=_hrFinishRG.apply(this,arguments); if(A&&A.phase==='playing'&&A.g==='race'){ const me=order.findIndex(f=>f.me), them=order.findIndex(f=>f.npc); if(them>=0) rgFinish(Math.sign(them-me),'at '+HTRACKS[R.track].name,'race'); } return r; }; }

// One place for every result: head-to-head, stakes, relationship dimensions by personality, memory, rival growth.
function rgFinish(res,where,g){ const A=RG.act; if(!A) return; const id=A.id, C=RGC[id], N=rgS();
  rgH2H(id,g,res); if(A.stake&&res) setBank(res>0?A.stake:-A.stake);
  if(res>0){ rgAdj(id,{r:6,v:C.tr.comp>.5?8:2,f:C.tr.comp>.7?0:2}); rgRemember(id,'youWon',(g==='cards'?'The chip race ':g==='race'?'The match race ':'The match ')+where); if(C.tr.comp>.5){ rgLearn(id,g==='race'?'ride':g,.02); N.cd[id]=Date.now()+4*60e3; } }
  else if(res<0){ rgAdj(id,{f:3,r:2,v:C.tr.comp>.5?3:0}); rgRemember(id,'theyWon',(g==='cards'?'The chip race ':g==='race'?'The match race ':'The match ')+where); }
  else { rgAdj(id,{f:3,r:3}); rgRemember(id,'tie','A dead heat '+where); }
  rgAdj(id,{t:4}); const M=rgS().mem[id]; if(M&&M.length) M[M.length-1].g=g;
  // favors that ask you to beat someone are settled by real results against that person
  for(const [fid,F] of Object.entries(N.fav)) if(!F.done&&RGC[fid].favor.kind==='beat'&&RGC[fid].favor.who===id&&RGC[fid].favor.game===g&&res>0) rgFavorDone(fid);
  if(g!=='cards') RG.act=null;
  toast((res>0?'🏆 You beat ':res<0?'😤 Beaten by ':'🤝 Even with ')+C.name+(A.stake&&res?' · '+(res>0?'+':'−')+k$(A.stake):''),'gold'); save(); }

/* ---------- favors: real gameplay asked, real help given ---------- */
function rgAskFavor(a){ const C=RGC[a.id]; rgBubble(a,C.favor.ask,3200);
  setTimeout(()=>ixOpen({x:a.x,y:a.y,follow:a,title:C.name,sub:'Favor',actions:[{label:'I’ll do it',gold:true,fn:()=>{ rgS().fav[a.id]={p:0,at:Date.now()}; save(); toast('🤝 Favor accepted — '+C.name,'gold'); }},{label:'Not now',fn:()=>{}}]}),900); }
function rgFavProg(id){ const F=rgS().fav[id], V=RGC[id].favor; return V.need?F.p+'/'+V.need:'in progress'; }
function rgFavorDone(id){ const N=rgS(), F=N.fav[id]; if(!F||F.done) return; F.done=1; const R=rgRel(id); R.owed++; rgAdj(id,{f:10,t:12}); rgRemember(id,'favor','The favor you did');
  delete N.fav[id]; N.favDone=(N.favDone||0)+1; save(); toast('🤝 '+RGC[id].name+' owes you a favor','gold'); }
fgOn('blackjack',d=>{ const N=rgS(); for(const [id,F] of Object.entries(N.fav)){ const V=RGC[id].favor; if(V.kind==='bj'&&d.wins>0&&d.bet>=2*d.min){ F.p+=d.wins; if(F.p>=V.need) rgFavorDone(id); else save(); } } });
fgOn('race',d=>{ const N=rgS(); for(const [id,F] of Object.entries(N.fav)){ const V=RGC[id].favor; if(V.kind==='race'&&d.track===V.track&&d.place<=3) rgFavorDone(id); } });
fgOn('hunt',d=>{ const N=rgS(); for(const [id,F] of Object.entries(N.fav)){ const V=RGC[id].favor; if(V.kind==='hunt'&&d.hits>=V.need) rgFavorDone(id); } });
fgOn('golf',d=>{ const N=rgS(); for(const [id,F] of Object.entries(N.fav)){ const V=RGC[id].favor; if(V.kind==='par'&&d.holes>=3&&d.rel<=0) rgFavorDone(id); } });
// calling in a favor: each regular helps in their own way
function rgService(a){ const C=RGC[a.id], R=rgRel(a.id), N=rgS(); R.owed--; save();
  if(C.service==='round'){ N.freeRound=1; rgBubble(a,'Your next round anywhere is on me.'); toast('⛳ Next round’s green fees waived','gold'); }
  else if(C.service==='train'){ const H=S.horse; if(!H){ R.owed++; rgBubble(a,'Get a horse first. Then we’ll talk.'); return; } const k=['spd','sta','acc'].sort((x,y)=>H[x]-H[y])[0]; const cap=HBREEDS[H.breed].cap;
    if(H[k]<cap){ H[k]=Math.min(cap,H[k]+2); rgBubble(a,'Worked on your horse’s '+({spd:'speed',sta:'stamina',acc:'acceleration'})[k]+'.'); toast('🐴 '+H.name+' '+({spd:'⚡',sta:'💨',acc:'🚀'})[k]+' +2','gold'); } else { R.owed++; rgBubble(a,'Your horse is already maxed. Impressive.'); } }
  else if(C.service==='tip'){ const amt=nice(Math.max(50000,Math.min(5e7,cashNow()*.015))); setBank(amt); rgBubble(a,'A small dividend. Don’t spend it on cards.'); toast('💼 +'+k$(amt),'gold'); }
  else if(C.service==='guide'){ rgJoin(a,true); }
  else if(C.service==='intro'){ const tgt=RG_CAST.find(c=>!rgMet(c.id)); if(!tgt){ R.owed++; rgBubble(a,'You already know everyone I know.'); return; } rgIntroduce(a,tgt.id); }
  save(); }
if(ACT.wdGolf){ const _wdGolfRG=ACT.wdGolf; ACT.wdGolf=el=>{ const N=rgS(); if(N.freeRound){ N.freeRound=0; save(); closeModal(); grPause(); openGolf({course:el.dataset.v,holes:+el.dataset.n,mission:true}); toast('⛳ This round is on Mags','gold'); return; } return _wdGolfRG(el); }; }

/* ---------- companions ---------- */
function rgJoin(a,guide){ RG.comp=a.id; RG.compUntil=Date.now()+(guide?8:6)*60e3; RG.lastReg=GR.ri; a.invite=null; rgBubble(a,guide?'Stay close. I know where things are hidden.':'Lead the way.'); rgAdj(a.id,{f:2}); }
function rgPart(){ const a=RG.actors.get(RG.comp); RG.comp=null; RG.guide=null; if(a){ a.place=''; rgBubble(a,'Good walk.'); } }
// the hunting guide spots the nearest unopened chest in the open regions and marks it for you
function rgGuide(){ const Wd=wdGen(), W=wdState(), me=GR.me; let best=null, bd=1e9; for(const c of Wd.chests){ if(W.chests.includes(c.n)||!regOpen(c.reg)) continue; const d=Math.hypot(c.x*16-me.x,c.y*16-me.y); if(d<bd){ bd=d; best=c; } }
  RG.guide=best?{x:best.x*16+8,y:best.y*16+8}:null; }

/* ---------- contacts (phone-style list: status, records, memory, invites, favors) ---------- */
function rgContacts(){ phoneOpen('contacts'); }
function rgContactsHTML(){ const met=RG_CAST.filter(C=>rgMet(C.id)), unmet=RG_CAST.length-met.length, N=rgS();
  return ('<div class="rg-list">'+met.map(C=>{ const R=rgRel(C.id), M=(N.mem[C.id]||[]).slice(-1)[0], rec=rgRecord(C.id), F=N.fav[C.id];
    const pals=Object.entries(C.knows).filter(([k])=>rgMet(k)).map(([k,v])=>(v==='rival'?'⚔️ ':'🤝 ')+RGC[k].name).join(' ');
    return '<div class="rg-card" style="--t:'+C.tint+'"><img class="contact-portrait" alt="" src="'+uiSprite(C.look)+'"><div><b>'+esc(C.name)+'</b> <small>'+esc(C.prof)+'</small><em>'+esc(rgStatus(C.id))+'</em></div>'
      +'<p>'+(rec?esc(rec):'No matches yet')+(M?' · <i>'+esc(M.x)+(M.c>1?' ×'+M.c:'')+'</i>':'')+'</p>'
      +'<p class="rg-where">Now near '+esc(rgPlaceName(rgSlot(C)))+(pals?' · '+esc(pals):'')+(F?' · Favor '+esc(rgFavProg(C.id)):'')+(R.owed?' · Owes you '+R.owed:'')+'</p>'
      +'<details><summary>Details</summary>'+[['Friendship','f'],['Trust','t'],['Respect','r'],['Rivalry','v']].map(([l,k])=>'<label>'+l+'<u><i style="width:'+R[k]+'%"></i></u></label>').join('')+'</details>'
      +'<div class="rg-btns">'+['golf','cards','race'].filter(g=>C.sk[g==='race'?'ride':g]>=.5||R.v>=30).map(g=>'<button class="btn" data-a="rgInvite" data-v="'+C.id+'" data-g="'+g+'"'+(RG.act||(g==='race'&&!S.horse)||!GR.open?' disabled':'')+'>Invite: '+({golf:'golf',cards:'cards',race:'race'})[g]+'</button>').join('')+'</div></div>'; }).join('')
    +(unmet?'<p class="muted" style="text-align:center">'+unmet+' regular'+(unmet>1?'s':'')+' you haven’t met yet — get introduced, or say hello in the Grounds.</p>':'')+'</div>'); }
phoneTab('contacts','Contacts',rgContactsHTML);
ACT.rgInvite=el=>{ closeModal(); const id=el.dataset.v, g=el.dataset.g, C=RGC[id], R=rgRel(id); if(R.t<12){ toast(C.name+' isn’t answering','gold'); return; } setTimeout(()=>rgPropose(id,g,false),120); };
ACT.rgContacts=()=>rgContacts();
if(typeof openGrounds==='function'){ const _ogRG=openGrounds; openGrounds=function(){ const r=_ogRG.apply(this,arguments);
  if(GR.el&&!GR.el.querySelector('.rg-cbtn')){ const b=document.createElement('button'); b.className='rg-cbtn'; b.setAttribute('aria-label','Phone'); b.innerHTML='<svg aria-hidden="true" viewBox="0 0 12 16"><path fill-rule="evenodd" d="M1 0h10v16H1zM2 2v10h8V2zM5 13v2h2v-2z"/></svg>'; b.onclick=e=>{ e.stopPropagation(); phoneOpen(); }; GR.el.appendChild(b); }
  RG.last=0; RG.dirAt=Date.now()+45e3; rgHud(); return r; }; }
