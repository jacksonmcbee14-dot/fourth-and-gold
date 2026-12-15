// 🏦 Casino ownership (spec 13) and shared business ownership (spec 118).
// PERSONAL: buy shares in the four NPC-owned venues (fixed prices, same as the organisation registry). Up to 49 shares
// sell freely; control (51+) needs Respected casino reputation and a 25 % premium on the shares beyond 49 — and the
// regular who holds court there notices. Dividends are bounded: 0.8 %/day of your stake's value, shaped by policy, staff,
// decor, event nights and your own real hands at that venue (+1 % each, up to +30 %); collected once a day (≤3 days).
// With control you manage from the Owner's office inside the venue: open the doors or keep it members-only, hire staff
// (they appear dealing and on the door), redecorate, throw event nights (every regular you know comes; tournament
// buy-ins halved), and optionally hire a manager who collects for you. Selling pays back 90 %.
// ORGANISATION: the same venues through supabase/update-32-org-ventures.sql — every buy, sale, policy change, hire,
// decor upgrade or event is a proposal that executes only on a member majority, paid from the shared fund.
const BIZ_PRICE={boathouse:2e6,cellar:5e6,gilt:2e7,midnight:8e7};
const BIZ_OWNER={boathouse:'teddy',cellar:'cass',gilt:'ossie',midnight:null};
const BIZ={org:null,orgAt:0,busy:false};
function bizS(){ const B=S.biz=S.biz||{}; const D={shares:0,policy:'members',staff:0,decor:0,eventDay:'',last:'',hands:0,handsDay:'',mgr:0};
  for(const v of Object.keys(BIZ_PRICE)){ const b=B[v]=B[v]||{}; for(const k in D) if(b[k]===undefined) b[k]=D[k]; } return B; }   // defaults filled in place (keeps references valid)
const bizControls=v=>!!BIZ_PRICE[v]&&(bizS()[v].shares>=51||bizOrgShares(v)>=51);
const bizOrgShares=v=>{ const o=BIZ.org&&BIZ.org.ventures&&BIZ.org.ventures.find(x=>x.venue===v); return o?o.shares:0; };
const bizEvent=v=>!!BIZ_PRICE[v]&&(bizS()[v].eventDay===dayKey()||!!(BIZ.org&&BIZ.org.ventures&&BIZ.org.ventures.some(x=>x.venue===v&&x.event)));
function bizDaily(v){ const b=bizS()[v]; if(!b.shares) return 0; const hands=b.handsDay===dayKey()?Math.min(30,b.hands):0;
  return Math.floor(b.shares*BIZ_PRICE[v]*.008*(b.policy==='open'?1.2:.9)*(1+.1*b.staff)*(1+.05*b.decor)*(b.eventDay===dayKey()?1.5:1)*(1+hands/100)); }
function bizShareCost(v,n){ const b=bizS()[v]; let c=0; for(let i=0;i<n;i++) c+=BIZ_PRICE[v]*(b.shares+i>=49?1.25:1); return Math.round(c); }
function bizCollect(quiet){ const B=bizS(), today=dayKey(); let tot=0;
  for(const v of Object.keys(BIZ_PRICE)){ const b=B[v]; if(!b.shares){ b.last=today; continue; } if(b.last===today) continue;
    const days=b.last?Math.min(3,Math.max(1,Math.round((new Date(today)-new Date(b.last))/864e5))):1; tot+=bizDaily(v)*days; b.last=today; }
  if(tot>0){ setBank(tot); save(); if(!quiet) toast('🏦 Dividends: +'+k$(tot),'gold'); } return tot; }
// your real hands at a venue you own add turnover
fgOn('blackjack',()=>{ const C=S.casino, v=C&&C.at; if(!v||!BIZ_PRICE[v]) return; const b=bizS()[v]; if(!b.shares) return; if(b.handsDay!==dayKey()){ b.handsDay=dayKey(); b.hands=0; } b.hands++; save(); });
// a manager collects automatically on your first visit of the day
setTimeout(()=>{ const B=bizS(); if(Object.values(B).some(b=>b.mgr&&b.shares>=51)) bizCollect(false); },3000);

/* ---------- buying and selling (personal) ---------- */
function bizBuy(v,n){ const B=bizS(), b=B[v], C=btCasino(); n=Math.max(1,Math.min(n,100-b.shares)); if(!C.found[v]){ toast('You haven’t found that venue yet','gold'); return; }
  if(b.shares+n>49&&C.rep<60){ toast('Control of a venue needs Respected casino reputation (60)','gold'); return; }
  const cost=bizShareCost(v,n); if(S.bank<cost){ toast('Not enough cash','gold'); return; } setBank(-cost); const before=b.shares; b.shares+=n; if(!b.last) b.last=dayKey(); save();
  const owner=BIZ_OWNER[v]; if(owner&&typeof rgAdj==='function'){ if(before<51&&b.shares>=51){ rgAdj(owner,{r:10,v:RGC[owner].tr.comp>.5?15:0}); rgRemember(owner,'biz','Bought control of '+CAS_VENUE[v].name); toast('🤝 '+RGC[owner].name+' hears you took control of '+CAS_VENUE[v].name,'gold'); } else rgAdj(owner,{r:2}); }
  toast('🏦 '+n+' shares of '+CAS_VENUE[v].name+' · '+k$(cost),'gold'); }
function bizSell(v,n){ const b=bizS()[v]; n=Math.min(n,b.shares); if(n<=0) return; const back=Math.round(n*BIZ_PRICE[v]*.9); b.shares-=n; if(b.shares<51){ b.mgr=0; } setBank(back); save(); toast('🏦 Sold '+n+' shares · +'+k$(back),'gold'); }

/* ---------- owner's office (management, optional automation) ---------- */
function bizOffice(v){ const b=bizS()[v], own=b.shares>=51, P=BIZ_PRICE[v], ev=bizEvent(v);
  const orgCtl=bizOrgShares(v)>=51; if(!own&&orgCtl){ phoneOpen('biz'); return; }
  const act=(label,a,cost,dis)=>'<button class="btn wide '+(dis?'':'gold')+'" data-a="bizDo" data-v="'+v+'" data-k="'+a+'" '+(dis||S.bank<cost?'disabled':'')+'>'+esc(label)+(cost?' · '+esc(k$(cost)):'')+'</button>';
  modal('<img class="office-view" alt="" src="'+Clubrooms.wallURL(v)+'"><div class="fgm-k">Owner’s office · '+esc(CAS_VENUE[v].name)+'</div><p class="muted" style="text-align:center">You hold '+b.shares+'/100 shares · today’s profit '+esc(k$(bizDaily(v)))+' for you'+(b.handsDay===dayKey()&&b.hands?' (incl. '+Math.min(30,b.hands)+'% turnover from your hands)':'')+'</p>'
    +'<div class="fgm-row" style="flex-direction:column;gap:8px">'
    +act(b.policy==='open'?'Make it members-only again (−revenue, quieter)':'Open the doors to the public (+20% revenue)','policy',0)
    +act(b.staff<3?'Hire '+['a dealer','a doorman','a floor host'][b.staff]+' (+10% revenue)':'Fully staffed','staff',5*P,b.staff>=3)
    +act(b.decor<3?'Redecorate (+5% revenue, nicer room)':'Fully decorated','decor',8*P,b.decor>=3)
    +act(ev?'Event night is on — everyone’s here':'Throw an event night (×1.5 today · regulars come · half-price tournaments)','event',2*P,ev)
    +act(b.mgr?'Manager collects for you':'Hire a manager (collects dividends automatically)','mgr',10*P,!!b.mgr)
    +'<button class="btn wide" data-a="closeModal">Close</button></div>'); }
ACT.bizDo=el=>{ const v=el.dataset.v, k=el.dataset.k, b=bizS()[v], P=BIZ_PRICE[v], cost={policy:0,staff:5*P,decor:8*P,event:2*P,mgr:10*P}[k]; if(b.shares<51||S.bank<cost) return;
  if(k==='policy') b.policy=b.policy==='open'?'members':'open'; if(k==='staff'&&b.staff<3) b.staff++; if(k==='decor'&&b.decor<3) b.decor++; if(k==='event') b.eventDay=dayKey(); if(k==='mgr') b.mgr=1;
  if(cost) setBank(-cost); save(); toast('🏦 Done','gold'); bizOffice(v); if(CAS.ui&&CAS.inside===v&&(k==='staff'||k==='event')){ setTimeout(()=>{ closeModal(); casLeave(); casInterior(v); },250); } };
// staff and decor are visible in the venue (dealers at the tables, a doorman, a floor host; plants and a banner)
function bizDraw(ctx,v,t){ if(!BIZ_PRICE[v]) return; const b=bizS()[v], o=BIZ.org&&BIZ.org.ventures&&BIZ.org.ventures.find(x=>x.venue===v); const staff=Math.max(b.shares>=51?b.staff:0,o&&o.shares>=51?o.staff:0), decor=Math.max(b.shares>=51?b.decor:0,o&&o.shares>=51?o.decor:0);
  const look={h:'#1a1a1a',s:'#e0b090',c:'#1a1a1a',C:'#101010',b:'#ffffff'};
  if(staff>=1){ drawPerson(ctx,'player',Math.sin(t*3)>0?'idle1':'idle0',look,48,150,1); drawPerson(ctx,'player','idle0',look,144,150,-1); }
  if(staff>=2) drawPerson(ctx,'player','idle0',{h:'#2a1a10',s:'#a86a48',c:'#2a2a3a',C:'#16161e',b:'#c8a45c'},120,292,-1);
  if(staff>=3) drawPerson(ctx,'player',Math.sin(t)>.9?'idle1':'idle0',{h:'#e8c050',s:'#f0c8a0',c:'#7d1f2a',C:'#4a0f17',b:'#c8a45c'},96,210,1);
  for(let k=0;k<decor;k++){ const x=[8,176,96][k]; rect(ctx,x,118,8,4,'#6a4a2a'); rect(ctx,x+1,108,6,10,'#2f7a3a'); rect(ctx,x+3,104,2,4,'#3f9a4a'); }
  if(b.shares>=51||(o&&o.shares>=51)){ rect(ctx,6,240,44,40,'#2a1e14'); rect(ctx,6,240,44,2,'#c8a45c'); rect(ctx,12,256,32,10,'#5a3a22'); rect(ctx,20,250,16,6,'#e8e0c8'); ptext(ctx,'OFFICE',12,244,'#c8a45c'); }
  if(bizEvent(v)){ for(let k=0;k<12;k++){ rect(ctx,(k*17+t*20)%192,4+(k%3)*6,3,3,['#ff6a8a','#ffd84a','#6af0ff'][k%3]); } } }

/* ---------- phone: Business tab (personal holdings + organisation ventures with votes) ---------- */
const bizOn=()=>typeof cloudOn==='function'&&cloudOn()&&PROF.me&&PROF.me.token;
async function bizOrgCall(fn,args,quiet){ if(!bizOn()) return null; try{ const r=await rpc(fn,Object.assign({p_token:PROF.me.token},args||{})); if(r&&r.error){ if(!quiet&&r.error!=='not_member') toast('Business: '+({too_many:'five open proposals is the limit',bad_amount:'bad amount',bad_proposal:'not a valid proposal'}[r.error]||r.error),'gold'); return null; } return r; }catch(e){ return null; } }
async function bizOrgRefresh(){ const r=await bizOrgCall('fg_venture_get',{},true); BIZ.org=r||null; BIZ.orgAt=Date.now(); return r; }
let BIZ_SEL={venue:'boathouse',n:5};
function bizPhoneHTML(){ const B=bizS(), C=btCasino(), found=Object.keys(BIZ_PRICE).filter(v=>C.found[v]);
  if(bizOn()&&Date.now()-BIZ.orgAt>20e3&&!BIZ.busy){ BIZ.busy=true; bizOrgRefresh().then(()=>{ BIZ.busy=false; if(PHONE.cur==='biz'&&document.querySelector('.ph-body')) phoneOpen('biz'); }); }
  const due=Object.keys(BIZ_PRICE).some(v=>B[v].shares&&B[v].last!==dayKey());
  let h='<div class="cas-rep"><b>Your holdings</b><span>'+esc(k$(Object.keys(BIZ_PRICE).reduce((t,v)=>t+bizDaily(v),0)))+'/day</span><small>Fixed share prices · 0.8%/day base · control at 51 shares (needs Respected rep)</small></div>'
    +(due?'<button class="btn gold wide" data-a="bizCollectGo">Collect dividends</button>':'');
  h+=found.length?'<div class="rg-list">'+found.map(v=>{ const b=B[v], n5=Math.min(5,100-b.shares), n51=Math.max(0,51-b.shares);
      return '<div class="rg-card" style="--t:'+CAS_VENUE[v].pal[2]+'"><div><b>'+esc(CAS_VENUE[v].name)+'</b> <small>'+esc(k$(BIZ_PRICE[v]))+'/share</small><em>'+b.shares+'/100'+(b.shares>=51?' · controlled':'')+'</em></div>'
        +'<p>'+(b.shares?'Earns '+esc(k$(bizDaily(v)))+'/day · '+esc(b.policy)+' · staff '+b.staff+' · decor '+b.decor:'No stake yet')+'</p><div class="rg-btns">'
        +(n5?'<button class="btn" data-a="bizBuyGo" data-v="'+v+'" data-n="'+n5+'">Buy '+n5+' · '+esc(k$(bizShareCost(v,n5)))+'</button>':'')
        +(n51&&n51!==n5?'<button class="btn gold" data-a="bizBuyGo" data-v="'+v+'" data-n="'+n51+'" '+(C.rep<60?'disabled':'')+'>Take control · '+esc(k$(bizShareCost(v,n51)))+'</button>':'')
        +(b.shares?'<button class="btn ghost" data-a="bizSellGo" data-v="'+v+'" data-n="'+Math.min(5,b.shares)+'">Sell '+Math.min(5,b.shares)+'</button>':'')+'</div></div>'; }).join('')+'</div>':'<p class="small muted">Find a venue first — the circuit is out in the Grounds.</p>';
  const O=BIZ.org; if(!bizOn()) return h+'<p class="small muted">Sign in to co-own venues with your organization.</p>';
  if(!O) return h+'<p class="small muted">Join or found an organization (Org tab) to co-own venues — every major action is put to a vote.</p>';
  h+='<div class="cas-rep" style="margin-top:10px"><b>Organization ventures</b><span>Fund '+esc(k$(O.fund))+'</span><small>'+O.members+' member'+(O.members>1?'s':'')+' · proposals pass on a majority · paid from the shared fund</small></div>';
  if(O.ventures.length) h+='<div class="rg-list">'+O.ventures.map(x=>'<div class="rg-card" style="--t:#6af0ff"><div><b>'+esc(CAS_VENUE[x.venue].name)+'</b><em>'+x.shares+'/100'+(x.shares>=51?' · controlled':'')+'</em></div><p>'+esc(k$(x.daily))+'/day into the fund · '+esc(x.policy)+' · staff '+x.staff+' · decor '+x.decor+(x.event?' · event tonight':'')+'</p></div>').join('')+'</div>'
    +(O.ventures.some(x=>x.collectable)?'<button class="btn gold wide" data-a="bizOrgCollect">Collect dividends into the fund</button>':'');
  const open=O.proposals.filter(p=>p.status==='open');
  if(O.proposals.length) h+='<p class="small muted">Proposals</p><div class="rg-list">'+O.proposals.slice(0,8).map(p=>'<div class="rg-card" style="--t:'+(p.status==='passed'?'#7af07a':p.status==='open'?'#ffd84a':'#8a929e')+'"><div><b>'+esc(p.kind)+' '+esc(CAS_VENUE[p.venue].name)+(p.n?' ×'+p.n:'')+'</b> <small>by '+esc(p.by)+(p.cost?' · '+esc(k$(p.cost)):'')+'</small><em>'+esc(p.status)+' · '+p.yes+'✓ '+p.no+'✗</em></div>'
    +(p.note?'<p>'+esc(p.note)+'</p>':'')+(p.status==='open'?'<div class="rg-btns"><button class="btn '+(p.mine==='yes'?'gold':'')+'" data-a="bizVote" data-v="'+p.id+'" data-y="1">Yes</button><button class="btn '+(p.mine==='no'?'gold':'')+'" data-a="bizVote" data-v="'+p.id+'" data-y="0">No</button></div>':'')+'</div>').join('')+'</div>';
  h+='<p class="small muted">New proposal'+(open.length>=5?' (limit reached)':'')+'</p><div class="rg-btns">'+Object.keys(BIZ_PRICE).map(v=>'<button class="btn sm '+(BIZ_SEL.venue===v?'gold':'ghost')+'" data-a="bizSel" data-v="'+v+'">'+esc(CAS_VENUE[v].name.replace('The ',''))+'</button>').join('')+'</div>'
    +'<div class="rg-btns">'+[['buy','Buy '+BIZ_SEL.n],['sell','Sell '+BIZ_SEL.n],['policy','Toggle policy'],['staff','Hire staff'],['decor','Redecorate'],['event','Event night']].map(([k,l])=>'<button class="btn" data-a="bizPropose" data-k="'+k+'" '+(open.length>=5?'disabled':'')+'>'+esc(l)+'</button>').join('')+'</div>'
    +'<div class="rg-btns">'+[5,10,25,51].map(n=>'<button class="btn sm '+(BIZ_SEL.n===n?'gold':'ghost')+'" data-a="bizN" data-v="'+n+'">'+n+' shares</button>').join('')+'</div>';
  return h; }
phoneTab('biz','Business',bizPhoneHTML);
Object.assign(ACT,{ bizBuyGo:el=>{ bizBuy(el.dataset.v,+el.dataset.n); phoneOpen('biz'); }, bizSellGo:el=>{ bizSell(el.dataset.v,+el.dataset.n); phoneOpen('biz'); },
  bizCollectGo:()=>{ bizCollect(); phoneOpen('biz'); }, bizSel:el=>{ BIZ_SEL.venue=el.dataset.v; phoneOpen('biz'); }, bizN:el=>{ BIZ_SEL.n=+el.dataset.v; phoneOpen('biz'); },
  bizPropose:async el=>{ const r=await bizOrgCall('fg_venture_propose',{p_kind:el.dataset.k,p_venue:BIZ_SEL.venue,p_n:['buy','sell'].includes(el.dataset.k)?BIZ_SEL.n:0}); if(r){ BIZ.org=r; BIZ.orgAt=Date.now(); toast('🗳️ Proposal sent to your organization','gold'); } phoneOpen('biz'); },
  bizVote:async el=>{ const r=await bizOrgCall('fg_venture_vote',{p_id:el.dataset.v,p_yes:el.dataset.y==='1'}); if(r){ BIZ.org=r; BIZ.orgAt=Date.now(); } phoneOpen('biz'); },
  bizOrgCollect:async()=>{ const r=await bizOrgCall('fg_venture_collect'); if(r){ if(r.collected) toast('🏦 +'+k$(r.collected)+' into the fund','gold'); BIZ.org=r.view; BIZ.orgAt=Date.now(); } phoneOpen('biz'); } });
setTimeout(()=>{ if(bizOn()) bizOrgRefresh(); },4500);
