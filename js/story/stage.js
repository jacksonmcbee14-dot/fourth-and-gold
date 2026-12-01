// 🎬 Stage engine for playable story scenes in the Grounds. Spoiler-free: it knows about actors, movement,
// speech bubbles, cinematics, sight lines, markers and choices — chapter files (js/story/*) supply the content.
//   stActor(id,{look,name,x,y,speed})   a character standing in the world (pixel position, feet at y)
//   stPlace(a,tx,ty) / stGo(a,tx,ty,speed) / stWalk(a,…) → promise   move along real paths (wdPath)
//   stSay(a,text,ms) → promise           a short speech bubble over a character (tap skips)
//   stCine(async()=>{…})                 letterbox + input lock + camera follow for a short scripted beat
//   stFocus(a|null)                      point the camera at a character (or back at you)
//   stSees(guard,len,half)               is the player inside a guard's sight cone?
//   stChoice(prompt,[labels]) → promise index
// Story taps and draws reach this through js/story/gilded.js → openingWalk / openingDraw.
const STG={actors:new Map(),bubbles:[],focusA:null,marks:[],cones:[],talkTime:0,last:0};
function stReset(){ STG.actors.clear(); stBubblesClear(); STG.focusA=null; STG.marks=[]; STG.cones=[]; if(typeof GR!=='undefined'){ GR.focus=null; GR.lock=false; GR.el&&GR.el.classList.remove('st-cine'); if(GR.pet) GR.pet.chase=null; } }
function stActor(id,o){ const a=Object.assign({id,x:0,y:0,face:1,speed:70,path:[],walk:0,emote:null,emoteT:0,look:null,name:'',tag:2.5,hidden:false,carry:null},o||{}); STG.actors.set(id,a); return a; }
const stTile=a=>[Math.floor(a.x/16),Math.floor((a.y-1)/16)];
function stPlace(a,tx,ty){ const g=wdNearPass(tx,ty)||[tx,ty]; a.x=g[0]*16+8; a.y=g[1]*16+15; a.path=[]; }
function stGo(a,tx,ty,speed){ const [sx,sy]=stTile(a), g=wdNearPass(tx,ty); if(speed) a.speed=speed; if(!g) return false;
  if(sx===g[0]&&sy===g[1]){ a.path=[]; return true; } const p=wdPath(Math.max(0,sx),Math.max(0,sy),g[0],g[1]); a.path=p||[]; return !!p; }
const stWalk=(a,tx,ty,speed)=>new Promise(res=>{ stGo(a,tx,ty,speed); const t0=performance.now(); const chk=()=>{ if(!a.path.length||performance.now()-t0>20000) res(); else setTimeout(chk,60); }; chk(); });
function stStep(a,dt){ if(!a.path.length) return false; const [nx,ny]=a.path[0], gx=nx*16+8, gy=ny*16+15, dx=gx-a.x, dy=gy-a.y, d=Math.hypot(dx,dy), sp=a.speed*dt;
  if(d<=sp){ a.x=gx; a.y=gy; a.path.shift(); } else { a.x+=dx/d*sp; a.y+=dy/d*sp; } if(Math.abs(dx)>.3) a.face=dx<0?-1:1; a.dir=[dx/(d||1),dy/(d||1)]; a.walk+=dt; return true; }
const stEmote=(a,ch,ms)=>{ a.emote=ch; a.emoteT=(ms||1400)/1000; };
const stDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const stWait=ms=>new Promise(r=>setTimeout(r,ms));
function stFocus(a){ STG.focusA=a||null; if(!a&&typeof GR!=='undefined') GR.focus=null; }

/* ---------- speech bubbles (one or two short sentences, auto-advance, tap to skip) ---------- */
function stBubblesClear(){ STG.bubbles.forEach(b=>{ b.el.remove(); b.done(); }); STG.bubbles=[]; }
function stSay(a,text,ms){ return new Promise(done=>{ if(!GR.el) return done(); const el=document.createElement('div'); el.className='st-bub'+(a&&a.id==='me'?' me':''); el.innerHTML=(a&&a.name?'<b>'+esc(a.name)+'</b>':'')+esc(text);
  GR.el.appendChild(el); const life=(ms||Math.max(1500,900+text.length*42))/1000; STG.talkTime+=life; const b={a,el,t:life,done}; STG.bubbles.forEach(o=>{ if(o.a===a){ o.t=Math.min(o.t,.01); } }); STG.bubbles.push(b); }); }
function stSkip(){ const b=STG.bubbles.find(b=>b.t>.15); if(b){ b.t=.12; return true; } return false; }
function stBubblesTick(dt){ const sc=GR.sc;
  STG.bubbles=STG.bubbles.filter(b=>{ b.t-=dt; if(b.t<=0){ b.el.classList.add('out'); setTimeout(()=>b.el.remove(),180); b.done(); return false; }
    const a=b.a&&b.a.id==='me'?GR.me:b.a, x=a?(a.x-GR.cam[0])*sc:innerWidth/2, y=a?(a.y-PERSON_H-6-GR.cam[1])*sc:innerHeight*.3; b.el.style.left=Math.max(70,Math.min(innerWidth-70,x))+'px'; b.el.style.top=Math.max(80,y)+'px'; return true; }); }

/* ---------- cinematics: letterbox, input lock, camera on a character ---------- */
async function stCine(fn){ GR.lock=true; GR.joy=null; if(GR.me){ GR.me.path=[]; GR.me.arrive=null; } GR.el.classList.add('st-cine');
  try{ await fn(); } finally { GR.lock=false; stFocus(null); GR.el.classList.remove('st-cine'); } }
function stChoice(prompt,labels){ return new Promise(res=>{ const el=document.createElement('div'); el.className='st-choice'; el.innerHTML='<p>'+esc(prompt)+'</p>'+labels.map((l,i)=>'<button data-i="'+i+'">'+esc(l)+'</button>').join('');
  GR.el.appendChild(el); el.onclick=e=>{ const i=e.target.dataset.i; if(i==null) return; el.remove(); tone(660,.05,'square',.03); res(+i); }; }); }

/* ---------- sight cones ---------- */
function stSees(g,len,half){ const m=GR.me, dx=m.x-g.x, dy=(m.y-6)-(g.y-6), d=Math.hypot(dx,dy); if(d>len) return 0; const f=g.look||g.dir||[g.face,0], fl=Math.hypot(f[0],f[1])||1;
  const cos=(dx*f[0]+dy*f[1])/((d||1)*fl); return cos>Math.cos(half)?1-d/len:0; }

/* ---------- per-frame update + draw (called from openingDraw while a chapter runs) ---------- */
function stUpdate(dt){ for(const a of STG.actors.values()){ stStep(a,dt); if(a.emoteT>0) a.emoteT-=dt; if(a.tag>0) a.tag-=dt; }
  if(STG.focusA) GR.focus=[STG.focusA.x,STG.focusA.y]; stBubblesTick(dt); }
function stDraw(ctx,t,cx,cy,VW,VH){
  for(const c of STG.cones){ const g=c.g, f=g.look||g.dir||[g.face,0], ang=Math.atan2(f[1],f[0]), x=g.x-cx, y=g.y-6-cy;
    ctx.fillStyle=c.alert?'rgba(255,80,60,.3)':'rgba(255,220,120,.22)'; ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,c.len,ang-c.half,ang+c.half); ctx.closePath(); ctx.fill(); }
  const list=[...STG.actors.values()].filter(a=>!a.hidden).sort((p,q)=>p.y-q.y);
  for(const a of list){ const X=Math.round(a.x-cx), Y=Math.round(a.y-cy); if(X<-20||Y<-30||X>VW+20||Y>VH+30) continue;
    if(a.pet&&typeof drawPet==='function'){ drawPet(ctx,a.pet,X,Y,a.face,t,a.path.length?(Math.floor(t*8)%2):0,1); continue; }
    if(a.horse&&typeof drawHorse==='function'){ drawHorse(ctx,a.horse,X,Y,a.path.length?(Math.floor(t*8)%2):0,1,a.silk||'#e0203a',t); continue; }
    ctx.fillStyle='rgba(0,0,0,.3)'; ctx.fillRect(X-5,Y-1,10,2);
    const fr=a.path.length?'walk'+((a.walk*8|0)%4):(Math.sin(t*.9+a.x)>.97?'idle1':'idle0');
    ctx.save(); ctx.translate(X,Y-PERSON_H); if(a.face<0) ctx.scale(-1,1); ctx.drawImage(personSprite('player',fr,a.look),-6,0); ctx.restore();
    if(a.carry){ ctx.fillStyle='#6b3f26'; ctx.fillRect(X+(a.face>0?4:-9),Y-10,6,5); ctx.fillStyle='#e9b864'; ctx.fillRect(X+(a.face>0?5:-8),Y-11,4,1); }
    if(a.emoteT>0&&a.emote){ ctx.fillStyle='#fff6dc'; ctx.fillRect(X-4,Y-PERSON_H-11,8,9); ctx.fillStyle='#1a1006'; ptext(ctx,a.emote,X-1,Y-PERSON_H-9,a.emote==='!'?'#e0203a':'#1a1006'); }
    if(a.name&&(a.tag>0||stDist(a,GR.me)<36)) ptext(ctx,a.name.toUpperCase(),X-ptextW(a.name)/2,Y-PERSON_H-(a.emoteT>0?19:8),a.tint||'#ffe9b0'); }
  // markers: on-screen box at the target, arrow at the screen edge when it's off-screen
  for(const mk of STG.marks){ const x=mk.x-cx, y=mk.y-cy, on=x>=4&&y>=4&&x<VW-4&&y<VH-4;
    if(on){ ctx.strokeStyle=mk.col||'#ffd84a'; ctx.globalAlpha=.6+.4*Math.sin(t*6); ctx.strokeRect(Math.round(x)-7,Math.round(y)-10,14,12); ctx.globalAlpha=1; }
    else { const ang=Math.atan2(y-VH/2,x-VW/2), ex=VW/2+Math.cos(ang)*(VW/2-10), ey=VH/2+Math.sin(ang)*(VH/2-26); ctx.save(); ctx.translate(Math.round(ex),Math.round(ey)); ctx.rotate(ang);
      ctx.fillStyle=mk.col||'#ffd84a'; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-5); ctx.lineTo(-4,5); ctx.fill(); ctx.restore(); } } }
