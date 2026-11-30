// The economy.
//  • VIP tables: you choose your table, and its minimum bet stays put until you change it.
//      Lodge $1K · Silver $100K (2× XP) · Gold $10M (3× XP) · Diamond $1B (5× XP, 💎 badge, Diamond-only items)
//      · Emerald $100B · Ruby $10T · Sapphire … and on forever (each 100× the last, +2× XP each, its own badge).
//      Each needs 20× its minimum in net worth.
//    Payouts are the same at every table, so no table can be farmed for free money. If your net worth drops
//    below what a table needs, you're moved down to the best table you can afford.
//  • Silas's prices: the original price × (net worth ÷ $1M)^0.8, never below the original.
//  • Drinks are a share of net worth (never below the old price): old fashioned 10%, hot cocoa 2%,
//    spiced cider 1%, eggnog 0.5%. Hot cocoa is still free while you're in debt.
// Friend challenges and duels aren't affected: that money is between players.

const worth=()=>Math.max(0,scoreNow());
const nice=n=>{ if(n<1000) return Math.round(n); const p=Math.pow(10,Math.floor(Math.log10(n))-1); return Math.round(n/p)*p; };
// Prices grow a little slower than your CASH (power 0.8), so pricey items come within reach as you get richer.
// Cash = bankroll + safe − debt. What you own doesn't count, so buying things never makes everything else dearer.
// Each prestige star takes 5% off (up to 40%).
const cashNow=()=>Math.max(0,(S.bank||0)+(S.safe||0)-(S.debt||0));
const starOff=()=>1-Math.min(.4,.05*(S.prestige||0));
const wealthX=()=>Math.max(1,Math.pow(cashNow()/1e6,.8))*starOff();

/* ---------- VIP tables (endless) ---------- */
// Each table's minimum is 100× the one before, and it needs 20× its minimum in net worth.
// You see every table you can sit at plus the next 5 above it, so reaching the top always reveals 5 more.
const VIP_NAMES=[['lodge','Lodge','🪵','#c8a45c'],['silver','Silver','🥈','#cfd9e0'],['gold','Gold','🥇','#ffd84a'],['diamond','Diamond','💎','#bff6ff'],
  ['emerald','Emerald','🟢','#3ad08a'],['ruby','Ruby','🔴','#ff4a5a'],['sapphire','Sapphire','🔵','#6a9aff'],['amethyst','Amethyst','🟣','#b06ae0'],
  ['obsidian','Obsidian','⚫','#a8a4b4'],['platinum','Platinum','🏆','#e5e4e2'],['royal','Royal','👑','#ffcf4a'],['cosmic','Cosmic','🌌','#8a6aff'],
  ['galaxy','Galaxy','🌠','#ff8ad8'],['nebula','Nebula','✨','#6ad0ff'],['quasar','Quasar','☄️','#ffb86a'],['infinity','Infinity','♾️','#ffffff']];
const ROMAN=n=>{ const r=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let o=''; for(const [v,l] of r) while(n>=v){ o+=l; n-=v; } return o; };
const VIP_CACHE=[];
function vipAt(i){
  if(VIP_CACHE[i]) return VIP_CACHE[i];
  const L=VIP_NAMES.length, base=VIP_NAMES[Math.min(i,L-1)], extra=i-(L-1);
  const min=1e3*Math.pow(100,i), xp=i<3?i+1:5+2*(i-3);
  const perks=i===0?'The regular tables':i===1?'2× XP':i===2?'3× XP · gold tables and chips':
    `${xp}× XP · ${base[1].toLowerCase()} tables · ${base[2]} on the leaderboard · Diamond-only shop items`;
  return VIP_CACHE[i]={i,id:extra>0?'infinity'+(extra+1):base[0],name:extra>0?'Infinity '+ROMAN(extra+1):base[1],icon:base[2],color:base[3],min,need:i?min*20:0,xp,perks};
}
const vipIndex=id=>{ if(!id) return 0; const k=VIP_NAMES.findIndex(v=>v[0]===id); if(k>=0) return k; const m=/^infinity(\d+)$/.exec(id); return m?VIP_NAMES.length-2+(+m[1]):0; };
const vipAfford=()=>{ const w=worth(); let i=0; while(w>=vipAt(i+1).need) i++; return i; };
let vipNoted='';
function vipTier(){
  const want=vipIndex(S.vip), top=vipAfford(), i=Math.min(want,top);
  if(want>i&&vipNoted!==S.vip){ vipNoted=S.vip; setTimeout(()=>toast(`Moved to the ${vipAt(i).name} table — ${vipAt(want).name} needs ${k$(vipAt(want).need)}`,'gold'),600); }
  return vipAt(i);
}
// The badge shown next to a player's name (Diamond and up), from the best table they've sat at.
const vipBadge=id=>{ const i=vipIndex(id); return i>=3?` <span title="${esc(vipAt(i).name)} table">${vipAt(i).icon}</span>`:''; };
const tableMin=()=>vipTier().min;
// Every table also has a maximum bet: 100× its minimum. To bet bigger, grow into the next table.
const tableMax=()=>vipTier().min*100;
const slotMin=()=>vipTier().min;
function vipLook(){ const t=vipTier(); document.body.classList.remove('vip-silver','vip-gold','vip-diamond','vip-high');
  if(t.i===1) document.body.classList.add('vip-silver'); else if(t.i===2) document.body.classList.add('vip-gold'); else if(t.i===3) document.body.classList.add('vip-diamond');
  else if(t.i>3){ document.body.classList.add('vip-high'); document.body.style.setProperty('--vipc',t.color); } }
function vipOpen(){
  const cur=vipTier().i, top=Math.max(vipAfford(),vipIndex(S.vipBest)), last=Math.min(top+5,vipMaxTier()), list=[];
  for(let i=0;i<=last;i++) list.push(vipAt(i));
  modal(`<div class="fgm-k">Choose your table</div><div class="tchips"><span style="--d:0ms">⚡ More XP</span><span style="--d:70ms">👑 VIP perks</span><span style="--d:140ms">⭐ Prestige at the top</span></div>
    <div class="vipx">${list.slice().reverse().map(v=>{ const ok=worth()>=v.need, on=v.i===cur;
      return `<button class="vipx-t ${on?'on':''}" style="--vc:${v.color}" data-a="vipPick" data-v="${v.i}" ${ok?'':'disabled'}><span class="vipx-ic">${v.icon}</span>
        <div><b>${esc(v.name)}</b><span>Bets ${k$(v.min)} – ${k$(v.min*100)}</span><small>${esc(v.perks)}</small></div>
        <i>${on?'Your table':ok?'Sit here':'Needs '+k$(v.need)}</i></button>`; }).join('')}</div>`);
  const on=document.querySelector('#fgModal .vipx-t.on'); if(on) on.scrollIntoView({block:'center'});
}
Object.assign(ACT,{
  vipOpen:()=>vipOpen(),
  vipPick:el=>{ const v=vipAt(+el.dataset.v); if(!v||worth()<v.need) return; S.vip=v.id; vipNoted='';
    if(v.i>vipIndex(S.vipBest)) S.vipBest=v.id;
    save(); closeModal(); render(); toast(`${v.icon} ${v.name} table · min bet ${k$(v.min)}`,'gold'); [523,659,784].forEach((f,i)=>tone(f,.08,'square',.04,i*.06)); },
});
// XP: higher tables earn more, and their daily XP limit grows to match.
const _gainXPV=gainXP;
gainXP=function(n,why,capped=true){
  const m=vipTier().xp; if(m===1||!(n>0)) return _gainXPV(n,why,capped);
  if(!capped) return _gainXPV(n*m,why,false);
  const day=dayKey(); if(!S.lodge.xpToday||S.lodge.xpToday.day!==day) S.lodge.xpToday={day,n:0};
  const k=Math.min(n*m,Math.max(0,XP_CAP*m-S.lodge.xpToday.n)); if(!k) return _gainXPV(n,why,true);   // shows the "limit reached" note
  S.lodge.xpToday.n+=k; return _gainXPV(k,why,false);
};

/* ---------- Diamond-only gear (sold by Silas to anyone who has sat at the Diamond table) ---------- */
const DIAMOND_ITEMS=[
  {id:'coat_diamond',cat:'clothes',sub:'body',slot:'body',name:'Diamond-studded tux',price:500000,lvl:1,desc:'Every stud is real. Allegedly.',colors:{c:'#16161c',C:'#bff6ff',w:'#bff6ff',b:'#e6fbff',p:'#16161c'}},
  {id:'hat_diamond',cat:'clothes',sub:'hat',slot:'hat',name:'Diamond fedora',price:300000,lvl:1,desc:'The band sparkles from across the room.',grid:['............','....xxxx....','....xxxx....','...dddddd...','.xxxxxxxxxx.'],pal:{x:'#16161c',d:'#bff6ff'}},
  {id:'face_grill',cat:'clothes',sub:'glasses',slot:'glasses',name:'Diamond grill',price:200000,lvl:1,desc:'Smile for the cameras.',grid:['','','','','','','','....dddd....'],pal:{d:'#e6fbff'}},
  {id:'watch_diamondface',cat:'clothes',sub:'watch',slot:'watch',name:'Diamond-face watch',price:400000,lvl:1,desc:'You stopped checking the time. It checks you.',dot:'#e6fbff'},
  {id:'decor_chandelier',cat:'decor',sub:'treasure',name:'Diamond chandelier',price:600000,lvl:1,desc:'Throws rainbows on every wall.',w:24,h:18,wall:1},
  {id:'decor_diamond_slot',cat:'decor',sub:'games',name:'Diamond slot machine',price:450000,lvl:1,desc:'Only pays in sparkle.',w:14,h:24},
];
DECOR_ART.decor_chandelier=(c,x,y,t)=>{ rect(c,x+11,y,2,4,LP.brass1); rect(c,x+3,y+4,18,2,LP.brass1); rect(c,x+6,y+8,12,2,LP.brass1);
  for(let i=0;i<6;i++){ rect(c,x+3+i*3.4,y+6,1,5+(i%2)*3,'#bff6ff'); rect(c,x+3+i*3.4,y+11+(i%2)*3,2,2,'#e6fbff'); }
  for(let i=0;i<3;i++) rect(c,x+8+i*3,y+10,1,6,'#bff6ff');
  const k=(t||0)*3; if(Math.sin(k)>.5) rect(c,x+4+((k*4|0)%16),y+13,1,1,'#ffffff'); if(Math.cos(k*1.3)>.6) rect(c,x+18,y+7,1,1,'#ffe0ff'); };
DECOR_ART.decor_diamond_slot=(c,x,y,t)=>{ rect(c,x,y+3,14,21,'#2a3a4a'); rect(c,x+1,y+4,12,19,'#3a5068'); rect(c,x,y,14,4,'#bff6ff'); rect(c,x+2,y+8,10,6,'#05070a');
  const s=Math.floor((t||0)*2)%3; for(let i=0;i<3;i++) rect(c,x+3+i*3,y+10,2,2,(i+s)%3?'#bff6ff':'#e6fbff'); rect(c,x+3,y+17,8,2,'#bff6ff'); rect(c,x+13,y+8,1,6,'#9fb0bf'); };
for(const it of DIAMOND_ITEMS){ it.diamond=1; if(!ITEM[it.id]){ ITEMS.push(it); ITEM[it.id]=it; } }
const diamondOk=()=>vipIndex(S.vipBest)>=3;
const _buyItemV=buyItem;
buyItem=function(id){ const it=ITEM[id]; if(it&&it.diamond&&!diamondOk()){ toast('Diamond-only — sit at the Diamond table first','loss'); return; } return _buyItemV(id); };
const _renderShopV=renderShop;
renderShop=function(){ _renderShopV(); if(diamondOk()) return; const box=LODGE.el&&LODGE.el.querySelector('.lg-shop'); if(!box) return;
  box.querySelectorAll('[data-lg=shopSel][data-id]').forEach(b=>{ const it=ITEM[b.dataset.id]; if(it&&it.diamond){ b.classList.add('locked'); const p=b.querySelector('.lg-ip'); if(p) p.textContent='💎 DIAMOND'; } });
  const ask=box.querySelector('[data-lg=shopAsk]'); if(ask&&SHOP.sel&&ITEM[SHOP.sel]&&ITEM[SHOP.sel].diamond){ ask.disabled=true; ask.textContent='Diamond table only'; } };

/* ---------- Prices follow your net worth ---------- */
for(const it of ITEMS){ if(it.free||it.league||!(it.price>0)||it._base) continue; const base=it.price; it._base=base;
  Object.defineProperty(it,'price',{get(){ return nice(base*wealthX()); },configurable:true}); }
const DRINK_PCT={oldfash:.10,cocoa:.02,cider:.01,eggnog:.005};
const _drinkPriceE=drinkPrice;
drinkPrice=function(d){ const base=_drinkPriceE(d); if(base===0) return 0; return Math.max(base,nice(cashNow()*(DRINK_PCT[d.id]||0)*starOff())); };

/* ---------- Enforcing the table minimum ---------- */
const belowMin=amt=>{ const m=tableMin(), M=tableMax()*betX(); if(amt<m){ toast(`${vipTier().name} table minimum: ${fmt$(m)}`,'loss'); return true; }
  if(amt>M){ toast(`${vipTier().name} table maximum: ${fmt$(M)} — move up a table to bet more`,'loss'); return true; } return false; };
const _rSpinE=rSpin; rSpin=function(){ if(!RL.spinning&&rTotal()>0&&belowMin(rTotal())) return; return _rSpinE.apply(this,arguments); };
const _bjDealE=bjDeal; bjDeal=function(){ if(BJ.bet>0&&belowMin(BJ.bet)) return; return _bjDealE.apply(this,arguments); };
const _vpDealE=vpDeal; vpDeal=function(){ if(VP.phase==='bet'&&belowMin(VP.unit*VP.coins)) return; return _vpDealE.apply(this,arguments); };
const _crbetE=ACT.crbet; ACT.crbet=el=>{ if(!CR.rolling&&belowMin(S.chip)) return; _crbetE(el); };
const _slotSpinE=slotSpin;
slotSpin=function(){ if(!SL.spinning&&!(SL.fs>0)&&S.slotBet>tableMax()){ S.slotBet=tableMax(); save(); slUI(); toast('Bet lowered to the table maximum: '+fmt$(S.slotBet),'gold'); }
  if(!SL.spinning&&!(SL.fs>0)&&S.slotBet<slotMin()){ S.slotBet=slotMin(); save(); slUI(); toast('Bet raised to the table minimum: '+fmt$(S.slotBet),'gold'); }
  return _slotSpinE.apply(this,arguments); };
const _placeE=ACT.placeSlip; ACT.placeSlip=el=>{ const c=slipCalc(); if(c.legs.length&&c.stake>0&&belowMin(c.stake)) return; _placeE(el); };

// Slots: the − / + buttons step through bets at or above the minimum, and a bet below it is raised.
function slotLadder(){ const m=slotMin(), L=SLOT_BETS.filter(v=>v>=m&&v<=tableMax()); for(const k of [1,2.5,5,10,25,50,100]){ const v=nice(m*k); if(!L.includes(v)&&v>=m) L.push(v); } return L.sort((a,b)=>a-b).filter(v=>v<=Math.max(S.bank,m)&&v<=tableMax()).slice(0,10); }
ACT.slBet=el=>{ if(SL.spinning||SL.fs>0) return; const L=slotLadder(), d=+el.dataset.v; let i=L.findIndex(v=>v>=S.slotBet);
  if(i<0) i=d>0?L.length-1:L.length-2; else if(L[i]===S.slotBet) i+=d; else if(d<0) i--;
  i=clamp(i,0,L.length-1); S.slotBet=L[i]; save(); slUI(); tone(500+i*60,.06,'square',.04); };
const _slUIE=slUI; slUI=function(){ if(!SL.spinning&&!(SL.fs>0)&&S.slotBet<slotMin()){ S.slotBet=slotMin(); save(); } if(!SL.spinning&&!(SL.fs>0)&&S.slotBet>tableMax()){ S.slotBet=tableMax(); save(); } return _slUIE.apply(this,arguments); };

/* ---------- Showing it ---------- */
const _gameHeadE=gameHead;
gameHead=function(key,title){ const t=vipTier(); vipLook();
  return _gameHeadE(key,title)+`<button class="tblmin casino-options t-${t.id}" style="--vc:${t.color}" data-a="casinoOptions" aria-label="Table and game options"><span class="co-table"><small>TABLE</small><strong>${esc(t.name)}</strong><span>${cmp$(t.min)}–${cmp$(t.min*100)}</span></span><span class="co-streak" id="coStreak">${S.heat?'Streak +'+S.heat*10+'%':'No streak'}</span><span class="co-more">Options ›</span></button>`; };
const _renderV=render; render=function(){ _renderV(); if(S.mode!=='casino') document.body.classList.remove('vip-silver','vip-gold','vip-diamond'); };
const _renderSlipE=renderSlip;
renderSlip=function(){ _renderSlipE(); const m=tableMin(); if(m>1000&&$('#sheet').classList.contains('on')){ const a=$('#sheet .amts'); if(a) a.insertAdjacentHTML('beforebegin',`<div class="small muted" style="margin:10px 0 -4px">${vipTier().name} table minimum: <b class="gold">${fmt$(m)}</b></div>`); } };
const _bankSheetE=ACT.bankSheet;
ACT.bankSheet=el=>{ _bankSheetE(el); const t=vipTier();
  $('#sheet').insertAdjacentHTML('beforeend',`<button class="btn wide" style="margin-top:12px" data-a="vipOpen">${t.icon} ${t.name} table · min ${k$(t.min)} · change</button>`); };


/* ---------- The vault, Prestige and a sober old fashioned ---------- */
// Cash tops out at $1 trillion (the vault). Past that, Prestige: start again at $1M with a ⭐ that's
// yours forever — +20% XP per star, a star next to your name, and stars rank first on the leaderboard.
// Stars never run out, so the climb never ends, but the numbers always stay readable and exact.
const VAULT=1e12;
const vipMaxTier=()=>{ let i=0; while(vipAt(i+1).need<=VAULT) i++; return i; };
let vaultNoted=0;
const _saveV=save;
save=function(){
  if(S.bank>VAULT){ const over=S.bank-VAULT, room=Math.max(0,safeRoom()), moved=Math.min(over,room); S.bank=VAULT;
    if(moved>0){ S.safe=(S.safe||0)+moved; safeNote(moved); }   // winnings past $1T go to your vault-room safe first
    if(over>moved&&Date.now()-vaultNoted>60e3){ vaultNoted=Date.now(); setTimeout(vaultFull,400); } }
  if(S.peak>VAULT) S.peak=VAULT;
  // League bookkeeping (shop spending, gifts, top-ups, adjustments) must stay sane: anything runaway resets.
  for(const k of ['spent','gifts','topups','ladj']) if(S[k]!=null&&!(Math.abs(S[k])<=1e16)) S[k]=0;
  return _saveV.apply(this,arguments);
};
// The vault-room safe (Lodge house and up) catches winnings past the $1T cap.
const safeMax=()=>typeof homeTier==='function'&&typeof HOMES!=='undefined'?(HOMES[homeTier()].safe||0):0;
const safeRoom=()=>safeMax()-(S.safe||0);
let safeAdd=0, safeT=0;
function safeNote(n){ safeAdd+=n; clearTimeout(safeT); safeT=setTimeout(()=>{ toast(`🏦 ${k$(safeAdd)} past the $1T cap went into your safe (${k$(S.safe||0)} of ${k$(safeMax())})`,'gold'); safeAdd=0; },600); }
function vaultFull(){
  modal(`<div class="cel"><div class="cel-emoji">🏦</div><div class="cel-t">Your vault is full</div><p>You’ve hit ${k$(VAULT)} — the most the lodge can hold${safeMax()?` and your safe is full (${k$(safeMax())})`:''}. Winnings past this are lost until you Prestige${safeMax()?'':' — a vault-room safe (Lodge house, level 35) would catch them'}.</p>
    <div class="cel-big">⭐ Prestige ${(S.prestige||0)+1}</div>
    <div class="tchips"><span style="--d:0ms">💵 Back to $1M</span><span style="--d:70ms">🎒 Keep your stuff</span><span style="--d:140ms">⚡ +20% XP</span><span style="--d:210ms">⭐ Rank first</span></div>
    <div class="fgm-row"><button class="btn gold" data-a="prestigeGo">Prestige now</button><button class="btn" data-a="closeModal">Not yet</button></div></div>`);
}
ACT.prestigeGo=()=>{
  // A $1T bankroll always lets you prestige, however you got there (your safe is kept through it).
  if(S.bank<VAULT*.99){ toast('Fill your bankroll to '+k$(VAULT)+' first','loss'); return; }
  const before=typeof leagueScoreRaw==='function'?leagueScoreRaw()+(S.ladj||0):0;
  S.prestige=(S.prestige||0)+1; S.bank=START_BANK; S.peak=START_BANK; S.debt=0; S.bets=[]; S.slip=[]; S.vip='lodge'; S.lodge.drink=null; S.lodge.paid={}; S.paidReset=S.prestige; S.safeOut=0;   // your vault-room safe keeps its money
  if(typeof leagueScoreRaw==='function') S.ladj=before-leagueScoreRaw();
  save(); closeModal(); render(); try{ fx.confetti(220); fireworks(6); }catch(e){}
  celebrate('Prestige '+S.prestige+'!','You’re back at $1,000,000 with everything you own.','⭐'.repeat(Math.min(S.prestige,5))+' +'+S.prestige*20+'% XP forever');
};
const stars=n=>n>0?` <span class="pstar" title="Prestige ${n}">⭐${n>1?n:''}</span>`:'';
const _gainXPV2=gainXP;
gainXP=function(n,why,capped){ if(n>0&&S.prestige) n=Math.round(n*(1+.2*S.prestige)); return _gainXPV2(n,why,capped); };
const _bankSheetV2=ACT.bankSheet;
ACT.bankSheet=el=>{ _bankSheetV2(el);
  $('#sheet').insertAdjacentHTML('beforeend',`<p class="small muted" style="text-align:center;margin-top:10px">${S.prestige?`⭐ Prestige ${S.prestige} · +${S.prestige*20}% XP. `:''}Your vault holds ${k$(VAULT)}. Fill it to Prestige.</p>${S.bank>=VAULT*.99?'<button class="btn gold wide" data-a="prestigeGo">⭐ Prestige now</button>':''}`); };

// The old fashioned: one a day, and its extra winnings are capped at 3× what you paid for it.
// Once that's used up, the drink wears off.
const OF_CAP=3;
function drinkBonus(base,boosted){
  if(!drinkOn('oldfash')||boosted<=base) return boosted;
  const d=S.lodge.drink, room=Math.max(0,(d.cap||0)-(d.used||0)), extra=Math.min(boosted-base,room);
  d.used=(d.used||0)+extra;
  if(room-extra<=0){ S.lodge.drink=null; setTimeout(()=>toast('🥃 The old fashioned wore off — its bonus is used up','gold'),800); }
  return base+extra;
}
const _boostRetV=boostRet;
boostRet=function(ret,stake,x){ const boosted=_boostRetV(ret,stake,x); return (x==null||x===winX())&&drinkOn('oldfash')?drinkBonus(ret,boosted):boosted; };
const _orderDrinkV=orderDrink;
orderDrink=function(id){
  if(id==='oldfash'&&S.ofDay===dayKey()){ toast('One old fashioned a day — Mack’s cutting you off','loss'); return; }
  const before=S.bank; _orderDrinkV(id);
  if(id==='oldfash'&&S.lodge.drink&&S.lodge.drink.id==='oldfash'&&S.bank<before){ S.ofDay=dayKey(); S.lodge.drink.cap=(before-S.bank)*OF_CAP; S.lodge.drink.used=0; save(); toast(`🥃 Bonus winnings up to ${k$(S.lodge.drink.cap)} — then it wears off`,'gold'); }
};


/* ---------- On a roll: the heat meter ---------- */
// Every casino win in a row heats you up 🔥: +10% on the winnings per win, up to +50%. Any round without a win
// cools you back to zero. The table maximum keeps a hot streak exciting without letting it run away.
const HEAT_MAX=5;
let heatWonSince=true;
const heatPill=()=>S.heat>0?`<span class="heatp">🔥+${S.heat*10}%</span>`:'';
function heatUI(){ let el=document.getElementById('heatChip');
  if(!el){ el=document.createElement('div'); el.id='heatChip'; document.body.appendChild(el); }
  const on=S.mode==='casino'&&S.heat>0&&!(typeof lodgeActive==='function'&&lodgeActive());
  const status=document.getElementById('coStreak');if(status)status.textContent=S.heat?'Streak +'+S.heat*10+'%':'No streak';
  el.className=on?'on':''; el.innerHTML=on?`${'🔥'.repeat(Math.min(S.heat,5))}<b>+${S.heat*10}%</b>`:''; }
// Slots: a spin that pays at least your bet heats you up; a small win just keeps your heat.
function slotHeat(win,bet){ if(!(win>0)) return win; if(win<bet){ heatWonSince=true; return win; } return heatWin(win,win); }
function heatWager(){ if(!heatWonSince&&S.heat){ S.heat=0; heatUI(); } heatWonSince=false; }
function heatWin(base,profit){
  if(S.mode!=='casino'||!(profit>0)) return profit;
  const boosted=Math.round(profit*(1+.1*(S.heat||0)));
  if(!heatWonSince){ heatWonSince=true; const before=S.heat||0; S.heat=Math.min(HEAT_MAX,before+1);
    if(S.heat>before) setTimeout(()=>toast(`${'🔥'.repeat(S.heat)} On a roll! Winnings +${S.heat*10}%`,'gold'),700); }
  heatUI(); return boosted;
}
const _boostRetH=boostRet;
boostRet=function(ret,stake,x){ const r=_boostRetH(ret,stake,x); if(S.mode!=='casino'||r<=stake) return r; return stake+heatWin(r,r-stake); };
for(const fn of ['rSpin','bjDeal','vpDeal','crRoll']){ const f=window[fn]; window[fn]=function(){ heatWager(); return f.apply(this,arguments); }; }
// Slots hit less often in a row, so they get grace: heat only cools after 3 spins in a row with no win.
let slotDry=0;
function slotWager(){ if(heatWonSince){ slotDry=0; heatWonSince=false; return; } slotDry++; if(slotDry>=3&&S.heat){ S.heat=0; slotDry=0; heatUI(); toast('🔥 Cooled off','loss'); } }
const _slotSpinH=slotSpin; slotSpin=function(){ if(!SL.spinning&&!(SL.fs>0)) slotWager(); return _slotSpinH.apply(this,arguments); };
const _renderH=render; render=function(){ _renderH(); heatUI(); };

/* ---------- Prestige rewards: a piece of gear for each of your first five stars ---------- */
const PRESTIGE_ITEMS=[
  {id:'hat_star1',  cat:'clothes',sub:'hat',  slot:'hat',  name:'⭐ Star circlet',      desc:'Prestige 1 reward.',grid:['............','.....y......','....yyy.....','...yyyyyy...','...yyyyyy...'],pal:{y:'#ffe066'}},
  {id:'coat_star2', cat:'clothes',sub:'body', slot:'body', name:'⭐ Starlight coat',    desc:'Prestige 2 reward.',colors:{c:'#1a1a4a',C:'#ffe066',b:'#ffe066',w:'#ffe066'}},
  {id:'watch_star3',cat:'clothes',sub:'watch',slot:'watch',name:'⭐ Shooting-star watch',desc:'Prestige 3 reward.',dot:'#ffe066'},
  {id:'decor_star4',cat:'decor',sub:'treasure',name:'⭐ Star statue',desc:'Prestige 4 reward.',w:14,h:24},
  {id:'decor_star5',cat:'decor',sub:'wall',name:'⭐ Five-star banner',desc:'Prestige 5 reward.',w:18,h:22,wall:1},
];
DECOR_ART.decor_star4=(c,x,y,t)=>{ rect(c,x+2,y+20,10,4,'#5a5a64'); rect(c,x+5,y+12,4,8,'#c8a45c'); for(let i=0;i<5;i++){ const a=-Math.PI/2+i*2*Math.PI/5; rect(c,x+6+Math.cos(a)*5,y+6+Math.sin(a)*5,3,3,'#ffe066'); } rect(c,x+5,y+5,4,4,'#ffe066'); if(Math.sin((t||0)*3)>.6) rect(c,x+11,y+2,1,1,'#ffffff'); };
DECOR_ART.decor_star5=(c,x,y)=>{ rect(c,x,y,18,2,LP.brass0); rect(c,x+1,y+2,16,18,'#1a1a4a'); for(let i=0;i<5;i++) rect(c,x+3+i*3,y+8,2,2,'#ffe066'); ptext(c,'5',x+7,y+13,'#ffe066'); };
for(const it of PRESTIGE_ITEMS){ Object.assign(it,{prestige:1,league:1,price:0,lvl:1}); if(!ITEM[it.id]){ ITEMS.push(it); ITEM[it.id]=it; } }
function prestigeGear(){ let got=null; PRESTIGE_ITEMS.forEach((it,i)=>{ if((S.prestige||0)>i&&!owns(it.id)){ grantPrize(it.id); got=it; } }); return got; }
const _prestigeGoH=ACT.prestigeGo;
ACT.prestigeGo=el=>{ const p0=S.prestige||0; _prestigeGoH(el); if((S.prestige||0)>p0){ S.heat=0; const g=prestigeGear(); if(g) setTimeout(()=>toast('Prestige reward: '+g.name,'gold'),2500); } };
setTimeout(prestigeGear,1500);

/* ---------- Drink meter: what your drink is doing, how much old fashioned bonus is left, and time left ---------- */
const DRINK_IC={oldfash:'🥃',cocoa:'☕',cider:'🍎',eggnog:'🎅'};
function drinkMeter(){ let el=document.getElementById('drinkChip'); const d=typeof heldDrink==='function'?heldDrink():null, h=S.lodge&&S.lodge.drink;
  const show=!!d&&!(typeof lodgeActive==='function'&&lodgeActive())&&(S.mode==='casino'?S.ctab!=='ranks':S.mode==='football');
  if(!show){ if(el&&el.classList.contains('on')){ el.classList.remove('on'); el.textContent=''; } return; }
  if(!el){ el=document.createElement('div'); el.id='drinkChip'; }
  const row=document.getElementById('hotRow'); if(row&&el.parentNode!==row) row.appendChild(el); else if(!row&&el.parentNode!==document.body) document.body.appendChild(el);
  const left=Math.max(0,h.until-Date.now()), mm=Math.floor(left/60e3), ss=String(Math.floor(left/1e3)%60).padStart(2,'0');
  let t, pct=left/DRINK_MS;
  if(d.id==='oldfash'){ const room=Math.max(0,(h.cap||0)-(h.used||0)); pct=h.cap?room/h.cap:pct; t=`🥃 ×${oldfashX()} wins · bets ×2 · <b>${k$(room)}</b> bonus left · ${mm}:${ss}`; }
  else t=`${DRINK_IC[d.id]||'🍹'} ${esc(d.name)} · ${d.id==='cocoa'?'×1.5 wins':d.id==='cider'?'half-price shop':'Santa suit'} · ${mm}:${ss}`;
  if(el._t!==t){ el._t=t; el.innerHTML=t; } el.style.setProperty('--p',Math.max(0,Math.min(1,pct)).toFixed(3)); el.classList.add('on'); }
setInterval(drinkMeter,1000); const _renderDM=render; render=function(){ _renderDM(); drinkMeter(); };
