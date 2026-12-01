// 👆 Universal interaction engine for the Grounds. Anything physical (people, objects, equipment) registers a
// provider; tapping it walks you over and opens a small ring of contextual action chips anchored to it in the world.
//   ixRegister(fn)  fn(wx,wy) → {x,y,title,sub,actions:[{label,fn,gold,off}]} | null   (world pixels; feet at y)
//   ixOpen(target)  open the chips for a target now · ixClose()
// Providers are asked in registration order; story scenes (OPEN.run) keep their own tap handling.
const IX={providers:[],el:null,t:null};
// Is a scripted scene (campaign mission or an operation) currently in charge of the Grounds?
const grScene=()=>(typeof OPEN!=='undefined'&&!!OPEN.run)||(typeof OPS!=='undefined'&&!!OPS.run);
function ixRegister(fn){ IX.providers.push(fn); }
function ixClose(){ if(IX.el){ IX.el.remove(); IX.el=null; } IX.t=null; }
function ixOpen(t){ ixClose(); if(!GR.el||!t) return; const el=document.createElement('div'); el.className='ix-menu';
  el.innerHTML=(t.title?'<b>'+esc(t.title)+'</b>':'')+(t.sub?'<small>'+esc(t.sub)+'</small>':'')+'<div>'+t.actions.map((a,i)=>'<button data-ix="'+i+'" class="'+(a.gold?'gold':'')+'"'+(a.off?' disabled':'')+'>'+esc(a.label)+'</button>').join('')+'</div>';
  el.onclick=e=>{ const b=e.target.closest('[data-ix]'); if(!b) return; const A=t.actions[+b.dataset.ix]; ixClose(); tone(660,.04,'square',.03); A&&A.fn&&A.fn(); };
  GR.el.appendChild(el); IX.el=el; IX.t=t; ixTick(); }
function ixTick(){ if(!IX.el||!IX.t) return; const t=IX.t, src=t.follow||t, sc=GR.sc, x=(src.x-GR.cam[0])*sc, y=(src.y-PERSON_H-8-GR.cam[1])*sc;
  if(!GR.open||(GR.me&&Math.hypot(GR.me.x-src.x,GR.me.y-src.y)>70)) return ixClose();
  IX.el.style.left=Math.max(100,Math.min(innerWidth-100,x))+'px'; IX.el.style.top=Math.max(90,y)+'px'; }
function ixHit(wx,wy){ for(const p of IX.providers){ try{ const t=p(wx,wy); if(t) return t; }catch(e){ console.error('ix',e); } } return null; }
// Taps: in front of the Grounds' own handling (chests, buildings, walking), but never during a story scene.
if(typeof storyGroundTap==='function'){ const _sgtIX=storyGroundTap;
  storyGroundTap=function(tx,ty){ if(grScene()) return _sgtIX.apply(this,arguments);
    const t=ixHit(tx*16+8,ty*16+8); if(t){ const near=GR.me&&Math.hypot(GR.me.x-t.x,GR.me.y-t.y)<26;
      if(near) ixOpen(t); else { const g=[Math.floor(t.x/16),Math.floor((t.y-1)/16)]; wdWalkTo(g[0],g[1]+1,()=>ixOpen(t.refresh?t.refresh():t)); }
      tone(660,.04,'square',.03); return true; }
    ixClose(); return _sgtIX.apply(this,arguments); }; }
if(typeof closeGrounds==='function'){ const _cgIX=closeGrounds; closeGrounds=function(){ ixClose(); return _cgIX.apply(this,arguments); }; }
