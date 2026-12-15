// Two-player consensual raid playtest against an in-memory fake of the raid RPCs (never calls production).
// Two-player consensual raid playtest against an in-memory fake of supabase/update-31-raids.sql (never calls production).
const {chromium}=require('playwright');
const P={tA:{id:'A',name:'Ace'},tB:{id:'B',name:'Bea'}}; const byName=n=>Object.values(P).find(p=>p.name.toLowerCase()===String(n).trim().toLowerCase());
const DB={def:{},raids:[]}; let n=0;
const list=me=>({me,open:!!(DB.def[me]&&DB.def[me].open),raids:DB.raids.filter(r=>r.att===me||r.def===me).map(r=>({id:r.id,role:r.att===me?'attacker':'defender',other:P['t'+(r.att===me?r.def:r.att)].name,stake:r.stake,status:r.status,layout:r.att===me&&r.status==='accepted'?r.layout:null,result:r.result,claimed:r.att===me?r.ac:r.dc})).reverse()});
const fake={
  fg_raid_get:a=>list(P[a.p_token].id),
  fg_raid_publish:a=>{ const me=P[a.p_token].id; DB.def[me]={layout:a.p_layout,open:a.p_open}; return list(me); },
  fg_raid_offer:a=>{ const me=P[a.p_token].id, d=byName(a.p_name); if(!d) return {error:'no_player'}; if(d.id===me) return {error:'self'}; if(!(DB.def[d.id]&&DB.def[d.id].open)) return {error:'not_open'}; if(DB.raids.some(r=>r.att===me&&r.def===d.id&&['offered','accepted'].includes(r.status))) return {error:'already'};
    DB.raids.push({id:'R'+(++n),att:me,def:d.id,stake:a.p_stake||0,status:'offered',ac:false,dc:false}); return list(me); },
  fg_raid_answer:a=>{ const me=P[a.p_token].id, r=DB.raids.find(x=>x.id===a.p_id&&x.def===me); if(!r||r.status!=='offered') return {error:'not_open'}; if(a.p_ok){ r.status='accepted'; r.layout=JSON.parse(JSON.stringify(DB.def[me].layout)); } else r.status='declined'; return list(me); },
  fg_raid_finish:a=>{ const me=P[a.p_token].id, r=DB.raids.find(x=>x.id===a.p_id&&x.att===me&&x.status==='accepted'); if(!r) return {error:'not_accepted'}; r.status='done'; r.result={ok:!!a.p_ok,stars:a.p_stars||0}; return list(me); },
  fg_raid_claim:a=>{ const me=P[a.p_token].id, r=DB.raids.find(x=>x.id===a.p_id); const att=r.att===me; if(att?r.ac:r.dc) return {error:'already_claimed'}; let amt=0;
    if(r.status==='done') amt=(r.result.ok===att)?r.stake*2:0; else if(att&&r.status==='declined') amt=r.stake; else return {error:'not_settled'}; if(att) r.ac=true; else r.dc=true; return {amount:amt,result:r.result,status:r.status}; } };
(async()=>{ const b=await chromium.launch(); const D=process.argv[2]||'/tmp'; const errs=[]; const out={};
  const mk=async tok=>{ const ctx=await b.newContext({viewport:{width:390,height:844}}); await ctx.route('**/rest/v1/**',async route=>{ const u=route.request().url(), fn=(u.match(/rpc\/([a-z_0-9]+)/)||[])[1]; let body={}; try{ body=JSON.parse(route.request().postData()||'{}'); }catch(e){}
      await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fn&&fake[fn]?fake[fn](body):{})}); });
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(tok+': '+e.message+' '+(e.stack||'').split('\n')[1])); await p.goto('http://localhost:8765/'); await p.waitForTimeout(2000);
    await p.evaluate(tok=>{ PROF.me={token:tok,name:tok}; S.bank=1e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; opsS().unlocked=1; S.lodge.camsBought=2; save(); openGrounds(); },tok); await p.waitForTimeout(900); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} }); return p; };
  const A=await mk('tA'), B=await mk('tB');
  // defender builds a real defence and opens up
  out.publish=await B.evaluate(async()=>{ const H=shS(); H.fac={surv:1,kennel:1,staffq:1,opsroom:1}; shDogAdd({name:'Rex',breed:'husky',spec:'guard',role:'patrol',lvl:4}); H.staff=[{id:'s1',role:'guard',name:'Collins',lvl:2,xp:0,loyal:70},{id:'s2',role:'chief',name:'Mabel',lvl:1,xp:0,loyal:70}]; H.rating=72; save();
    phoneOpen('raids'); await new Promise(r=>setTimeout(r,700)); await ACT.raidPub({dataset:{v:'1'}}); return {open:RAID.v.open,layout:raidLayout()}; });
  const play=async(win)=>A.evaluate(async win=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); await raidRefresh(); phoneOpen('raids'); await z(300); const x=RAID.v.raids.find(r=>r.status==='accepted'); ACT.raidGo({dataset:{v:x.id}}); await z(500);
    const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; await z(700); const info={job:r.J.name,guards:r.guards.filter(g=>!g.dog&&!g.cam).length,dogs:r.guards.filter(g=>g.dog).length,cams:r.guards.filter(g=>g.cam).length,dials:r.J.stages[1].dials,comp:r.comp,take:r.take};
    if(!win){ r.stam=0; opsAlarm(r); r.guards.forEach(g=>{ g.stun=0; }); const g=r.guards.find(g=>!g.dog&&!g.cam); g.x=GR.me.x+4; g.y=GR.me.y; await z(2600); info.ended=!OPS.run; await z(500); info.modal=document.querySelector('#fgModal .cel-t')?.textContent; return info; }
    r.guards.forEach(g=>{ if(!g.cam) g.stun=999; else g.jam=999; }); GR.me.x=r.obj[0]*16+8; GR.me.y=r.obj[1]*16+15; r.hold=true;
    for(let tick=0;tick<120&&r.stage===0;tick++)await z(100);
    r.hold=false;
    if(r.stage!==1)throw Error('First objective did not finish: '+r.phase);
    opsDialOpen(r); while(r.dial){ r.dial.ang=r.dial.targets[r.dial.i]; opsDialTap(r); await z(60); }
    GR.me.x=r.exit[0]*16+8; GR.me.y=r.exit[1]*16+15; for(let tick=0;tick<50&&OPS.run;tick++)await z(100);
    if(OPS.run)throw Error('Raid still active: '+r.phase);
    info.ended=!OPS.run; info.modal=document.querySelector('#fgModal .cel-t')?.textContent; return info; },win);
  // raid 1: staked, attacker wins
  out.offer=await A.evaluate(async()=>{ phoneOpen('raids'); await new Promise(r=>setTimeout(r,700)); document.querySelector('.raid-name').value='Bea'; const btn=document.querySelector('[data-a=raidOffer]:not([data-v="0"])'); const stake=+btn.dataset.v, b0=S.bank; await ACT.raidOffer(btn); return {stake,escrow:b0-S.bank}; });
  out.accept=await B.evaluate(async()=>{ await raidRefresh(); const x=RAID.v.raids[0]; const b0=S.bank; await ACT.raidAns({dataset:{v:x.id,ok:'1'}}); return {status:RAID.v.raids[0].status,escrow:b0-S.bank}; });
  await A.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); await raidRefresh(); const x=RAID.v.raids.find(r=>r.status==='accepted'); ACT.raidGo({dataset:{v:x.id}}); await z(500); const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; await z(900); GR.me.x=r.obj[0]*16+8; GR.me.y=r.obj[1]*16+15+40; }); await A.waitForTimeout(1200); await A.screenshot({path:D+'/raid0.png'}); await A.evaluate(()=>opsClear());
  out.raid1=await play(true);
  await A.screenshot({path:D+'/raid1.png'});
  out.settle1=await A.evaluate(async()=>{ closeModal(); await raidRefresh(); const x=RAID.v.raids[0]; const b0=S.bank; await ACT.raidClaim({dataset:{v:x.id}}); const got=S.bank-b0; const again=await raidCall('fg_raid_claim',{p_id:x.id},true); return {got,again}; });
  // raid 2: friendly, attacker busted → defender's dogs/guards learn
  await A.evaluate(async()=>{ phoneOpen('raids'); await new Promise(r=>setTimeout(r,400)); document.querySelector('.raid-name').value='Bea'; await ACT.raidOffer({dataset:{v:'0'}}); });
  await B.evaluate(async()=>{ await raidRefresh(); const x=RAID.v.raids.find(r=>r.status==='offered'); await ACT.raidAns({dataset:{v:x.id,ok:'1'}}); });
  out.raid2=await play(false);
  out.defend=await B.evaluate(async()=>{ await raidRefresh(); const x=RAID.v.raids.find(r=>r.status==='done'&&r.result&&!r.result.ok); const xp0=shS().dogs[0].xp+shS().dogs[0].lvl*100, r0=shS().rating; await ACT.raidClaim({dataset:{v:x.id}}); const d=shS().dogs[0]; return {dogXP:(d.xp+d.lvl*100)-xp0,rating:shS().rating-r0}; });
  await B.screenshot({path:D+'/raid2.png'});
  console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1)); await b.close(); })();
