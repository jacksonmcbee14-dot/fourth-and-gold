// 🛡️ Player organizations (spec 112, 115, 118, 119, 122) on supabase/update-30-organizations.sql.
// Found or join one organization (name, tag, pixel emblem, invite code). Shared fund: anyone deposits; withdrawals need a
// different founder/officer's approval (instant only when you're the sole member) and are claimed once. Weekly team points
// come from real play (operations, crew jobs, tournaments, golf, racing, hunting, cards) with a server-side daily cap, and
// you compete on a weekly board that always includes NPC teams. Trophies and a log form the shared legacy, and your
// organization's banner and trophy cups appear physically on your Headquarters wall.
const ORG={v:null,board:null,at:0,busy:false,lastCasino:0};
const ORG_SYMS=['star','crown','key','horseshoe','spade','anchor'];
const ORG_COLS=['#7d1f2a','#1a4232','#2a3a6a','#5a3a8a','#c8a45c','#1a1a1a'];
const ORG_NPC=[{name:'The Boathouse Set',tag:'BHS',emblem:{c1:'#2a3a6a',c2:'#e8e0c8',sym:'anchor'},base:900},{name:'Pine Ridge Syndicate',tag:'PRS',emblem:{c1:'#1a4232',c2:'#c8a45c',sym:'key'},base:650},{name:'The Gilt Circle',tag:'GLT',emblem:{c1:'#c8a45c',c2:'#1a1a1a',sym:'crown'},base:1300}];
const orgOn=()=>typeof cloudOn==='function'&&cloudOn()&&PROF.me&&PROF.me.token;
async function orgCall(fn,args,quiet){ if(!orgOn()) return null; try{ const r=await rpc(fn,Object.assign({p_token:PROF.me.token},args||{}));
    if(r&&r.error){ if(!quiet) toast('Organization: '+({signed_out:'sign in first',already_member:'you’re already in one',name_taken:'that name is taken',bad_name:'3–24 letters/numbers',bad_tag:'tag is 2–4 letters/numbers',no_org:'no organization with that code',full:'that organization is full',not_enough:'not enough in the fund',too_many:'you already have two requests waiting',not_officer:'only founders and officers can decide',cannot_self_approve:'someone else has to approve your own request',withdraw_fund_first:'withdraw the fund before leaving',claim_first:'claim your approved withdrawal first'}[r.error]||r.error),'gold'); return null; }
    return r; }catch(e){ if(!quiet) toast('Couldn’t reach the organization server','gold'); return null; } }
async function orgRefresh(){ const r=await orgCall('fg_org_get',{},true); if(r){ ORG.v=r; ORG.at=Date.now(); S.org=r.org?{name:r.org.name,tag:r.org.tag,emblem:r.org.emblem,trophies:(r.trophies||[]).length}:null; save(); } try{ ORG.board=await rpc('fg_org_board',{}); }catch(e){} return r; }

/* ---------- emblem (pixel shield, symbol) ---------- */
const ORG_SYM_PX={star:['..x..','.xxx.','xxxxx','.x.x.'],crown:['x.x.x','xxxxx','xxxxx'],key:['xx...','xxxxx','xx.x.'],horseshoe:['x...x','x...x','.xxx.'],spade:['..x..','.xxx.','xxxxx','..x..'],anchor:['..x..','xxxxx','..x..','x.x.x','.xxx.']};
function orgEmblem(ctx,E,x,y,s){ E=E||{}; const c1=E.c1||'#7d1f2a', c2=E.c2||'#c8a45c', R=(a,b,w,h,c)=>{ ctx.fillStyle=c; ctx.fillRect(x+a*s,y+b*s,w*s,h*s); };
  R(0,0,12,9,c2); R(1,1,10,8,c1); R(1,9,10,1,c2); R(2,9,8,1,c1); R(2,10,8,1,c2); R(3,10,6,1,c1); R(4,11,4,1,c2);
  (ORG_SYM_PX[E.sym]||ORG_SYM_PX.star).forEach((row,j)=>[...row].forEach((ch,i)=>{ if(ch==='x') R(3.5+i,2+j,1,1,c2); })); }
function orgEmblemImg(E,s){ const c=document.createElement('canvas'); c.width=12*(s||3); c.height=12*(s||3); const x=c.getContext('2d'); x.imageSmoothingEnabled=false; orgEmblem(x,E,0,0,s||3); return c.toDataURL(); }

/* ---------- phone tab ---------- */
function orgNpcPts(T){ const d=new Date(), dow=(d.getUTCDay()+6)%7; let h=0; for(const ch of T.tag+d.getUTCFullYear()+Math.floor(d/6048e5)) h=(h*31+ch.charCodeAt(0))>>>0; return Math.round(T.base*(.6+(h%40)/100)*(dow+1)/7); }
function orgBoardHTML(){ const rows=(Array.isArray(ORG.board)?ORG.board:[]).map(o=>Object.assign({},o,{npc:false})).concat(ORG_NPC.map(T=>({name:T.name,tag:T.tag,emblem:T.emblem,pts:orgNpcPts(T),npc:true}))).sort((a,b)=>b.pts-a.pts).slice(0,10);
  return '<p class="small muted">This week’s board</p><ol class="org-board">'+rows.map((o,i)=>'<li class="'+(ORG.v&&ORG.v.org&&o.tag===ORG.v.org.tag&&o.name===ORG.v.org.name?'me':'')+'"><i>'+(i+1)+'</i><img class="px-spr" alt="" src="'+orgEmblemImg(o.emblem,2)+'"><span>'+esc(o.name)+' <small>['+esc(o.tag)+']'+(o.npc?' · house team':'')+'</small></span><b>'+o.pts+'</b></li>').join('')+'</ol>'; }
let ORG_DRAFT={c1:ORG_COLS[0],c2:'#c8a45c',sym:'star'};
function orgPhoneHTML(){ if(!orgOn()) return '<p class="muted" style="text-align:center">Sign in to found or join an organization.</p>';
  if(Date.now()-ORG.at>20e3&&!ORG.busy){ ORG.busy=true; orgRefresh().then(()=>{ ORG.busy=false; if(PHONE.cur==='org'&&document.querySelector('.ph-body')) phoneOpen('org'); }); }
  const V=ORG.v; if(!V) return '<p class="muted" style="text-align:center">Loading…</p>';
  if(!V.org){ const fee=nice(Math.max(1e6,cashNow()*.005));
    return '<p class="small muted">Found an organization with friends: a shared fund, team points from real play, trophies and a banner in your Headquarters.</p>'
      +'<div class="org-new"><img class="px-spr org-em" alt="" src="'+orgEmblemImg(ORG_DRAFT,4)+'"><div><input class="org-name" maxlength="24" placeholder="Name"><input class="org-tag" maxlength="4" placeholder="TAG"></div></div>'
      +'<div class="rg-btns">'+ORG_COLS.map(c=>'<button class="btn sm" style="background:'+c+'" data-a="orgCol" data-v="'+c+'" aria-label="Colour"></button>').join('')+'</div><div class="rg-btns">'+ORG_SYMS.map(s=>'<button class="btn sm '+(ORG_DRAFT.sym===s?'gold':'')+'" data-a="orgSym" data-v="'+s+'">'+s+'</button>').join('')+'</div>'
      +'<button class="btn gold wide" data-a="orgCreate" '+(S.bank<fee?'disabled':'')+'>Found it · '+esc(k$(fee))+'</button>'
      +'<div class="cw-join"><input class="cw-code org-code" maxlength="6" placeholder="CODE"><button class="btn" data-a="orgJoin">Join</button></div>'+orgBoardHTML(); }
  const O=V.org, me=V.me, boss=V.myRole!=='member', mine=V.members.find(m=>m.id===me);
  const wd=V.withdrawals.map(w=>'<div class="rg-card" style="--t:'+(w.status==='approved'?'#7af07a':w.status==='pending'?'#ffd84a':'#8a929e')+'"><div><b>'+esc(k$(w.amount))+'</b> <small>'+esc(w.byName)+(w.reason?' · '+esc(w.reason):'')+'</small><em>'+esc(w.status)+'</em></div>'
    +(w.status==='pending'&&boss&&w.by!==me?'<div class="rg-btns"><button class="btn gold" data-a="orgDecide" data-v="'+w.id+'" data-ok="1">Approve</button><button class="btn" data-a="orgDecide" data-v="'+w.id+'" data-ok="0">Deny</button></div>':'')
    +(w.status==='approved'&&w.by===me?'<div class="rg-btns"><button class="btn gold" data-a="orgClaim" data-v="'+w.id+'">Claim</button></div>':'')+'</div>').join('');
  return '<div class="org-head"><img class="px-spr" alt="" src="'+orgEmblemImg(O.emblem,4)+'"><div><b>'+esc(O.name)+'</b><small>['+esc(O.tag)+'] · code '+esc(O.code)+' · you: '+esc(V.myRole)+'</small></div></div>'
    +'<div class="cas-rep"><b>Shared fund</b><span>'+esc(fmt$(O.fund))+'</span><small>Week: '+V.week+' team points · deposits are shared; withdrawals need another officer’s OK</small></div>'
    +'<div class="rg-btns">'+[.01,.05,.1].map(f=>'<button class="btn" data-a="orgDep" data-v="'+f+'" '+(S.bank<1000?'disabled':'')+'>Deposit '+(f*100)+'% · '+esc(k$(nice(S.bank*f)))+'</button>').join('')+'</div>'
    +(O.fund>0?'<div class="rg-btns">'+[.1,.25,.5].map(f=>'<button class="btn ghost" data-a="orgReq" data-v="'+f+'">Request '+(f*100)+'% · '+esc(k$(Math.floor(O.fund*f)))+'</button>').join('')+'</div>':'')
    +(wd?'<p class="small muted">Withdrawals</p><div class="rg-list">'+wd+'</div>':'')
    +'<p class="small muted">Members</p><div class="rg-list">'+V.members.map(m=>'<div class="rg-card" style="--t:'+(m.role==='founder'?'#ffd84a':m.role==='officer'?'#c8a45c':'#8a929e')+'"><div><b>'+esc(m.name)+'</b> <small>'+esc(m.role)+'</small><em>'+m.pts+' pts</em></div>'
      +(V.myRole==='founder'&&m.id!==me?'<div class="rg-btns"><button class="btn sm" data-a="orgRole" data-v="'+m.id+'" data-r="'+(m.role==='officer'?'member':'officer')+'">'+(m.role==='officer'?'Make member':'Make officer')+'</button></div>':'')+'</div>').join('')+'</div>'
    +'<p class="small muted">Trophies</p><div class="org-tro">'+(V.trophies.map(t=>'<span>🏆 '+esc(t.label)+'</span>').join('')||'<span class="muted">None yet — earn points together.</span>')+'</div>'
    +orgBoardHTML()+'<p class="small muted">Log</p>'+V.log.slice(0,6).map(l=>'<p class="small">'+esc(l.text)+'</p>').join('')
    +'<button class="btn wide" data-a="orgLeave">Leave '+esc(O.tag)+'</button>'; }
phoneTab('org','Org',orgPhoneHTML);
const orgShow=r=>{ if(r){ ORG.v=r; ORG.at=Date.now(); S.org=r.org?{name:r.org.name,tag:r.org.tag,emblem:r.org.emblem,trophies:(r.trophies||[]).length}:null; save(); } phoneOpen('org'); };
Object.assign(ACT,{
  orgCol:el=>{ ORG_DRAFT.c1=el.dataset.v; orgKeep(); }, orgSym:el=>{ ORG_DRAFT.sym=el.dataset.v; orgKeep(); },
  orgCreate:async()=>{ const name=(document.querySelector('.org-name')||{}).value, tag=(document.querySelector('.org-tag')||{}).value, fee=nice(Math.max(1e6,cashNow()*.005)); if(S.bank<fee) return;
    const r=await orgCall('fg_org_create',{p_name:name,p_tag:String(tag||'').toUpperCase(),p_emblem:ORG_DRAFT}); if(!r) return; setBank(-fee); toast('🛡️ Founded '+r.org.name,'gold'); orgShow(r); },
  orgJoin:async()=>{ const r=await orgCall('fg_org_join',{p_code:(document.querySelector('.org-code')||{}).value}); if(r){ toast('🛡️ Joined '+r.org.name,'gold'); orgShow(r); } },
  orgDep:async el=>{ const amt=nice(S.bank*+el.dataset.v); if(amt<=0||S.bank<amt) return; setBank(-amt); const r=await orgCall('fg_org_deposit',{p_amount:amt}); if(!r){ setBank(amt); return; } orgShow(r); },   // refund if the server refused
  orgReq:async el=>{ const amt=Math.floor(ORG.v.org.fund*+el.dataset.v); const r=await orgCall('fg_org_request',{p_amount:amt,p_reason:'From the phone'}); if(r) orgShow(r); },
  orgDecide:async el=>{ const r=await orgCall('fg_org_decide',{p_req:el.dataset.v,p_ok:el.dataset.ok==='1'}); if(r) orgShow(r); },
  orgClaim:async el=>{ const r=await orgCall('fg_org_claim',{p_req:el.dataset.v}); if(r&&r.amount){ setBank(r.amount); toast('💰 +'+k$(r.amount)+' from the fund','gold'); } orgShow(await orgRefresh()); },
  orgRole:async el=>{ const r=await orgCall('fg_org_role',{p_player:el.dataset.v,p_role:el.dataset.r}); if(r) orgShow(r); },
  orgLeave:async()=>{ const r=await orgCall('fg_org_leave'); if(r){ ORG.v=r; S.org=null; save(); toast('You left the organization','gold'); phoneOpen('org'); } } });
function orgKeep(){ const n=(document.querySelector('.org-name')||{}).value, t=(document.querySelector('.org-tag')||{}).value; phoneOpen('org'); const a=document.querySelector('.org-name'), b=document.querySelector('.org-tag'); if(a) a.value=n||''; if(b) b.value=t||''; }

/* ---------- team points from real play (server caps each member per day) ---------- */
function orgPts(kind){ if(!orgOn()||!S.org) return; orgCall('fg_org_points',{p_kind:kind},true).then(r=>{ if(r&&r.added) toast('🛡️ +'+r.added+' team points for '+S.org.tag,'gold'); }); }
fgOn('operation',e=>{ if(e.ok) orgPts(e.coop?'coop':'op'); });
fgOn('tourney',e=>orgPts(e.place===1?'tourney_win':'tourney'));
fgOn('golf',e=>{ if(e.holes>=3&&e.rel<=0) orgPts('golf_par'); });
fgOn('race',e=>{ if(e.place===1) orgPts('race_win'); });
fgOn('hunt',e=>{ if(e.ratio>=.6) orgPts('hunt'); });
fgOn('blackjack',e=>{ if(e.wins&&Date.now()-ORG.lastCasino>120e3){ ORG.lastCasino=Date.now(); orgPts('casino'); } });
// refresh the cached banner once per session when signed in
setTimeout(()=>{ if(orgOn()) orgRefresh(); },4000);
