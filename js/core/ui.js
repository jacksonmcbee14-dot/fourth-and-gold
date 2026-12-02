// 🎨 Shared visual components (see docs/fourth-and-gold-expansion/VISUAL_DESIGN_SYSTEM.md).
// Everything here draws with the existing pixel engine (personSprite / drawPerson / rect / ptext, 16 px tiles,
// PERSON_H-tall people) and the casino tokens in css/01-base.css (--gold, --felt, --serif …). Use these instead of
// inventing per-feature styles.
//   uiSprite(look,who,frame)          → cached data-URL of a character sprite (render with class "px-spr")
//   uiPaintVenue(ctx,id,w,h,t)        → back wall + props + lighting for a casino venue (shared by interiors & tables)
//   uiChipStack(amount,unit)          → pixel chip stack HTML sized by amount
//   uiEmote(el,ch)                    → pop a pixel emote bubble above an element
//   uiPodium(host,places,opts)        → victory/defeat event: top-three podium with the real characters
const UI_SPR={};
function uiSprite(look,who,frame){ const k=(who||'player')+(frame||'idle0')+JSON.stringify(look||{}); if(UI_SPR[k]) return UI_SPR[k];
  const s=personSprite(who||'player',frame||'idle0',look||null), c=document.createElement('canvas'); c.width=s.width; c.height=s.height; c.getContext('2d').drawImage(s,0,0); return UI_SPR[k]=c.toDataURL(); }

/* ---------- venue walls: one painter, five atmospheres ---------- */
const UI_VENUE_ART={
  lodge:{wall:['#3a1a14','#2e140f'],trim:'#c8a45c',prop:'fire'},
  boathouse:{wall:['#24405c','#1c3450'],trim:'#e8e0c8',prop:'windows'},
  cellar:{wall:['#3a2a22','#2a1e18'],trim:'#b0702a',prop:'barrels'},
  gilt:{wall:['#efe6d4','#ddd0b8'],trim:'#d4a83a',prop:'columns'},
  midnight:{wall:['#16112a','#0e0a1c'],trim:'#b06aff',prop:'neon'}};
function uiPaintVenue(x,id,w,h,t){ const A=UI_VENUE_ART[id]||UI_VENUE_ART.lodge, R=(a,b,c,d,col)=>rect(x,a,b,c,d,col), fl=k=>.75+.25*Math.sin(t*7+k*1.7)*Math.sin(t*3.1+k);
  if(Clubrooms.has(id)){ x.drawImage(Clubrooms.plate(id),0,0,192,120,0,0,w,h); return; }
  if(id==='lodge'){ x.drawImage(Fireside.gallery(),0,0,w,h); return; }
  for(let yy=0;yy<h;yy+=4) R(0,yy,w,4,yy%8?A.wall[0]:A.wall[1]);
  if(id==='cellar') for(let yy=0;yy<h-10;yy+=6) for(let xx=(yy/6)%2*6;xx<w;xx+=12){ R(xx,yy,11,5,'#4a3426'); R(xx,yy,11,1,'#5a4232'); }
  if(id==='gilt') for(const cx of [14,w-22]){ R(cx,0,8,h,'#f8f2e6'); R(cx+1,0,1,h,'#ffffff'); R(cx+6,0,2,h,'#cfc2a8'); R(cx-2,4,12,3,A.trim); }
  if(id==='midnight'){ for(let k=0;k<14;k++){ const sx=(k*37)%w, sy=(k*17)%(h-20); R(sx,sy,1,1,Math.sin(t*2+k)>.2?'#e0c0ff':'#5a3a8a'); } x.globalAlpha=.55+.45*Math.sin(t*4); R(0,h-16,w,1,A.trim); R(0,6,w,1,'#6af0ff'); x.globalAlpha=1; }
  if(A.prop==='fire'){ const fx=w-46; R(fx,h-34,34,26,'#5a4a40'); R(fx+4,h-30,26,22,'#1a0e08'); for(let k=0;k<6;k++){ const f=fl(k); R(fx+7+k*4,h-10-Math.round(10*f),3,Math.round(10*f),k%2?'#ffb040':'#ff7020'); } R(fx-2,h-36,38,3,A.trim);
    x.globalAlpha=.10+.05*Math.sin(t*5); R(fx-20,h-50,74,50,'#ffb060'); x.globalAlpha=1; }
  if(A.prop==='windows') for(const wx of [10,w-34]){ R(wx,8,24,22,'#e8e0c8'); R(wx+2,10,20,18,'#1a3a5a'); R(wx+2,19,20,9,'#2a5a80'); R(wx+11,10,1,18,'#e8e0c8'); R(wx+2,18,20,1,'#e8e0c8'); if(Math.sin(t*1.5+wx)>.7) R(wx+5,24,4,1,'#cfe8ff'); }
  if(A.prop==='barrels') for(const bx of [6,w-30]){ for(let k=0;k<2;k++){ R(bx+k*12,h-26,11,16,'#6a4424'); R(bx+k*12,h-22,11,1,'#3a2414'); R(bx+k*12,h-15,11,1,'#3a2414'); } R(bx+8,h-34,2,6,'#e8d8b0'); R(bx+8,h-37,2,3,fl(bx)>.85?'#ffe080':'#ffb040'); }
  // shared: wall sconces, trim rail, a bar shelf with bottles
  for(const sx of [w*.28,w*.72]){ const f=fl(sx); R(sx-1,6,2,6,A.trim); R(sx-3,4,6,3,'#ffe9b0'); x.globalAlpha=.16*f; R(sx-14,0,28,26,'#ffe0a0'); x.globalAlpha=1; }
  if(id!=='gilt'){ R(w/2-30,10,60,2,A.trim); for(let k=0;k<9;k++) R(w/2-26+k*6,4,3,6,['#6ac0e0','#e0a040','#c04a4a','#9ad070'][k%4]); }
  else { for(let k=0;k<7;k++){ R(w/2-12+k*4,2,1,6+(k%3)*2,'#bff6ff'); R(w/2-12+k*4,8+(k%3)*2,1,1,'#ffffff'); } R(w/2-14,0,30,2,A.trim); }
  R(0,h-8,w,2,A.trim); R(0,h-6,w,6,'rgba(0,0,0,.35)'); }

/* ---------- chips, emotes ---------- */
function uiChipStack(n,unit){ const k=Math.max(0,Math.min(9,Math.round(Math.log2(Math.max(1,n/(unit||100)))+1))), cols=['#c8a45c','#7d1f2a','#1a4232','#2a3a6a'];
  return '<i class="ui-stack" aria-hidden="true">'+Array.from({length:k},(_,i)=>'<b style="--c:'+cols[i%4]+';--i:'+i+'"></b>').join('')+'</i>'; }
function uiEmote(el,ch){ if(!el) return; const e=document.createElement('i'); e.className='ui-emote'+(ch==='✗'||ch==='…'?' bad':''); e.textContent=ch; el.appendChild(e); setTimeout(()=>e.remove(),1500); }

/* ---------- podium: wins and losses as events, with the actual characters ---------- */
function uiPodium(host,places,o){ o=o||{}; const el=document.createElement('div'); el.className='ui-podium'+(o.win?' win':''); const cv=document.createElement('canvas'); cv.width=192; cv.height=112; el.appendChild(cv);
  el.insertAdjacentHTML('beforeend','<div class="ui-podium-t"><small>'+esc(o.kicker||'')+'</small><b>'+esc(o.title||'')+'</b><span>'+esc(o.sub||'')+'</span></div>'); host.appendChild(el);
  const x=cv.getContext('2d'); x.imageSmoothingEnabled=false; const steps=[[96,70,1],[60,80,2],[132,86,3]], t0=performance.now();
  const loop=()=>{ if(!el.isConnected) return; const t=(performance.now()-t0)/1000; x.clearRect(0,0,192,112); uiPaintVenue(x,o.venue||'lodge',192,112,t);
    x.globalAlpha=.22; x.fillStyle='#ffe9b0'; x.beginPath(); x.moveTo(84,0); x.lineTo(108,0); x.lineTo(124,96); x.lineTo(68,96); x.fill(); x.globalAlpha=1;
    for(const [cx,top,n] of steps){ const p=places[n-1]; rect(x,cx-16,top,32,112-top,n===1?'#c8a45c':n===2?'#9aa4b0':'#a0683a'); rect(x,cx-16,top,32,2,'#ffffff55'); ptext(x,String(n),cx-2,top+6,'#1e140b');
      if(p){ const hop=n===1?Math.abs(Math.sin(t*5))*3:0; drawPerson(x,'player',n===1&&Math.sin(t*5)>0?'idle1':'idle0',p.look||null,cx,top-hop,n===2?1:-1);
        if(p.me){ rect(x,cx-1,top-PERSON_H-8,2,3,'#ffd84a'); } } }
    if(o.win&&places[0]){ rect(x,92,24,8,6,'#ffd84a'); rect(x,94,30,4,3,'#ffd84a'); rect(x,93,33,6,2,'#c8a45c'); rect(x,90,25,2,3,'#ffd84a'); rect(x,100,25,2,3,'#ffd84a'); }
    requestAnimationFrame(loop); }; loop(); return el; }
