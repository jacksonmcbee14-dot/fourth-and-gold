// 🏆 Blackjack tournaments (spec 12): everyone starts with equal tournament chips and plays a fixed number of hands
// against the SAME dealer hand. Same rules as the lodge table (6-deck shoe from newDeck, hv(), blackjack pays 3:2,
// dealer stands on all 17s) — nothing is weighted. Your real money is only the buy-in; prizes come from the pool.
//   Quick: 4 seats · 6 hands   Standard: 6 seats · 10 hands   Championship: heat (top 2 advance) + 8-hand final
// NPC opponents bet by personality and standings (trailing players press late, leaders protect) and play by skill.
const BT_FMT={quick:{name:'Quick',seats:4,hands:6,mul:1},standard:{name:'Standard',seats:6,hands:10,mul:2},champ:{name:'Championship',seats:6,hands:8,mul:4,final:true}};
const BT_START=1000, BT_MIN=25;
const BT_PATRONS=['Lady Ashworth','Ferris','Dunmore','Pip Calloway','Señora Vey','Halloran','Bix','Marguerite','Old Tom','Ivo Sand','Rourke','Delphine'];
let BT=null;
function btCasino(){ S.casino=S.casino||{}; const C=S.casino; for(const k of ['found','mem','pw','tours']) C[k]=C[k]||{}; C.rep=C.rep||0; C.trophies=C.trophies||[]; return C; }
function btBuyin(fmt,venueMul){ return nice(Math.min(cashNow()*.05,Math.max(10000,cashNow()*.003*BT_FMT[fmt].mul*(venueMul||1)))); }
// If the page closed mid-tournament, refund the buy-in (never lose player money to an interruption).
setTimeout(()=>{ const C=S.casino; if(C&&C.tlive){ setBank(C.tlive.buyin); toast('🏆 Unfinished tournament — buy-in of '+k$(C.tlive.buyin)+' refunded','gold'); delete C.tlive; save(); } },1500);

function btSeat(o){ return Object.assign({stack:BT_START,bet:0,cards:[],res:'',out:false,dbl:false,skill:.5,aggr:.5,tint:'#e8d8b0'},o); }
// opponents: regulars who are in the room first, then house patrons (stronger in higher venues)
function btField(n,present,tier){ const seats=[btSeat({id:'me',name:'You',me:true,tint:'#ffd84a'})];
  for(const id of present){ if(seats.length>=n) break; const C=RGC[id]; seats.push(btSeat({id,name:C.name,skill:rgSkill(id,'cards'),aggr:C.tr.comp,tint:C.tint,reg:true})); }
  const pool=BT_PATRONS.slice().sort(()=>Math.random()-.5); let i=0;
  while(seats.length<n){ seats.push(btSeat({id:'p'+i,name:pool[i],skill:Math.min(.85,.32+tier*.09+Math.random()*.22),aggr:Math.random(),tint:['#c8d0e0','#e0c8b0','#b0e0c8','#e0b0c0'][i%4]})); i++; }
  return seats; }
function btStart(venue,fmt,present){ const C=btCasino(), V=CAS_VENUE[venue], F=BT_FMT[fmt], buyin=venue==='lodge'&&fmt==='quick'&&C.freeroll!==dayKey()?0:btBuyin(fmt,V.mul);
  if(buyin>S.bank){ toast('Not enough cash for the '+k$(buyin)+' buy-in','gold'); return; }
  if(buyin){ setBank(-buyin); C.tlive={buyin,venue,fmt}; } else C.freeroll=dayKey(); save();
  BT={venue,fmt,F,buyin,pool:buyin*(F.final?12:F.seats),stage:F.final?'heat':'main',hand:0,hands:F.hands,seats:btField(F.seats,present||[],V.tier),dealer:[],shoe:newDeck(6),phase:'bet',myBet:Math.max(BT_MIN,50),msg:'Place your bet.',present:present||[]};
  btDom(); btRender(); }
function btDraw(){ if(BT.shoe.length<40) BT.shoe=newDeck(6); return BT.shoe.pop(); }
const btLive=()=>BT.seats.filter(s=>!s.out);

/* ---------- NPC behaviour ---------- */
function btNpcBet(s){ const left=BT.hands-BT.hand, others=btLive().filter(o=>o!==s), top=Math.max(...others.map(o=>o.stack),0);
  let b=s.stack*(.05+.13*s.aggr)*(.7+Math.random()*.6);
  if(left<=2){ if(s.stack<=top) b=Math.min(s.stack,top-s.stack+BT_MIN+s.aggr*150); else if(s.stack-top>top*.25||left===1) b=BT_MIN+(s.aggr>.7?50:0); }
  return Math.max(BT_MIN,Math.min(s.stack,Math.round(b/25)*25)); }
function btNpcMove(s,up){ const v=hv(s.cards), u=cv(up), two=s.cards.length===2, canD=two&&s.stack>=s.bet;
  if(s.skill<.55) return v.t>=(s.skill<.42?15:16)?'S':'H';
  if(v.soft){ if(two&&canD&&((v.t===17&&u>=3&&u<=6)||(v.t>=13&&v.t<=16&&u>=5&&u<=6))) return 'D'; if(v.t>=19||(v.t===18&&u<=8)) return 'S'; return 'H'; }
  if(v.t===11&&canD) return 'D'; if(v.t===10&&u<=9&&canD) return 'D'; if(v.t===9&&u>=3&&u<=6&&canD) return 'D';
  if(v.t>=17) return 'S'; if(v.t>=13) return u<=6?'S':'H'; if(v.t===12) return u>=4&&u<=6?'S':'H'; return 'H'; }

/* ---------- the hand ---------- */
function btDeal(){ const me=BT.seats[0]; if(BT.phase!=='bet') return; if(!me.out){ me.bet=Math.max(BT_MIN,Math.min(me.stack,BT.myBet)); }
  for(const s of btLive()){ if(!s.me) s.bet=btNpcBet(s); s.prev=s.stack; s.stack-=s.bet; s.cards=[btDraw(),btDraw()]; s.res=''; s.dbl=false; s.done=false; }
  BT.dealer=[btDraw(),btDraw()]; BT.hand++; tone(520,.04,'square',.03);
  const dBJ=hv(BT.dealer).t===21; if(dBJ){ BT.phase='dealer'; btRender(); setTimeout(btSettle,700); return; }
  for(const s of btLive()) if(hv(s.cards).t===21) s.done=true;
  BT.phase=me.out||me.done?'npc':'play'; BT.msg=me.out?'You’re out — watching.':me.done?'Blackjack!':'Your move.'; btRender(); if(BT.phase==='npc') btNpcs(); }
function btAct(a){ const me=BT.seats[0]; if(BT.phase!=='play') return;
  if(a==='D'&&me.cards.length===2&&me.stack>=me.bet){ me.stack-=me.bet; me.bet*=2; me.dbl=true; me.cards.push(btDraw()); me.done=true; }
  else if(a==='H'){ me.cards.push(btDraw()); if(hv(me.cards).t>=21) me.done=true; } else me.done=true;
  tone(600,.03,'square',.02); if(me.done){ BT.phase='npc'; btRender(); btNpcs(); } else btRender(); }
// opponents act one at a time so you can watch them play
function btNpcs(){ const up=BT.dealer[0], q=btLive().filter(s=>!s.me&&!s.done);
  const step=()=>{ if(!BT) return; const s=q[0]; if(!s){ BT.phase='dealer'; btRender(); setTimeout(btDealer,500); return; }
    const m=btNpcMove(s,up); if(m==='D'){ s.stack-=s.bet; s.bet*=2; s.dbl=true; s.cards.push(btDraw()); s.done=true; } else if(m==='H'){ s.cards.push(btDraw()); if(hv(s.cards).t>=21) s.done=true; } else s.done=true;
    if(s.done) q.shift(); btRender(); setTimeout(step,s.done?260:380); };
  setTimeout(step,300); }
function btDealer(){ if(!BT) return; const anyLive=btLive().some(s=>hv(s.cards).t<=21&&!(s.cards.length===2&&hv(s.cards).t===21));
  const go=()=>{ if(!BT) return; if(anyLive&&hv(BT.dealer).t<17){ BT.dealer.push(btDraw()); btRender(); setTimeout(go,450); } else btSettle(); }; go(); }
function btSettle(){ const d=hv(BT.dealer).t, dBJ=BT.dealer.length===2&&d===21;
  for(const s of btLive()){ const p=hv(s.cards).t, pBJ=s.cards.length===2&&p===21; let r=0;
    if(pBJ&&!dBJ){ r=s.bet*2.5; s.res='BJ'; } else if(dBJ&&!pBJ){ s.res='Lose'; } else if(pBJ&&dBJ){ r=s.bet; s.res='Push'; }
    else if(p>21){ s.res='Bust'; } else if(d>21||p>d){ r=s.bet*2; s.res='Win'; } else if(p===d){ r=s.bet; s.res='Push'; } else s.res='Lose';
    s.stack+=Math.floor(r); s.last=s.res; if(s.stack<BT_MIN){ s.out=true; s.outAt=BT.hand; s.outFrom=s.prev; } }
  const me=BT.seats[0]; BT.msg=!me.res?'':me.res==='Win'||me.res==='BJ'?'You win the hand.':me.res==='Push'?'Push.':me.out?'You’re out of chips.':'Dealer takes it.';
  const over=BT.hand>=BT.hands||btLive().length<=1;
  BT.phase=over?'end':'between'; btRender(); }
function btNext(){ if(BT.phase!=='between') return; for(const s of BT.seats){ s.cards=[]; s.res=''; s.bet=0; } BT.dealer=[]; BT.phase='bet';
  const me=BT.seats[0]; BT.myBet=Math.min(Math.max(BT_MIN,BT.myBet),Math.max(BT_MIN,me.stack)); BT.msg=BT.hands-BT.hand===1?'Final hand — bet to win.':'Place your bet.';
  btRender(); if(me.out){ setTimeout(btDeal,500); } }
const btRank=()=>BT.seats.slice().sort((a,b)=>b.stack-a.stack||(b.outAt||99)-(a.outAt||99)||(b.outFrom||0)-(a.outFrom||0)||(a.me?1:0)-(b.me?1:0));

/* ---------- finishing: heats, finals, prizes, records ---------- */
function btEnd(){ const rank=btRank(), meI=rank.findIndex(s=>s.me);
  if(BT.stage==='heat'){ if(meI<=1){ // you advance: final table = top two here + four heat winners from the other tables
      const fin=rank.slice(0,2).map(s=>btSeat({id:s.id,name:s.name,me:s.me,skill:s.skill,aggr:s.aggr,tint:s.tint,reg:s.reg}));
      const used=new Set(fin.map(s=>s.name)), pool=BT_PATRONS.filter(n=>!used.has(n)).sort(()=>Math.random()-.5);
      for(let i=0;fin.length<6;i++) fin.push(btSeat({id:'f'+i,name:pool[i],skill:.6+Math.random()*.25,aggr:Math.random(),tint:'#d8c8f0'}));
      fin.sort((a,b)=>(b.me?1:0)-(a.me?1:0)); BT.seats=fin; BT.stage='final'; BT.hand=0; BT.hands=8; BT.dealer=[]; BT.phase='bet'; BT.msg='Final table. Everyone starts level.'; btRender(); return; }
    return btPay(6+meI-1,rank); }      // knocked out in the heat: places 7–10
  btPay(meI+1,rank); }
function btPay(place,rank){ const C=btCasino(), V=CAS_VENUE[BT.venue], share={1:.5,2:.3,3:.2}[place]||0, prize=Math.round(BT.pool*share);
  if(prize) setBank(prize); delete C.tlive;
  const T=C.tours[BT.venue]=C.tours[BT.venue]||{played:0,wins:0,best:99,cash:0}; T.played++; T.best=Math.min(T.best,place); T.cash+=prize; if(place===1) T.wins++;
  const repGain=(place===1?12:place===2?7:place===3?4:1)*(BT.F.mul>1?1.5:1)*(V.tier>=2?1.3:1); casRep(repGain,true);
  if(place===1){ C.trophies.push({v:BT.venue,f:BT.fmt,at:Date.now()}); if(BT.venue==='gilt'&&BT.fmt==='champ'&&!C.found.midnight){ C.found.midnight=1; C.mem.midnight=1; setTimeout(()=>toast('🃏 A black card slides into your pocket. Someone noticed.','gold'),1200); } }
  // regulars at the table remember how it went
  const myStack=BT.seats.find(s=>s.me)?.stack??0;
  for(const s of BT.seats.filter(s=>s.reg)){ const theirs=rank.findIndex(o=>o===s), mine=place-1, res=Math.sign(theirs-mine); rgH2H(s.id,'cards',res);
    if(res>0){ rgAdj(s.id,{r:5,v:RGC[s.id].tr.comp>.5?6:1}); rgRemember(s.id,'youWon','The '+BT.F.name.toLowerCase()+' tournament at '+V.name); } else { rgAdj(s.id,{f:2}); rgRemember(s.id,'theyWon','The '+BT.F.name.toLowerCase()+' tournament at '+V.name); } }
  fgEmit('tourney',{venue:BT.venue,fmt:BT.fmt,place,field:BT.seats.length,prize}); save();
  BT.result={place,prize,rep:Math.round(repGain)}; BT.phase='done'; btRender(); try{ if(place===1) fx.confetti(120); }catch(e){} }
function btClose(){ if(BT&&BT.phase!=='done'&&BT.phase!=='end'){ if(!confirm('Leave the tournament? You forfeit your buy-in.')) return; const C=btCasino(); delete C.tlive; save(); }
  document.querySelector('.bt')?.remove(); BT=null; if(typeof casInteriorResume==='function') casInteriorResume(); }

/* ---------- UI ---------- */
function btDom(){ document.querySelector('.bt')?.remove(); const el=document.createElement('div'); el.className='bt'; document.body.appendChild(el);
  el.onclick=e=>{ const b=e.target.closest('[data-bt]'); if(!b) return; const a=b.dataset.bt, me=BT&&BT.seats[0];
    if(a==='x') btClose(); else if(a==='deal') btDeal(); else if(a==='next') btNext(); else if(a==='end') btEnd(); else if(a==='done') btClose();
    else if(a==='bet'){ const v=b.dataset.v; BT.myBet=v==='all'?me.stack:Math.max(BT_MIN,Math.min(me.stack,BT.myBet+(+v))); btRender(); }
    else if(a==='clr'){ BT.myBet=BT_MIN; btRender(); } else btAct(a); }; }
function btRender(){ const el=document.querySelector('.bt'); if(!el||!BT) return; const V=CAS_VENUE[BT.venue], me=BT.seats[0], rank=btRank(), lead=rank[0];
  const seat=s=>{ const v=s.cards.length?hv(s.cards).t:''; return '<div class="bt-seat'+(s.me?' me':'')+(s.out?' out':'')+'" style="--t:'+s.tint+'"><b>'+esc(s.name)+'</b><span>'+s.stack.toLocaleString()+(s.bet?' · bet '+s.bet:'')+'</span>'
    +'<div class="bt-cards">'+s.cards.map(c=>cardHTML(c,{cls:'mini'})).join('')+'</div><em>'+(s.res?({BJ:'Blackjack!',Win:'Win',Lose:'Lose',Bust:'Bust',Push:'Push'})[s.res]:v?(v>21?'Bust':v):s.out?'Out':'')+(s.dbl?' ×2':'')+'</em></div>'; };
  const hideHole=BT.phase==='play'||BT.phase==='npc';
  let ctl='';
  if(BT.phase==='bet') ctl=me.out?'<p>Out — the table plays on.</p>':'<div class="bt-bet"><span>Bet <b>'+BT.myBet+'</b> of '+me.stack+'</span>'+[25,50,100,250].map(v=>'<button data-bt="bet" data-v="'+v+'">+'+v+'</button>').join('')+'<button data-bt="bet" data-v="all">All in</button><button data-bt="clr">Min</button></div><button class="gold" data-bt="deal">Deal</button>';
  else if(BT.phase==='play') ctl='<button data-bt="H">Hit</button><button data-bt="S" class="gold">Stand</button>'+(me.cards.length===2&&me.stack>=me.bet?'<button data-bt="D">Double</button>':'');
  else if(BT.phase==='between') ctl='<button class="gold" data-bt="next">Next hand</button>';
  else if(BT.phase==='end') ctl='<button class="gold" data-bt="end">'+(BT.stage==='heat'?'Heat results':'Final standings')+'</button>';
  else if(BT.phase==='done') ctl='<button class="gold" data-bt="done">Leave the table</button>';
  el.innerHTML='<header><button data-bt="x" aria-label="Leave">←</button><div><small>'+esc(V.name.toUpperCase())+' · '+esc(BT.F.name.toUpperCase())+(BT.stage==='heat'?' · HEAT':BT.stage==='final'?' · FINAL TABLE':'')+'</small><b>Hand '+Math.min(BT.hand+(BT.phase==='bet'?1:0),BT.hands)+' of '+BT.hands+'</b></div><span>Pool '+k$(BT.pool)+'</span></header>'
    +'<ol class="bt-board">'+rank.map((s,i)=>'<li class="'+(s.me?'me':'')+(s.out?' out':'')+'"><i>'+(i+1)+'</i>'+esc(s.name)+'<b>'+s.stack.toLocaleString()+'</b></li>').join('')+'</ol>'
    +'<div class="bt-dealer"><small>Dealer'+(BT.dealer.length&&!hideHole?' · '+hv(BT.dealer).t:'')+'</small><div class="bt-cards">'+BT.dealer.map((c,i)=>cardHTML(c,i===1&&hideHole?{back:true}:{})).join('')+'</div></div>'
    +'<div class="bt-seats">'+BT.seats.map(seat).join('')+'</div>'
    +(BT.phase==='done'?'<div class="bt-result"><b>'+(BT.result.place===1?'🏆 Champion!':'Finished '+BT.result.place+(['st','nd','rd'][BT.result.place-1]||'th'))+'</b><span>'+(BT.result.prize?'Prize '+k$(BT.result.prize):'No prize this time')+' · casino rep +'+BT.result.rep+'</span></div>':'<p class="bt-msg">'+esc(BT.msg||'')+(lead&&!lead.me&&BT.hands-BT.hand<=2&&BT.phase==='bet'?' · '+esc(lead.name)+' leads by '+(lead.stack-me.stack):'')+'</p>')
    +'<div class="bt-ctl">'+ctl+'</div>'; }
