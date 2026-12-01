// 🔔 Shared game events. Missions, careers, achievements and the activity director listen to the REAL games
// through these instead of re-implementing them. Each game keeps its own rules and odds; this only reports results.
//   blackjack → {bet, min, wins, losses, pushes, units}  (units: +1 win, +1.5 blackjack, −1 loss, scaled by doubles/splits)           (after every settled round, js/casino/blackjack.js)
//   golf      → {course, holes, total, rel, mission} (after a round's scorecard, js/golf/golf.js)
//   golfHole  → {hole, strokes, par, course, mission}  (after each hole, before the next one starts)
//   race      → {track, place, practice, field}  (after a horse race, js/lodge/horses.js)
//   hunt      → {marsh, hits, total, ratio}       (after a Dawn Flight round, js/lodge/hunt.js)
// Add new hooks here (one wrapper per game) and document them in docs/fourth-and-gold-expansion/ARCHITECTURE.md.
const FG_EV={};
function fgOn(type,fn){ (FG_EV[type]=FG_EV[type]||[]).push(fn); return ()=>{ FG_EV[type]=(FG_EV[type]||[]).filter(f=>f!==fn); }; }
function fgEmit(type,data){ for(const fn of (FG_EV[type]||[]).slice()){ try{ fn(data); }catch(e){ console.error('fgEmit '+type,e); } } }

if(typeof bjSettle==='function'){ const _bjSettleEv=bjSettle;
  bjSettle=function(){ const r=_bjSettleEv.apply(this,arguments);
    try{ const res=(BJ.hands||[]).map(h=>h.res||''), base=Math.min(...(BJ.hands||[]).map(h=>h.bet||1)), U={Blackjack:1.5,Win:1,Push:0,Lose:-1,Bust:-1,'Dealer BJ':-1};
      const units=(BJ.hands||[]).reduce((t,h)=>t+(U[h.res]||0)*(h.bet||base)/base,0); fgEmit('blackjack',{units,bet:(BJ.hands||[]).reduce((t,h)=>t+(h.bet||0),0),min:typeof tableMin==='function'?tableMin():1000,wins:res.filter(x=>x==='Win'||x==='Blackjack').length,losses:res.filter(x=>x==='Lose'||x==='Bust'||x==='Dealer BJ').length,pushes:res.filter(x=>x==='Push').length}); }catch(e){}
    return r; }; }
if(typeof golfFinish==='function'){ const _golfFinishEv=golfFinish;
  golfFinish=async function(){ const r=await _golfFinishEv.apply(this,arguments);
    try{ const tot=golfTotal(), par=roundPar(); fgEmit('golf',{course:GOLF.o.course,holes:GH().length,total:tot,rel:tot-par,mission:!!GOLF.o.mission}); }catch(e){}
    return r; }; }
if(typeof hrFinish==='function'){ const _hrFinishEv=hrFinish;
  hrFinish=function(R){ const r=_hrFinishEv.apply(this,arguments);
    try{ const order=R.finish.concat(R.field.filter(f=>!f.done).sort((a,b)=>b.pos-a.pos)); fgEmit('race',{track:R.track,place:order.findIndex(f=>f.me)+1,practice:!!R.practice,field:R.field.length}); }catch(e){}
    return r; }; }
if(typeof huEnd==='function'){ const _huEndEv=huEnd;
  huEnd=function(g){ const r=_huEndEv.apply(this,arguments);
    try{ fgEmit('hunt',{marsh:HUNT.m,hits:g.hits,total:g.total,ratio:g.total?g.hits/g.total:0}); }catch(e){}
    return r; }; }
if(typeof golfHoleDone==='function'){ const _golfHoleDoneEv=golfHoleDone;
  golfHoleDone=function(){ try{ fgEmit('golfHole',{hole:GOLF.h,strokes:GOLF.strokes,par:GOLF.H.par,course:GOLF.o.course,mission:!!GOLF.o.mission}); }catch(e){}
    return _golfHoleDoneEv.apply(this,arguments); }; }
