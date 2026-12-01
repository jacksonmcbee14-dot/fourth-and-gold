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

function btSeat(o){ const s=Object.assign({stack:BT_START,bet:0,cards:[],res:'',out:false,dbl:false,skill:.5,aggr:.5,tint:'#e8d8b0'},o);
  if(!s.look) s.look=s.me?(typeof lodgeLook==='function'?lodgeLook():null):s.reg&&RGC[s.id]?RGC[s.id].look:btPatronLook(s.name); return s; }
function btPatronLook(name){ let h=0; for(const ch of String(name)) h=(h*31+ch.charCodeAt(0))>>>0; const p=a=>a[(h=(h*1103515245+12345)>>>0)%a.length];
  return {h:p(['#2a1a10','#d8c8a0','#6a3a1a','#1a1a1a','#a04a2a','#e8e0d0']),s:p(['#f0c8a0','#a86a48','#e0b090','#6a4030','#c89070']),c:p(['#3a3a6a','#6a1a2a','#2a5a3a','#5a4a2a','#1a1a1a','#6a5a8a','#8a6a2a']),C:'#1a1018',b:p(['#c8a45c','#e0e0e0','#e8c050'])}; }
// opponents: regulars who are in the room first, then house patrons (stronger in higher venues)
function btField(n,present,tier){ const seats=[btSeat({id:'me',name:'You',me:true,tint:'#ffd84a'})];
  for(const id of present){ if(seats.length>=n) break; const C=RGC[id]; seats.push(btSeat({id,name:C.name,skill:rgSkill(id,'cards'),aggr:C.tr.comp,tint:C.tint,reg:true})); }
  const pool=BT_PATRONS.slice().sort(()=>Math.random()-.5); let i=0;
  while(seats.length<n){ seats.push(btSeat({id:'p'+i,name:pool[i],skill:Math.min(.85,.32+tier*.09+Math.random()*.22),aggr:Math.random(),tint:['#c8d0e0','#e0c8b0','#b0e0c8','#e0b0c0'][i%4]})); i++; }
  return seats; }
function btStart(venue,fmt,present){ const C=btCasino(), V=CAS_VENUE[venue], F=BT_FMT[fmt], buyin=venue==='lodge'&&fmt==='quick'&&C.freeroll!==dayKey()?0:Math.round(btBuyin(fmt,V.mul)*(typeof bizEvent==='function'&&bizEvent(venue)?.5:1));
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
  BT.phase=over?'end':'between'; btRender(); btSettleFx(); if(BT.seats[0].res==='BJ'||BT.seats[0].res==='Win') tone(784,.06,'square',.03); }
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

/* ---------- presentation: a real table in a real room (shared components from js/core/ui.js) ---------- */
const BT_SLOTS=[['l','2%'],['r','2%'],['l','35%'],['r','35%'],['l','68%']];
function btDom(){ document.querySelector('.bt')?.remove(); const el=document.createElement('div'); el.className='bt bt-v-'+BT.venue; const V=CAS_VENUE[BT.venue];
  el.innerHTML='<div class="bt-room"><canvas width="192" height="64"></canvas><header><button data-bt="x" aria-label="Leave the table">‹</button><div><small></small><i class="bt-pips"></i></div><span class="bt-pool"></span></header></div>'
    +'<div class="felt bj-salon bt-felt"><div class="bt-tray">'+[25,50,100,250,500].map(v=>uiChipStack(v*8,25)).join('')+'</div><div class="bt-dealer"><div class="hand"></div><span class="htot"></span></div><div class="bt-ops"></div><p class="bt-msg"></p><div class="bt-me"></div></div><div class="bt-ctl"></div>';
  document.body.appendChild(el);
  el.onclick=e=>{ const b=e.target.closest('[data-bt]'); if(!b) return; const a=b.dataset.bt, me=BT&&BT.seats[0];
    if(a==='x') btClose(); else if(a==='deal') btDeal(); else if(a==='next') btNext(); else if(a==='end') btEnd(); else if(a==='done') btClose();
    else if(a==='bet'){ const v=b.dataset.v; BT.myBet=v==='all'?me.stack:Math.max(BT_MIN,Math.min(me.stack,BT.myBet+(+v))); tone(880,.03,'square',.02); btRender(); }
    else if(a==='clr'){ BT.myBet=BT_MIN; btRender(); } else btAct(a); };
  const cv=el.querySelector('.bt-room canvas'), x=cv.getContext('2d'); x.imageSmoothingEnabled=false; const t0=performance.now();
  const room=()=>{ if(!el.isConnected||!BT) return; const t=(performance.now()-t0)/1000; uiPaintVenue(x,BT.venue,192,64,t);
    // spectators along the wall and the dealer behind the rail (deals with a little motion)
    const watch=BT.seats.filter(s=>s.out).slice(0,2); [[22,62],[170,62]].forEach(([sx,sy],i)=>{ const w=watch[i]; drawPerson(x,'player',Math.sin(t*1.2+i)>.9?'idle1':'idle0',w?w.look:btPatronLook('spectator'+i+BT.venue),sx,sy,i?-1:1); });
    const busy=BT.phase==='npc'||BT.phase==='dealer'||performance.now()<(BT.dealAnim||0); drawPerson(x,'bartender',busy&&Math.sin(t*12)>0?'idle1':'idle0',null,96,57,1); rect(x,80,56,32,8,'#3a2617'); rect(x,80,56,32,1,'#c8a45c');
    requestAnimationFrame(room); }; room(); }
function btCardsHTML(cards,cls,hideHole){ return cards.map((c,i)=>{ const fresh=!c._bt; c._bt=1; return '<span class="bt-cw'+(fresh?' new':'')+'">'+cardHTML(c,i===1&&hideHole?{back:true,cls}:{cls})+'</span>'; }).join(''); }
function btRender(){ const el=document.querySelector('.bt'); if(!el||!BT) return; const V=CAS_VENUE[BT.venue], me=BT.seats[0], rank=btRank(), lead=rank[0], hideHole=BT.phase==='play'||BT.phase==='npc', ops=BT.seats.slice(1);
  el.querySelector('header small').textContent=V.name+' · '+BT.F.name+(BT.stage==='heat'?' · heat':BT.stage==='final'?' · final table':'');
  el.querySelector('.bt-pips').innerHTML=Array.from({length:BT.hands},(_,i)=>'<b class="'+(i<BT.hand?'done':'')+(i===BT.hand-(BT.phase==='bet'?0:1)?' now':'')+'"></b>').join('');
  el.querySelector('.bt-pool').innerHTML='<small>Pool</small>'+esc(k$(BT.pool));
  const D=el.querySelector('.bt-dealer'); D.querySelector('.hand').innerHTML=btCardsHTML(BT.dealer,'',hideHole); D.querySelector('.htot').textContent=BT.dealer.length?(hideHole?cv(BT.dealer[0]):hv(BT.dealer).t):''; D.querySelector('.htot').style.visibility=BT.dealer.length?'':'hidden';
  // opponents: persistent seats so reactions and sprites don't reset between renders
  const box=el.querySelector('.bt-ops'); if(box.dataset.n!==BT.stage+ops.length){ box.dataset.n=BT.stage+ops.length; box.innerHTML=ops.map((s,i)=>{ const [side,top]=BT_SLOTS[i]||['l','2%'];
      return '<div class="bt-op bt-'+side+'" data-seat="'+i+'" style="top:'+top+';--t:'+s.tint+'"><div class="bt-fig"><img class="px-spr" alt="" src="'+uiSprite(s.look)+'"><span class="bt-bet"></span></div><div class="bt-plate"></div><div class="hand mini"></div></div>'; }).join(''); }
  ops.forEach((s,i)=>{ const o=box.children[i]; if(!o) return; const r=rank.indexOf(s)+1, v=s.cards.length?hv(s.cards).t:0;
    o.classList.toggle('out',s.out); o.classList.toggle('lead',r===1&&BT.hand>0); o.classList.toggle('turn',BT.phase==='npc'&&!s.done&&!s.out&&s.cards.length>0);
    o.querySelector('.bt-plate').innerHTML='<i>'+r+'</i><span>'+esc(s.name.length<=9?s.name:s.name.split(' ')[0])+'</span><b>'+s.stack+'</b>';
    o.querySelector('.bt-bet').innerHTML=s.bet?uiChipStack(s.bet,25)+'<u>'+s.bet+(s.dbl?'×2':'')+'</u>':'';
    o.querySelector('.hand').innerHTML=btCardsHTML(s.cards,'')+(s.cards.length?'<em class="'+(v>21?'bust':'')+'">'+(s.res==='BJ'?'BJ':v)+'</em>':''); });
  // you
  const mv=me.cards.length?hv(me.cards).t:0, myR=rank.indexOf(me)+1;
  el.querySelector('.bt-me').innerHTML='<div class="hand">'+btCardsHTML(me.cards,'')+'</div>'+(me.cards.length?'<span class="htot">'+mv+(me.res?' · '+({BJ:'Blackjack!',Win:'Win',Lose:'Lose',Bust:'Bust',Push:'Push'})[me.res]:'')+'</span>':'')
    +'<div class="bt-mybar"><img class="px-spr" alt="" src="'+uiSprite(me.look)+'"><span><i>'+myR+(['st','nd','rd'][myR-1]||'th')+'</i> '+me.stack.toLocaleString()+' chips</span>'+(me.bet?'<span class="bt-bet">'+uiChipStack(me.bet,25)+'<u>'+me.bet+'</u></span>':'')+'</div>';
  const gap=lead&&!lead.me?lead.stack-me.stack:me.stack-(rank[1]?rank[1].stack:0);
  el.querySelector('.bt-msg').textContent=(BT.msg||'')+(BT.hand>0&&BT.phase!=='done'?' · '+(lead.me?'You lead by '+gap:esc(lead.name.split(' ')[0])+' leads by '+gap):'');
  let ctl='';
  if(BT.phase==='bet') ctl=me.out?'<p class="bt-msg">You’re out — the table plays on.</p>':'<div class="chips bt-chips">'+[[25,'#2a3a6a'],[50,'#7d1f2a'],[100,'#1a4232'],[250,'#5a3a8a']].map(([v,c])=>'<button class="chip" style="--cc:'+c+';--ct:#f3ead8" data-bt="bet" data-v="'+v+'"><span>+'+v+'</span></button>').join('')+'<button class="chip" style="--cc:#121216;--ct:#ecd9a8" data-bt="bet" data-v="all"><span>All</span></button></div><div class="cactions"><button class="btn sm ghost" data-bt="clr">Min</button><span class="bt-betread">Bet <b>'+BT.myBet+'</b></span><button class="btn gold" data-bt="deal">Deal</button></div>';
  else if(BT.phase==='play') ctl='<div class="cactions"><button class="btn" data-bt="H">Hit</button><button class="btn gold" data-bt="S">Stand</button><button class="btn" data-bt="D" '+(me.cards.length===2&&me.stack>=me.bet?'':'disabled')+'>Double</button></div>';
  else if(BT.phase==='between') ctl='<div class="cactions"><button class="btn gold" data-bt="next">'+(BT.hands-BT.hand===1?'Final hand':'Next hand')+'</button></div>';
  else if(BT.phase==='end') ctl='<div class="cactions"><button class="btn gold" data-bt="end">'+(BT.stage==='heat'?'Heat results':'Final standings')+'</button></div>';
  else if(BT.phase==='done') ctl='<div class="cactions"><button class="btn gold" data-bt="done">Leave the table</button></div>';
  else ctl='<div class="cactions"><span class="bt-wait">'+(BT.phase==='npc'?'The table is playing…':'Dealer’s turn…')+'</span></div>';
  el.querySelector('.bt-ctl').innerHTML=ctl;
  btDealFx(el);
  if(BT.phase==='done'&&!el.querySelector('.ui-podium')){ const R=BT.result, top=btRank().slice(0,3);
    uiPodium(el.querySelector('.bt-felt'),top,{venue:BT.venue,win:R.place===1,kicker:V.name+' · '+BT.F.name,title:R.place===1?'Champion':'Finished '+R.place+(['st','nd','rd'][R.place-1]||'th'),sub:(R.prize?'Prize '+k$(R.prize):'No prize this time')+' · casino rep +'+R.rep}); } }
// cards fly from the dealer's shoe to wherever they land
function btDealFx(el){ const shoe=el.querySelector('.bt-dealer').getBoundingClientRect(), sx=shoe.left+shoe.width/2, sy=shoe.top; let k=0;
  el.querySelectorAll('.bt-cw.new').forEach(w=>{ w.classList.remove('new'); const r=w.getBoundingClientRect(); if(!r.width) return; const dx=sx-(r.left+r.width/2), dy=sy-(r.top+r.height/2);
    w.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate(-12deg) scale(.35)',opacity:.2},{transform:'none',opacity:1}],{duration:330,delay:k++*70,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}); });
  if(k) BT.dealAnim=performance.now()+k*70+300; }
// after each hand: chips slide to winners or into the rack, and everyone reacts
function btSettleFx(){ const el=document.querySelector('.bt'); if(!el||!BT) return; const rack=el.querySelector('.bt-dealer').getBoundingClientRect(), R={x:rack.left+rack.width/2,y:rack.top+10};
  BT.seats.forEach((s,i)=>{ const node=i===0?el.querySelector('.bt-mybar'):el.querySelector('.bt-op[data-seat="'+(i-1)+'"] .bt-fig'); if(!node||!s.res) return; const r=node.getBoundingClientRect(), P={x:r.left+r.width/2,y:r.top+r.height/2};
    const win=s.res==='Win'||s.res==='BJ', push=s.res==='Push'; if(!push){ const [a,b]=win?[R,P]:[P,R]; for(let c=0;c<(win?4:3);c++){ const chip=document.createElement('i'); chip.className='bt-fly'; chip.style.cssText='left:'+a.x+'px;top:'+a.y+'px;--c:'+['#c8a45c','#7d1f2a','#1a4232','#2a3a6a'][c%4]; el.appendChild(chip);
      chip.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc('+(b.x-a.x)+'px - 50%),calc('+(b.y-a.y)+'px - 50%))'}],{duration:520,delay:c*60,easing:'cubic-bezier(.3,.7,.2,1)',fill:'forwards'}).onfinish=()=>chip.remove(); } }
    const fig=i===0?el.querySelector('.bt-mybar img'):node; uiEmote(i===0?el.querySelector('.bt-mybar'):node,s.res==='BJ'?'★':win?'♪':push?'–':s.res==='Bust'?'✗':'…');
    if(fig){ fig.classList.remove('bt-won','bt-lost'); void fig.offsetWidth; if(!push) fig.classList.add(win?'bt-won':'bt-lost'); } }); }
