// 🏴 Consensual simulated safe-house raids (spec 23, 120) on supabase/update-31-raids.sql.
// Defenders opt in by publishing a defence snapshot of their real Headquarters (facilities, patrol dogs, guard staff,
// cameras, security standing). Attackers offer a raid with an optional equal stake; the defender must accept. The raid is
// played with the operations engine at a lodge laid out like theirs: their guards patrol, their dogs (with their levels and
// specialities) hunt you, their cameras sweep, and their facilities make the safe harder. Plant your flag and crack the
// safe, then get out. Only the agreed stake changes hands, claimed once each; nothing either player owns is touched.
const RAID={v:null,at:0,busy:false,cur:null};
const raidOn=()=>typeof cloudOn==='function'&&cloudOn()&&PROF.me&&PROF.me.token;
async function raidCall(fn,args,quiet){ if(!raidOn()) return null; try{ const r=await rpc(fn,Object.assign({p_token:PROF.me.token},args||{}));
    if(r&&r.error){ if(!quiet) toast('Raids: '+({no_player:'no player with that name',not_open:'they aren’t taking raids',self:'you can’t raid yourself',already:'you already raided them recently',daily_limit:'three raid offers a day',not_settled:'not settled yet',already_claimed:'already collected',bad_stake:'bad stake'}[r.error]||r.error),'gold'); return null; } return r; }
  catch(e){ if(!quiet) toast('Couldn’t reach the raid server','gold'); return null; } }
// the snapshot: derived from your real HQ; no property, inventory or money
function raidLayout(){ const H=shS(); return {fac:Object.keys(H.fac),guards:H.staff.filter(s=>s.role==='guard'&&s.loyal>=15).length,chief:H.staff.some(s=>s.role==='chief'&&s.loyal>=15)?1:0,
  dogs:H.dogs.filter(d=>d.role==='patrol'&&d.loyal>=15).slice(0,3).map(d=>({name:d.name,breed:d.breed,spec:d.spec,lvl:d.lvl})),cams:Math.min(4,camsOwned()),rating:Math.round(H.rating)}; }
async function raidRefresh(){ const r=await raidCall('fg_raid_get',{},true); if(r){ RAID.v=r; RAID.at=Date.now(); } return r; }

/* ---------- phone tab ---------- */
function raidPhoneHTML(){ if(!raidOn()) return '<p class="muted" style="text-align:center">Sign in to raid friends’ headquarters (with their consent).</p>';
  if(Date.now()-RAID.at>15e3&&!RAID.busy){ RAID.busy=true; raidRefresh().then(()=>{ RAID.busy=false; if(PHONE.cur==='raids'&&document.querySelector('.ph-body')) phoneOpen('raids'); }); }
  const V=RAID.v; if(!V) return '<p class="muted" style="text-align:center">Loading…</p>'; const L=raidLayout(), stake=nice(Math.max(10000,Math.min(5e8,cashNow()*.01)));
  const row=x=>{ const st=x.status, att=x.role==='attacker', res=x.result; let act='';
    if(!att&&st==='offered') act='<button class="btn gold" data-a="raidAns" data-v="'+x.id+'" data-ok="1" '+(S.bank<x.stake?'disabled':'')+'>Accept'+(x.stake?' · stake '+esc(k$(x.stake)):'')+'</button><button class="btn" data-a="raidAns" data-v="'+x.id+'" data-ok="0">Decline</button>';
    if(att&&st==='accepted') act='<button class="btn gold" data-a="raidGo" data-v="'+x.id+'">Raid now</button>';
    if(!x.claimed&&(st==='done'||(att&&(st==='declined'||st==='expired')))) act='<button class="btn" data-a="raidClaim" data-v="'+x.id+'">'+(st==='done'?'Settle':'Refund')+'</button>';
    return '<div class="rg-card" style="--t:'+(att?'#ff9c88':'#6af0ff')+'"><div><b>'+(att?'You → ':'')+esc(x.other)+(att?'':' → you')+'</b><small>'+(x.stake?'stake '+esc(k$(x.stake)):'friendly')+'</small><em>'+esc(st)+(res?(res.ok?' · raider won':' · defence held'):'')+'</em></div>'+(act?'<div class="rg-btns">'+act+'</div>':'')+'</div>'; };
  return '<div class="cas-rep"><b>Your HQ defence</b><span>'+(V.open?'Open to raids':'Closed')+'</span><small>'+L.fac.length+' facilities · '+L.guards+' guards · '+L.dogs.length+' patrol dogs · '+L.cams+' cameras · standing '+L.rating+'</small></div>'
    +'<div class="rg-btns"><button class="btn '+(V.open?'':'gold')+'" data-a="raidPub" data-v="1">'+(V.open?'Update snapshot':'Open my HQ to raids')+'</button>'+(V.open?'<button class="btn ghost" data-a="raidPub" data-v="0">Close</button>':'')+'</div>'
    +'<p class="small muted">Raid someone (they must accept). Only the stake you both agree changes hands.</p><div class="cw-join"><input class="cw-code raid-name" maxlength="24" placeholder="Player name" style="letter-spacing:0;font-size:15px"></div>'
    +'<div class="rg-btns"><button class="btn" data-a="raidOffer" data-v="0">Offer friendly raid</button><button class="btn gold" data-a="raidOffer" data-v="'+stake+'" '+(S.bank<stake?'disabled':'')+'>Offer · stake '+esc(k$(stake))+'</button></div>'
    +(V.raids.length?'<div class="rg-list">'+V.raids.map(row).join('')+'</div>':'<p class="small muted">No raids this week.</p>'); }
phoneTab('raids','Raids',raidPhoneHTML);
const raidShow=r=>{ if(r){ RAID.v=r; RAID.at=Date.now(); } phoneOpen('raids'); };
Object.assign(ACT,{
  raidPub:async el=>{ const r=await raidCall('fg_raid_publish',{p_layout:raidLayout(),p_open:el.dataset.v==='1'}); if(r){ toast(el.dataset.v==='1'?'🏴 Your HQ is open to raids':'Raids closed','gold'); raidShow(r); } },
  raidOffer:async el=>{ const name=(document.querySelector('.raid-name')||{}).value, stake=+el.dataset.v||0; if(stake&&S.bank<stake) return; if(stake) setBank(-stake);   // escrowed; refunded if declined/expired
    const r=await raidCall('fg_raid_offer',{p_name:name,p_stake:stake}); if(!r){ if(stake) setBank(stake); return; } toast('🏴 Raid offered to '+name,'gold'); raidShow(r); },
  raidAns:async el=>{ const x=RAID.v.raids.find(z=>z.id===el.dataset.v), ok=el.dataset.ok==='1'; if(ok&&x.stake&&S.bank<x.stake) return;
    if(ok){ await raidCall('fg_raid_publish',{p_layout:raidLayout(),p_open:true},true); if(x.stake) setBank(-x.stake); }
    const r=await raidCall('fg_raid_answer',{p_id:x.id,p_ok:ok}); if(!r){ if(ok&&x.stake) setBank(x.stake); return; } raidShow(r); },
  raidClaim:async el=>{ const r=await raidCall('fg_raid_claim',{p_id:el.dataset.v}); if(r){ if(r.amount) setBank(r.amount); const x=RAID.v.raids.find(z=>z.id===el.dataset.v);
      if(r.status==='done'&&x&&x.role==='defender'&&r.result&&!r.result.ok){ shS().dogs.filter(d=>d.role==='patrol').forEach(d=>shDogXP(d,15)); shS().staff.filter(s=>s.role==='guard').forEach(s=>shStaffXP(s,15)); shS().rating=Math.min(100,shS().rating+3); save(); toast('🛡️ Your defence held — your dogs and guards learned from it','gold'); }
      toast(r.amount?'💰 +'+k$(r.amount):'Settled','gold'); raidShow(await raidRefresh()); } },
  raidGo:el=>{ const x=RAID.v.raids.find(z=>z.id===el.dataset.v); if(!x||!x.layout) return; closeModal(); raidStart(x); } });

/* ---------- playing a raid with the operations engine ---------- */
function raidStart(x){ const L=x.layout||{}; if(!GR.open){ openGrounds(); setTimeout(()=>raidStart(x),900); return; } if(grScene()) return;
  const nf=(L.fac||[]).length; OPS_JOBS.raid={name:'Raid: '+x.other+'’s HQ',tier:2,rank:0,loc:'raid',fac:'raid',raid:true,raidId:x.id,def:L,door:()=>{ const h=opDoor('home'); return [h[0],h[1]]; },
    guards:Math.max(1,(L.guards||0)+Math.floor((L.rating||50)/40)),stages:[{k:'hold',label:'Plant your flag',t:2.4},{k:'vault',dials:3+(nf>=4?1:0)+((L.rating||0)>=70?1:0)}],par:110};
  OPS_PLAN={job:'raid',app:OPS_PLAN&&OPS_PLAN.app||'quiet',crew:(OPS_PLAN&&OPS_PLAN.crew||[]).slice(0,2),kit:(OPS_PLAN&&OPS_PLAN.kit||[]).slice(0,typeof opsKitMax==='function'?opsKitMax():3)}; RAID.cur=x; opsStart(OPS_PLAN); }
// called by opsEnter: their dogs, cameras and chief join the defence
function raidEnter(r){ const L=r.J.def||{}, D=r.D; r.comp=null; r.take=0;
  (L.dogs||[]).forEach((d,i)=>{ const g=stActor('rdog'+i,{name:d.name,speed:40+d.lvl*3}); g.pet={species:'dog',breed:d.breed||'husky',tier:0}; stPlace(g,...r.loop[(i+2)%4]); g.wp=(i+3)%4; g.susp=0; g.stun=0; g.dog=1; stGo(g,...r.loop[g.wp]); r.guards.push(g); });
  const posts=[[0,3],[9,2],[-9,2],[0,-6]].slice(0,L.cams||0); posts.forEach((p,i)=>{ const q=wdNearPass(D[0]+p[0],D[1]+p[1])||D; const c=stActor('rcam'+i,{name:''}); stPlace(c,...q); c.hidden=true; c.cam=1; c.ph=i*1.7; c.susp=0; c.stun=0; r.guards.push(c); });
  if(L.chief) r.guards.forEach(g=>{ if(!g.cam) g.speed*=1.15; });
  const pl=(n,w)=>n+' '+w+(n===1?'':'s'); setTimeout(()=>opsSay('Their HQ: '+pl(r.guards.filter(g=>!g.dog&&!g.cam).length,'guard')+', '+pl((L.dogs||[]).length,'dog')+', '+pl(L.cams||0,'camera')+'.'),500); }
async function raidDone(r,ok,stars){ const x=RAID.cur; opsUseKit(r); opsCrewAfter(r,ok); const O=opsS(); if(ok){ O.xp+=40+stars*10; } save(); opsClear(); RAID.cur=null;
  const res=await raidCall('fg_raid_finish',{p_id:r.J.raidId,p_ok:ok,p_stars:ok?stars:0}); fgEmit('raid',{ok,stars});
  modal('<div class="cel"><div class="cel-t">'+(ok?'Raid successful':'Caught in their HQ')+'</div><p style="text-align:center">'+(ok?'★'.repeat(stars)+'☆'.repeat(3-stars)+'<br>':'')+(x&&x.stake?(ok?'You win the '+esc(k$(x.stake*2))+' pot — settle it in Raids.':'Their defence wins the pot.'):'Friendly raid — bragging rights only.')+'<br><span class="muted">Nothing either of you owns was touched.</span></p><div class="fgm-row"><button class="btn gold" data-a="raidAfter">'+(x&&x.stake&&ok?'Settle':'Done')+'</button></div></div>');
  RAID.at=0; }
ACT.raidAfter=()=>{ closeModal(); phoneOpen('raids'); };
