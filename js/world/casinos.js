// 🎰 The casino circuit (spec 11/12/17): physical establishments in the Grounds — public, private, underground, elite
// and one legendary room — each with a walkable interior, a real blackjack table, a tournament host, a bartender who
// trades rumours, house patrons, and any regulars whose routine brings them there tonight.
// Access is earned: memberships, a regular vouching for you, a whispered knock, reputation, a championship.
// Discovery record (phone → Casinos) lists only what you have found. Casino reputation is separate from personal
// relationships. Games keep their own odds; venues differ in company, tournaments, stakes of buy-ins and prestige.
const CAS_VENUE={
  lodge:{name:'The Lodge Casino',tier:0,label:'Public',mul:1,pal:['#5a1a22','#4a141c','#c8a45c','#2a5a3a']},
  boathouse:{name:'The Boathouse',tier:1,label:'Private',mul:1.5,reg:2,anchor:[128,93],w:4,h:3,pal:['#2a4a6a','#223c58','#e8e0c8','#2a6a4a']},
  cellar:{name:'The Cellar',tier:2,label:'Underground',mul:2,reg:1,anchor:[44,86],hatch:true,pal:['#2a1e18','#221812','#b0702a','#3a5a2a']},
  gilt:{name:'The Gilt Room',tier:3,label:'Elite',mul:3,reg:0,anchor:[66,68],w:4,h:3,pal:['#f0e8d8','#e0d4c0','#d4a83a','#1a5a3a']},
  midnight:{name:'The Midnight Table',tier:4,label:'Legendary',mul:4,reg:2,anchor:[156,70],w:3,h:3,pal:['#141024','#0e0a1a','#b06aff','#3a1a5a'],secret:true}};
const CAS_HAUNT={teddy:'boathouse',cass:'cellar',ossie:'gilt'};   // where a regular goes when their routine says "evening out"
const CAS={spots:null,inside:null};
const casRepLabel=r=>r>=85?'Legend':r>=60?'Respected':r>=35?'Known':r>=15?'Regular':'Unknown';
function casRep(d,big){ const C=btCasino(), day=dayKey(); if(!big){ if(C.repDay!==day){ C.repDay=day; C.repToday=0; } if(C.repToday>=12) return; C.repToday+=d; }
  const before=casRepLabel(C.rep); C.rep=Math.min(100,Math.round((C.rep+d)*10)/10); const after=casRepLabel(C.rep); if(after!==before) toast('🎰 Casino reputation: '+after,'gold'); save(); }

/* ---------- placement on the shared map (deterministic; does not touch world generation) ---------- */
function casSpots(){ if(CAS.spots) return CAS.spots; const Wd=wdGen(), out={}, home=Wd.L[0].door, busy=new Set();
  for(const o of Wd.L) for(let y=o.y-2;y<=o.y+o.h+2;y++) for(let x=o.x-2;x<=o.x+o.w+2;x++) busy.add(x+','+y);
  for(const c of Wd.chests) busy.add(c.x+','+c.y);
  for(const [id,V] of Object.entries(CAS_VENUE)){ if(!V.anchor) continue; const w=V.hatch?1:V.w, h=V.hatch?1:V.h; let got=null;
    for(let r=0;r<16&&!got;r++) for(let dy=-r;dy<=r&&!got;dy++) for(let dx=-r;dx<=r&&!got;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue; const x0=V.anchor[0]+dx, y0=V.anchor[1]+dy; let ok=true;
      for(let y=y0-1;y<=y0+h&&ok;y++) for(let x=x0-1;x<=x0+w&&ok;x++){ if(x<0||y<0||x>=WD.W||y>=WD.H||busy.has(x+','+y)) ok=false; else { const t=Wd.map[Wd.I(x,y)]; if(!(t===T_.G||t===T_.FLOWER||(y===y0+h&&t===T_.PATH))) ok=false; } }
      const door=[x0+Math.floor(w/2),y0+h]; if(ok&&wdPass(door[0],door[1])&&wdPath(home[0],home[1]+1,door[0],door[1])) got={x:x0,y:y0,w,h,door};
      if(got) for(let y=y0-2;y<=y0+h+2;y++) for(let x=x0-2;x<=x0+w+2;x++) busy.add(x+','+y); }
    if(got) out[id]=got; }
  out.lodge={x:Wd.L[0].x,y:Wd.L[0].y,w:Wd.L[0].w,h:Wd.L[0].h,door:Wd.L[0].door}; return CAS.spots=out; }
const casVisible=id=>{ const C=btCasino(); return !CAS_VENUE[id].secret&&!CAS_VENUE[id].hatch||!!C.found[id]; };
// buildings are solid to the joystick
if(typeof wdFree==='function'){ const _wdFreeCas=wdFree; wdFree=function(px,py){ if(!_wdFreeCas(px,py)) return false; const S2=casSpots();
  for(const [id,s] of Object.entries(S2)){ if(id==='lodge'||CAS_VENUE[id].hatch||!casVisible(id)) continue; for(const [ox,oy] of [[-4,-1],[4,-1],[-4,-5],[4,-5]]){ const tx=Math.floor((px+ox)/16), ty=Math.floor((py+oy)/16); if(tx>=s.x&&tx<s.x+s.w&&ty>=s.y&&ty<s.y+s.h) return false; } } return true; }; }

/* ---------- drawing the establishments in the Grounds ---------- */
function casDrawB(x,id,X,Y,t){ const s=casSpots()[id], V=CAS_VENUE[id], [c1,c2,acc]=V.pal, w=s.w*16, h=s.h*16, D=(s.door[0]-s.x)*16;
  x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(X+2,Y+h,w,3);
  if(id==='boathouse'){ for(let k=0;k<h-14;k+=4){ x.fillStyle=k%8?c1:c2; x.fillRect(X,Y+14+k,w,4); x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(X,Y+14+k,w,1); }
    for(let k=0;k<16;k++){ const ins=Math.round(k*(w/2+4)/16); x.fillStyle=k%3?'#e8e0c8':'#c8c0a8'; x.fillRect(X-4+ins,Y+15-k,w+8-ins*2,1); }
    x.fillStyle='#f4eee0'; x.fillRect(X+4,Y+20,w-8,2); for(const wx of [X+7,X+w-15]){ x.fillStyle='#3a2414'; x.fillRect(wx-1,Y+25,10,8); x.fillStyle=Math.sin(t*2+wx)>.9?'#fff4b0':'#ffcf5a'; x.fillRect(wx,Y+26,8,6); }
    x.fillStyle='#1a2a3a'; x.fillRect(X+D+3,Y+h-12,10,12); x.fillStyle='#ffd84a'; x.fillRect(X+D+11,Y+h-6,1,1); ptext(x,'BOATHOUSE',X+w/2-ptextW('BOATHOUSE')/2,Y+16,'#2a4a6a'); }
  else if(id==='gilt'){ x.fillStyle=c1; x.fillRect(X,Y+12,w,h-12); for(let k=4;k<w;k+=10){ x.fillStyle=c2; x.fillRect(X+k,Y+16,4,h-16); x.fillStyle='#fffaf0'; x.fillRect(X+k,Y+16,1,h-16); }
    x.fillStyle=acc; x.fillRect(X-2,Y+8,w+4,5); x.fillRect(X-2,Y+12,w+4,1); for(let k=0;k<8;k++){ x.fillStyle=k%2?'#2a2a3a':'#3a3a4a'; x.fillRect(X+4+k*((w-8)/8),Y+2+Math.abs(k-3.5),(w-8)/8,8-Math.abs(k-3.5)); }
    x.fillStyle='#1a1006'; x.fillRect(X+D+2,Y+h-14,12,14); x.fillStyle=acc; x.fillRect(X+D+2,Y+h-14,12,1); x.fillRect(X+D+7,Y+h-14,1,14); x.globalAlpha=.4+.3*Math.sin(t*3); x.fillStyle='#ffe9a0'; x.fillRect(X+D-2,Y+h-16,2,2); x.fillRect(X+D+16,Y+h-16,2,2); x.globalAlpha=1;
    ptext(x,'GILT',X+w/2-ptextW('GILT')/2,Y+20,'#8a6a1a'); }
  else if(id==='midnight'){ x.fillStyle=c1; x.fillRect(X,Y+10,w,h-10); x.fillStyle=c2; x.fillRect(X-2,Y+4,w+4,8); x.globalAlpha=.5+.5*Math.sin(t*4); x.fillStyle=acc; x.fillRect(X,Y+12,w,1); x.fillRect(X,Y+h-1,w,1); x.globalAlpha=1;
    for(let k=0;k<5;k++){ x.fillStyle=Math.sin(t*2+k)>.3?'#e0c0ff':'#5a3a8a'; x.fillRect(X+6+k*8,Y+20,2,2); } x.fillStyle='#000'; x.fillRect(X+D+3,Y+h-12,10,12); x.fillStyle=acc; x.fillRect(X+D+3,Y+h-12,10,1); ptext(x,'♠',X+w/2-2,Y+26,acc); }
  else if(id==='cellar'){ x.fillStyle='#4a3420'; x.fillRect(X+2,Y+5,12,9); x.fillStyle='#6a4a2a'; for(let k=0;k<4;k++) x.fillRect(X+2,Y+5+k*2+1,12,1); x.fillStyle='#8a8a90'; x.fillRect(X+7,Y+8,2,3);
    if(Math.sin(t*2)>.5){ x.fillStyle='#ffd84a'; x.fillRect(X+12,Y+3,1,1); } }
  venueTrim(x,id,X,Y,w,h,D,t);
}
function casGlint(x,X,Y,t){ if(Math.sin(t*3)>.6){ x.fillStyle='#fff6c0'; x.fillRect(X+7,Y+6,1,4); x.fillRect(X+5,Y+8,5,1); } }
if(typeof storyGroundDraw==='function'){ const _sgdCas=storyGroundDraw; storyGroundDraw=function(ctx,t,cx,cy,VW,VH){ const C=btCasino(), S2=casSpots(), me=GR.me, night=wdDay(t).label==='Night'||wdDay(t).label==='Dusk';
  for(const [id,s] of Object.entries(S2)){ if(id==='lodge') continue; const X=s.x*16-cx, Y=s.y*16-cy; if(X<-80||Y<-80||X>VW+20||Y>VH+20) continue;
    if(casVisible(id)) casDrawB(ctx,id,X,Y,t); else if(id==='cellar'&&night&&Math.hypot(me.x-(s.x*16+8),me.y-(s.y*16+8))<80) casGlint(ctx,X,Y,t);
    // seeing a building puts it in your record (hatches need to be found; secret rooms need the card)
    if(casVisible(id)&&!C.found[id]&&Math.hypot(me.x-(s.x*16+s.w*8),me.y-(s.y*16+s.h*8))<130){ C.found[id]=1; save(); toast('🎰 Discovered: '+CAS_VENUE[id].name+' ('+CAS_VENUE[id].label+')','gold'); } }
  return _sgdCas.apply(this,arguments); }; }

/* ---------- the door: access rules ---------- */
ixRegister((wx,wy)=>{ if(grScene()) return null; const S2=casSpots(), tx=Math.floor(wx/16), ty=Math.floor(wy/16);
  for(const [id,s] of Object.entries(S2)){ const hit=id==='cellar'?(Math.abs(tx-s.x)<=1&&Math.abs(ty-s.y)<=1&&(casVisible('cellar')||wdDay().label==='Night'||wdDay().label==='Dusk')):tx>=s.x&&tx<s.x+s.w&&ty>=s.y-1&&ty<=s.y+s.h;
    if(!hit||(id!=='lodge'&&id!=='cellar'&&!casVisible(id))) continue; return casDoor(id,s); } return null; });
function casDoor(id,s){ const V=CAS_VENUE[id], C=btCasino(), acts=[], pos={x:s.door[0]*16+8,y:s.door[1]*16+15};
  const t={x:pos.x,y:pos.y-4,title:V.name,sub:V.label+(C.mem[id]||id==='lodge'?' · member':''),actions:acts};
  if(id==='lodge'){ acts.push({label:'Casino floor',gold:true,fn:()=>casInterior('lodge')}); if(typeof opsS==='function'&&opsS().unlocked) acts.push({label:'Operations table',fn:()=>opsBoard()}); acts.push({label:'Back to the lodge',fn:()=>closeGrounds()}); return t; }
  if(id==='cellar'&&!C.found.cellar){ t.title='A hatch in the ground'; t.sub='Voices underneath'; acts.push({label:'Knock',gold:true,fn:()=>casKnock()}); C.found.cellar=1; save(); return t; }
  if(C.mem[id]){ if(typeof opsDenied==='function'&&opsDenied(id)){ t.sub='The doorman knows your face'; acts.push({label:'“Not tonight.”',off:true},{label:'Lay low (heat '+Math.round(opsHeat(id))+')',off:true}); return t; } acts.push({label:'Go in',gold:true,fn:()=>casInterior(id)}); return t; }
  if(id==='boathouse'){ const R=rgRel('teddy'), comp=RG.comp==='teddy'; t.sub='Members and guests only';
    if(comp||R.f>=35) acts.push({label:'Teddy vouches for you',gold:true,fn:()=>{ C.mem.boathouse=1; save(); toast('⚓ Teddy signs you in — you’re a member of The Boathouse','gold'); rgAdj('teddy',{t:4}); rgRemember('teddy','vouch','Vouched for you at The Boathouse'); casInterior('boathouse'); }});
    const fee=nice(Math.max(250000,cashNow()*.004)); acts.push({label:C.rep>=30?'Membership · '+k$(fee):'Membership (needs Regular rep)',off:C.rep<30||S.bank<fee,fn:()=>{ setBank(-fee); C.mem.boathouse=1; save(); toast('⚓ Welcome to The Boathouse','gold'); casInterior('boathouse'); }});
    if(!(comp||R.f>=35)) acts.push({label:'Ask the doorman',fn:()=>toast('🚪 “Come back with a member. Teddy’s here most nights.”','gold')}); return t; }
  if(id==='cellar'){ acts.push({label:'Knock',gold:true,fn:()=>casKnock()}); return t; }
  if(id==='gilt'){ const need=S.prestige>=2?30:60, fee=nice(Math.max(2e6,cashNow()*.01)); t.sub='Elite · by reputation';
    acts.push({label:C.rep>=need?'Membership · '+k$(fee):'Needs '+(need>=60?'Respected':'Regular')+' reputation',gold:C.rep>=need,off:C.rep<need||S.bank<fee,fn:()=>{ setBank(-fee); C.mem.gilt=1; save(); toast('✨ The Gilt Room admits you','gold'); casInterior('gilt'); }});
    acts.push({label:'Your reputation: '+casRepLabel(C.rep),off:true}); return t; }
  return t; }
function casKnock(){ const C=btCasino(); if(C.pw.cellar||C.rep>=60){ C.mem.cellar=1; C.found.cellar=1; save(); toast('🕯️ Two knocks. “Low tide.” The hatch swings open.','gold'); casInterior('cellar'); }
  else { tone(160,.08,'square',.04); toast('🚪 A slot opens. “Wrong knock.” It slams shut.','gold'); } }

/* ---------- regulars go out in the evening (their routine’s “home” becomes their haunt) ---------- */
for(const [id,v] of Object.entries(CAS_HAUNT)){ const C=RGC[id]; if(C) C.day=C.day.map(([at,k])=>[at,k==='home'&&at>=.55?'casino:'+v:k]); }
if(typeof rgPlace==='function'){ const _rgPlaceCas=rgPlace; rgPlace=function(key,i){ if(key&&key.startsWith('casino:')){ const s=casSpots()[key.slice(7)]; if(s) return wdNearPass(s.door[0],s.door[1])||s.door; key='home'; } return _rgPlaceCas(key,i); }; }
if(typeof rgPlaceName==='function'){ const _rgPNCas=rgPlaceName; rgPlaceName=function(key){ if(key&&key.startsWith('casino:')){ const id=key.slice(7); return btCasino().found[id]?CAS_VENUE[id].name:'somewhere for the evening'; } return _rgPNCas(key); }; }
// on an owner's event night every regular you know turns up
const casPresent=id=>RG_CAST.filter(C=>(rgSlot(C)==='casino:'+id||(typeof bizEvent==='function'&&bizEvent(id)))&&rgMet(C.id)&&!(RG.act&&RG.act.id===C.id)&&RG.comp!==C.id).map(C=>C.id);

/* ---------- interiors: walk the floor, take a seat, talk ---------- */
const CAS_BAR={lodge:'Members-only place on Mirror Lake — The Boathouse. Teddy’s in there most nights.',boathouse:'There’s a hatch in Whispering Pines. Two knocks, then say “low tide”.',
  cellar:'Win enough down here and the Gilt Room starts asking about you.',gilt:'They say a champion here gets a black card. Never seen one myself.',midnight:'You made it. Most never do.'};
function casInterior(id){ ixClose(); grPause(); CAS.inside=id; const V=CAS_VENUE[id], C=btCasino(); C.found[id]=1; if(id==='lodge') C.mem.lodge=1; save();
  const el=document.createElement('div'); el.className='gs-safe cas-in'; el.dataset.venue=id; el.innerHTML='<header><button class="lg-btn" data-cas="exit">← Outside</button><strong>'+esc(V.name)+'</strong><span>'+esc(V.label)+' · rep '+esc(casRepLabel(C.rep))+'</span></header><div class="gs-safe-stage"></div><footer>Tap a table, the bar or a person.</footer>';
  document.body.appendChild(el); const host=el.querySelector('.gs-safe-stage'), {c,ctx}=makeCanvas(host), [c1,c2,acc,felt]=V.pal;
  const bg=document.createElement('canvas'); bg.width=PW; bg.height=PH; const x=bg.getContext('2d'), R=(a,b,w,h,col)=>rect(x,a,b,w,h,col);
  uiPaintVenue(x,id,PW,120,0);   // shared venue wall (same painter as the tournament tables)
  for(let y=120;y<PH;y+=10) for(let xx=0;xx<PW;xx+=10) R(xx,y,10,10,((xx+y)/10)%2?c1:c2);
  // bar along the back wall, blackjack table left, tournament table right, slot row along the right wall
  R(110,60,74,30,'#3a2414'); R(110,60,74,3,acc); for(let k=0;k<6;k++) R(116+k*11,48,6,12,['#6ac0e0','#e0a040','#c04a4a'][k%3]);
  const table=(cx,cy,label)=>{ for(let yy=-16;yy<=16;yy++){ const w=Math.round(Math.sqrt(1-(yy/17)**2)*30); R(cx-w,cy+yy,w*2,1,'#4a2a14'); if(Math.abs(yy)<15){ const w2=w-3; R(cx-w2,cy+yy,w2*2,1,felt); } } R(cx-10,cy-1,20,1,'#ffffff22'); for(let k=0;k<5;k++) R(cx-12+k*6,cy+6,4,2,['#c8a45c','#7d1f2a','#2a3a6a'][k%3]); };
  table(48,168,'21'); table(144,168,'CUP'); if(id!=='lodge') for(let k=0;k<4;k++){ R(176,200+k*22,14,18,'#2a2a3a'); R(178,202+k*22,10,7,'#6af0ff'); }
  R(77,295,38,25,'#1a1006'); R(77,295,38,2,acc); ptext(x,'EXIT',87,299,'#eed4a4');
  if(id==='lodge') x.drawImage(Fireside.room(),0,0);
  if(Clubrooms.has(id)) x.drawImage(Clubrooms.plate(id),0,0);
  // people: patrons around the tables, regulars who are here tonight, bartender and the tournament host
  const pr=prng(id.length*97+(dayKey().length*13)), looks=()=>({h:['#2a1a10','#d8c8a0','#6a3a1a','#1a1a1a'][Math.floor(pr()*4)],s:['#f0c8a0','#a86a48','#e0b090','#6a4030'][Math.floor(pr()*4)],c:['#3a3a6a','#6a1a2a','#2a5a3a','#5a4a2a','#1a1a1a'][Math.floor(pr()*5)],C:'#1a1018',b:acc});
  const ppl=[]; for(let k=0;k<3+V.tier;k++){ const at=[[24,196],[72,196],[120,196],[168,150],[24,140],[100,250],[150,260],[60,240]][k]; ppl.push({x:at[0],y:at[1],look:looks(),face:k%2?-1:1,patron:true}); }
  const reg=casPresent(id).map((rid,i)=>({x:[60,130,96][i%3],y:[230,230,262][i%3],look:RGC[rid].look,face:i%2?-1:1,id:rid}));
  const host2={x:144,y:142,who:'merchant'}, barman={x:150,y:96,who:'bartender'}, me={x:96,y:286,tx:96,ty:286,face:1}; let arrive=null;
  const walk=(px,py,fn)=>{ me.tx=Math.max(8,Math.min(184,px)); me.ty=Math.max(124,Math.min(290,py)); arrive=fn||null; };
  const loop=makeLoop((t,dt)=>{ ctx.drawImage(bg,0,0); if(id==='lodge') Fireside.flame(ctx,t); const dx=me.tx-me.x, dy=me.ty-me.y, d=Math.hypot(dx,dy); if(d>.6){ const k=Math.min(d,70*dt); me.x+=dx/d*k; me.y+=dy/d*k; if(Math.abs(dx)>.1) me.face=dx<0?-1:1; } else if(arrive){ const f=arrive; arrive=null; f(); }
    const all=[...ppl.map(p=>({...p,who:'player'})),...reg.map(p=>({...p,who:'player'})),{...host2,face:-1},{...barman,face:-1}].sort((a,b)=>a.y-b.y);
    for(const p of all) drawPerson(ctx,p.who,Math.sin(t*1.3+p.x)>.95?'idle1':'idle0',p.look||null,p.x,p.y,p.face);
    for(const p of reg){ const nm=RGC[p.id].name.toUpperCase(); ptext(ctx,nm,p.x-ptextW(nm)/2,p.y-PERSON_H-8,RGC[p.id].tint); }
    if(id!=='lodge') for(let k=0;k<4;k++) if(Math.sin(t*5+k*2)>.7) rect(ctx,179+(k%3)*3,205+k*22,2,2,'#f9e8bb');
    if(typeof bizDraw==='function') bizDraw(ctx,id,t);
    drawPerson(ctx,'player',d>.6?'walk'+(t*9|0)%4:'idle0',typeof lodgeLook==='function'?lodgeLook():null,me.x,me.y,me.face); });
  const spots=[{id:'bj',x:18,y:150,w:60,h:36,label:'Blackjack',at:[48,196]},{id:'tour',x:114,y:132,w:60,h:54,label:'Tournaments',at:[144,196]},{id:'bar',x:110,y:48,w:74,h:44,label:'Bar',at:[146,128]}]
    .concat(typeof bizControls==='function'&&bizControls(id)?[{id:'office',x:6,y:240,w:44,h:44,label:'Owner’s office',at:[40,280]}]:[]).concat(reg.map(p=>({id:'reg:'+p.id,x:p.x-9,y:p.y-PERSON_H-10,w:18,h:PERSON_H+12,label:'',at:[p.x+12,p.y]})));
  spots.forEach(s=>{ const b=document.createElement('button'); b.className='gs-safe-hot'; if(s.label){
      const name=document.createElement('span');name.textContent=s.label;b.appendChild(name);
    }else b.setAttribute('aria-label',RGC[s.id.slice(4)].name);
    b.dataset.cas=s.id; b.style.cssText='left:'+s.x/PW*100+'%;top:'+s.y/PH*100+'%;width:'+s.w/PW*100+'%;height:'+s.h/PH*100+'%'; host.appendChild(b); });
  c.addEventListener('click',ev=>{ const r=c.getBoundingClientRect(), px=(ev.clientX-r.left)/r.width*PW, py=(ev.clientY-r.top)/r.height*PH; if(py>294&&px>70&&px<122){ casLeave(); return; } if(py>=124) walk(px,py); });
  el.addEventListener('click',ev=>{ const b=ev.target.closest('[data-cas]'); if(!b) return; const a=b.dataset.cas; if(a==='exit') return casLeave(); const s=spots.find(z=>z.id===a); if(!s) return; walk(...s.at,()=>casUse(a,id)); });
  CAS.ui={el,loop}; loop.start(); }
function casUse(a,id){ const V=CAS_VENUE[id], C=btCasino();
  if(a==='bj'){ casToTable(id); return; }
  if(a==='bar'){ const line=CAS_BAR[id]; toast('🍸 “'+line+'”','gold'); if(id==='boathouse'){ C.pw.cellar=1; C.found.cellar=C.found.cellar||0; } if(id==='cellar'&&typeof opsUnlock==='function') setTimeout(opsUnlock,1800); save(); return; }
  if(a==='tour'){ const opts=Object.entries(BT_FMT).filter(([k])=>k!=='champ'||V.tier>=3).map(([k,F])=>{ const b=id==='lodge'&&k==='quick'&&C.freeroll!==dayKey()?0:Math.round(btBuyin(k,V.mul)*(typeof bizEvent==='function'&&bizEvent(id)?.5:1));
      return '<button class="btn '+(k==='standard'?'gold':'')+' wide" data-a="casTour" data-v="'+id+'" data-f="'+k+'" '+(b>S.bank?'disabled':'')+'>'+F.name+' · '+(F.final?'heat + final table':F.seats+' players · '+F.hands+' hands')+' · '+(b?'buy-in '+k$(b):'free roll')+'</button>'; }).join('');
    const T=C.tours[id], pres=casPresent(id);
    modal('<div class="fgm-k">🏆 '+esc(V.name)+' tournaments</div><p class="muted" style="text-align:center">Everyone starts with 1,000 chips. Most chips after the last hand wins.'+(pres.length?'<br>At the table tonight: '+pres.map(p=>esc(RGC[p].name)).join(', '):'')+(T?'<br>Your record here: '+T.played+' played · '+T.wins+' won · best '+T.best:'')+'</p><div class="fgm-row" style="flex-direction:column;gap:8px">'+opts+'</div>'); return; }
  if(a==='office'&&typeof bizOffice==='function'){ bizOffice(id); return; }
  if(a.startsWith('reg:')){ const rid=a.slice(4); toast(RGC[rid].name+': “'+rgLine(rid)+'”','gold'); rgAdj(rid,{f:1}); } }
ACT.casTour=el=>{ closeModal(); const id=el.dataset.v; CAS.ui&&CAS.ui.loop.stop(); btStart(id,el.dataset.f,casPresent(id)); };
function casInteriorResume(){ if(CAS.ui&&CAS.ui.el.isConnected) CAS.ui.loop.start(); }
function casLeave(){ const u=CAS.ui; if(u){ u.loop.stop(); u.el.remove(); } CAS.ui=null; CAS.inside=null; grResume(); }

/* ---------- the real blackjack table at a venue (reputation from real play) ---------- */
function casToTable(id){ const u=CAS.ui; if(u){ u.loop.stop(); u.el.remove(); } CAS.ui=null; const C=btCasino(); C.at=id; save();
  closeGrounds(); S.mode='casino'; S.ctab='blackjack'; if(typeof LODGE!=='undefined') LODGE.from=true; save(); if(typeof lodgeActive==='function'&&lodgeActive()) lodgeHide(); scrollTo(0,0); render(); casAway(); }
fgOn('blackjack',d=>{ const C=btCasino(); if(!C.at||S.mode!=='casino') return; if(C.at!=='lodge') casRep(.3+(d.wins?.2:0)*CAS_VENUE[C.at].tier); else casRep(.1); });
function casAway(){ let el=document.getElementById('casAway'); const C=S.casino; if(!C||!C.at||(GR&&GR.open)||S.mode!=='casino'||(RG.act&&RG.act.g==='cards')){ if(el) el.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='casAway'; el.className='opening-away cas-away'; document.body.appendChild(el);
    el.onclick=e=>{ const b=e.target.dataset.casaway; if(!b) return; const id=S.casino.at; S.casino.at=null; save(); el.remove(); if(b==='back'){ openGrounds(); casInterior(id); } }; }
  el.innerHTML='<small>'+esc(CAS_VENUE[C.at].name.toUpperCase())+' · '+esc(CAS_VENUE[C.at].label.toUpperCase())+'</small><b>Rep: '+esc(casRepLabel(C.rep))+' ('+Math.floor(C.rep)+')</b><button data-casaway="back">Back inside</button><button data-casaway="x" aria-label="Done">×</button>'; }
if(typeof render==='function'){ const _renderCas=render; render=function(){ _renderCas.apply(this,arguments); casAway(); }; }

/* ---------- phone: discovery record ---------- */
function casRecordHTML(){ const C=btCasino(), ids=Object.keys(CAS_VENUE), found=ids.filter(id=>C.found[id]||id==='lodge'), hidden=ids.length-found.length;
  return '<div class="cas-rep"><b>Casino reputation</b><span>'+esc(casRepLabel(C.rep))+' · '+Math.floor(C.rep)+'/100</span><u><i style="width:'+C.rep+'%"></i></u><small>Separate from personal relationships · earned at tables and tournaments</small></div>'
    +'<div class="rg-list">'+found.map(id=>{ const V=CAS_VENUE[id], T=C.tours[id], mem=C.mem[id]||id==='lodge', pres=casPresent(id).map(p=>RGC[p].name);
      return '<div class="rg-card" style="--t:'+V.pal[2]+'"><div><b>'+esc(V.name)+'</b> <small>'+esc(V.label)+'</small><em>'+(mem?'Member':'No access yet')+'</em></div>'
        +'<p>'+(T?'Tournaments '+T.played+' · wins '+T.wins+' · best finish '+T.best:'No tournaments yet')+'</p>'+(pres.length?'<p class="rg-where">Here tonight: '+esc(pres.join(', '))+'</p>':'')+'</div>'; }).join('')
    +(hidden?'<p class="muted" style="text-align:center">'+hidden+' more establishment'+(hidden>1?'s':'')+' out there. Listen at the bars.</p>':'')+'</div>'
    +(C.trophies.length?'<p class="muted" style="text-align:center">🏆 '+C.trophies.length+' tournament win'+(C.trophies.length>1?'s':'')+'</p>':''); }
phoneTab('casinos','Casinos',casRecordHTML);
