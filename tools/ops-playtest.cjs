// Headless playtest of the operations career. Usage: python3 -m http.server 8765 & node tools/ops-playtest.cjs [screenshotDir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const D=process.argv[2]||'/tmp'; const z=ms=>p.waitForTimeout(ms); const out={};
await p.goto('http://localhost:8765/');await z(2000);
await p.evaluate(()=>{ S.bank=5e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; save(); openGrounds(); }); await z(1000); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} });
// unlock through the Cellar bar, hire crew and buy kit from the phone
out.unlock=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); btCasino().found.cellar=1; btCasino().mem.cellar=1; btCasino().found.boathouse=1; btCasino().found.gilt=1; casInterior('cellar'); casUse('bar','cellar'); await z(2200); casLeave();
  phoneOpen('ops'); await z(200); for(const id of ['hobb','nell','brick']) document.querySelector('[data-a=opsHire][data-v='+id+']').click(), await z(150);
  for(const k of ['scanner','smoke','token','disguise']) { document.querySelector('[data-a=opsBuy][data-v='+k+']')?.click(); await z(150); } closeModal();
  const lodge=casSpots().lodge, t=ixHit(lodge.x*16+20,lodge.y*16+20); return {unlocked:!!S.ops.unlocked,crew:Object.keys(S.ops.crew).filter(k=>S.ops.crew[k].hired),kit:S.ops.kit,lodgeMenu:t.actions.map(a=>a.label)}; });
const run=async(job,app,crew,kit,script)=>p.evaluate(async([job,app,crew,kit,script])=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); OPS_PLAN={job,app,crew,kit}; S.ops.cd={}; opsBoard(); await z(200); const go=document.querySelector('[data-a=opsGo]'); if(go.disabled) return {disabled:true}; go.click(); await z(300);
  const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; await z(400); const b0=S.bank; const res={phase:r.phase,guards:r.guards&&r.guards.length,comp:r.comp,alarm:r.alarm};
  const freeze=()=>r.guards.forEach(g=>{ g.stun=99; });
  const stageDo=async()=>{ for(let k=0;k<20&&r.phase==='entry'&&!r.dead;k++){ const st=r.J.stages[r.stage];
      if(st.k==='hold'){ GR.me.x=r.obj[0]*16+8; GR.me.y=r.obj[1]*16+15; r.hold=true; await z(st.t*1000+500); r.hold=false; }
      else if(st.k==='lift'){ const c=opsCourier(r); c.path=[]; c.look=[1,0]; GR.me.x=c.x-12; GR.me.y=c.y; r.hold=true; for(let i=0;i<30&&r.stage===0;i++){ c.path=[]; c.look=[1,0]; GR.me.x=c.x-12; GR.me.y=c.y; await z(100);} r.hold=false; }
      else if(st.k==='vault'){ GR.me.x=r.obj[0]*16+8; GR.me.y=r.obj[1]*16+15; opsDialOpen(r); res.dials=r.dial&&r.dial.n; res.zone=r.dial&&r.dial.zone; if(script==='miss'){ r.dial.ang=(r.dial.targets[0]+180)%360; opsDialTap(r); res.tamper=r.alarmMeter; }
        while(r.dial){ r.dial.ang=r.dial.targets[r.dial.i]; opsDialTap(r); await z(60); } } } };
  if(script==='bust'){ r.stam=0; for(const g of r.guards) g.stun=0; await z(200); if(!r.alarm) opsAlarm(r); const g=r.guards[0]; g.x=GR.me.x+5; g.y=GR.me.y; await z(2600); res.busted=!OPS.run; res.retry=!!document.querySelector('[data-a=opsRetry]'); res.heat=Math.round(opsHeat(r.J.loc)); closeModal(); return res; }
  if(script==='grab'){ for(const g of r.guards) g.stun=0; if(!r.alarm) opsAlarm(r); const g=r.guards[0]; g.stun=0; g.x=GR.me.x+5; g.y=GR.me.y; await z(400); res.grabbed=!!r.grab; const st0=r.stam; r.hud.querySelector('[data-b="0"]').click(); res.shoved=st0-r.stam; res.stunned=g.stun>0; }
  freeze(); await stageDo(); if(script==='cpbust'&&!r.dead){ r.stam=0; opsAlarm(r); r.guards.forEach(g=>g.stun=0); const g=r.guards[0]; g.stun=0; g.x=GR.me.x+4; g.y=GR.me.y; await z(2600); res.cp=!!document.querySelector('[data-a=opsRetry]'); if(res.cp){ document.querySelector('[data-a=opsRetry]').click(); await z(500); res.resumedStage=OPS.run&&OPS.run.stage; const r2=OPS.run; r2.guards.forEach(g=>g.stun=99); r2.dial=null; GR.me.x=r2.obj[0]*16+8; GR.me.y=r2.obj[1]*16+15; opsDialOpen(r2); while(r2.dial){ r2.dial.ang=r2.dial.targets[r2.dial.i]; opsDialTap(r2); await z(60);} GR.me.x=r2.exit[0]*16+8; GR.me.y=r2.exit[1]*16+15; await z(500); } }
  else { res.escape=r.phase; GR.me.x=r.exit[0]*16+8; GR.me.y=r.exit[1]*16+15; await z(500); }
  res.done=!OPS.run; res.gain=S.bank-b0; res.modal=document.querySelector('#fgModal .cel-t')?.textContent; res.stars=S.ops.done[job]&&S.ops.done[job].stars; res.xp=S.ops.xp; res.heat=Math.round(opsHeat(OPS_JOBS[job].loc)); closeModal(); return res; },[job,app,crew,kit,script]);
// screenshot an entry mid-run
await p.evaluate(()=>{ OPS_PLAN={job:'tack',app:'quiet',crew:['hobb','nell'],kit:['noise','scanner']}; opsStart(OPS_PLAN); const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; }); await z(1200);
await p.evaluate(()=>{ const r=OPS.run; GR.me.x=r.obj[0]*16+8+20; GR.me.y=r.obj[1]*16+40; }); await z(900); await p.screenshot({path:D+'/o1.png'}); await p.evaluate(()=>opsClear());
out.tack=await run('tack','quiet',['hobb'],['noise'],'');
await p.evaluate(()=>{ S.ops.xp=Math.max(S.ops.xp,160); });
out.gun=await run('gunroom','quiet',['nell'],['token','scanner'],'miss');
out.grab=await run('counting','loud',['brick'],['smoke'],'grab');
out.bust=await run('tack','social',[],[],'bust');
await p.evaluate(()=>{ S.ops.xp=Math.max(S.ops.xp,800); S.ops.heat.boathouse={v:70,at:Date.now()}; });
out.denied=await p.evaluate(()=>{ btCasino().mem.boathouse=1; const s=casSpots().boathouse; const t=ixHit(s.x*16+20,s.y*16+20); return t.actions.map(a=>a.label); });
out.gilt=await run('giltvault','quiet',['hobb','nell'],['scanner'],'cpbust');
await p.evaluate(()=>phoneOpen('ops')); await z(300); out.phone=await p.evaluate(()=>document.querySelector('.ph-body').textContent.slice(0,240)); await p.screenshot({path:D+'/o2.png'});
console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1));await b.close();})();
