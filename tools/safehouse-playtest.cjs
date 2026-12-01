// Headless playtest of safe house & security. Usage: python3 -m http.server 8765 & node tools/safehouse-playtest.cjs [screenshotDir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const D=process.argv[2]||'/tmp'; const z=ms=>p.waitForTimeout(ms); const out={};
await p.goto('http://localhost:8765/');await z(2000);
await p.evaluate(()=>{ S.bank=5e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; S.lodge.camsBought=Math.max(2,S.lodge.camsBought||0); save(); openGrounds(); }); await z(1000); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} });
out.gates=await p.evaluate(()=>Object.fromEntries(Object.entries(SH_FAC).map(([k,F])=>[k,F.ok()])));
out.lodgeMenu=await p.evaluate(()=>{ const l=casSpots().lodge; return ixHit(l.x*16+20,l.y*16+20).actions.map(a=>a.label); });
// unlock enough to build everything: ops rank, casino rep
await p.evaluate(()=>{ opsS().unlocked=1; opsS().xp=400; btCasino().rep=40; S.lodge.giftHome=Math.max(S.lodge.giftHome||0,3); save(); });
out.build=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); shOpen(); await z(300); for(const k of Object.keys(SH_FAC)){ shStation(k); await z(80); document.querySelector('[data-a=shBuild]')?.click(); await z(250); } return {fac:shS().fac,dogs:shS().dogs.map(d=>d.name+':'+d.breed)}; });
await z(600); await p.screenshot({path:D+'/h1.png'});
out.staff=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const b0=S.bank; for(const r of ['guard','technician']) shHire(r); shS().payDay='x'; shS().payAt=Date.now()-864e5; shPayday(); return {staff:shS().staff.map(s=>s.name+':'+s.role),paid:b0-S.bank>0}; });
out.drill=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const d=shS().dogs[0]; const x0=d.xp+d.lvl*1000; shDrill(d.id); for(let i=0;i<6;i++){ const want=document.querySelector('.sh-cmd').textContent.replace('!',''); document.querySelector('[data-a=shCmd][data-v="'+want+'"]').click(); await z(50);} await z(200); const txt=document.querySelector('.sh-drill').textContent; closeModal(); return {txt,gained:(d.xp+d.lvl*1000)-x0}; });
await p.evaluate(()=>shClose()); await z(400);
// incidents: intruder with patrol dog + guard
out.intruder=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); shIncident('intruder'); const n=SHI.actors.length; for(let i=0;i<60&&SHI.inc;i++) await z(300); return {actors:n,log:shS().log[0].text,rating:shS().rating}; });
out.visitor=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); shS().staff=shS().staff.filter(s=>s.role!=='guard'); shS().dogs.forEach(d=>d.role='ops'); shIncident('visitor'); SHI.inc.truth='salesman'; const a=SHI.inc.a; for(let i=0;i<40&&a.path.length;i++) await z(250); GR.me.x=a.x-14; GR.me.y=a.y; const t=ixHit(a.x,a.y-8); const labels=t&&t.actions.map(x=>x.label); t.actions[0].fn(); await z(200); const k0=JSON.stringify(opsS().kit); document.querySelector('[data-a=shBuyOff]').click(); await z(200); return {labels,kitBefore:k0,kitAfter:JSON.stringify(opsS().kit),log:shS().log[0].text}; });
out.malf=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); shS().staff=shS().staff.filter(s=>s.role!=='technician'); shIncident('malfunction'); const f=SHI.inc.fix; GR.me.x=f[0]*16+8; GR.me.y=f[1]*16+15; for(let i=0;i<30&&SHI.inc;i++) await z(200); return shS().log[0].text; });
out.delivery=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); shIncident('delivery'); const a=SHI.inc.a; for(let i=0;i<40&&a.path.length;i++) await z(250); GR.me.x=a.x-14; GR.me.y=a.y; ixHit(a.x,a.y-8).actions[0].fn(); return shS().log[0].text; });
// cameras
await p.evaluate(()=>{ shIncident('intruder'); }); await z(1500);
await p.evaluate(()=>shSurvMenu()); await z(600); await p.screenshot({path:D+'/h2.png'}); out.cams=await p.evaluate(()=>document.querySelectorAll('[data-a=shCam]').length); await p.evaluate(()=>{ closeModal(); SHI.inc=null; SHI.actors=[]; });
// operations integration: intel, dog, garage, kit slots, tackle
out.ops=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const d=shS().dogs[0]; d.role='ops'; d.spec='guard'; OPS_PLAN=null; opsBoard(); await z(200); const intel=document.querySelector('#fgModal').textContent.match(/Intel:[^.]*/); const dogRow=!!document.querySelector('[data-a=shOpsDog]');
  OPS_PLAN.kit=[]; ['noise','scanner','smoke','token'].forEach(k=>{ opsS().kit[k]=opsS().kit[k]||1; }); for(const k of ['noise','scanner','smoke','token']) ACT.opsKit({dataset:{v:k}}); const kitN=OPS_PLAN.kit.length; const comp=OPS_PLAN.comp;
  closeModal(); opsStart(OPS_PLAN); const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; await z(400); const dogActor=!!STG.actors.get('opsdog'); r.stam=0; opsAlarm(r); const g=r.guards.find(g=>!g.dog); r.guards.forEach(x=>x.stun=99); g.stun=0; g.x=GR.me.x+4; g.y=GR.me.y; await z(300);
  const tackled=g.stun>0&&!r.grab; const res={intel:intel&&intel[0],dogRow,kitN,comp,runComp:r.comp,dogActor,tackled,esc:r.alarmMax,exitDist:Math.round(Math.hypot(r.exit[0]-r.D[0],r.exit[1]-r.D[1]))}; opsClear(); return res; });
out.hunt=await p.evaluate(()=>{ const d=shS().dogs[0]; d.role='hunt'; d.spec='retriever'; const b0=S.bank; fgEmit('hunt',{marsh:0,hits:5,total:8,ratio:.6}); return S.bank-b0; });
out.phone=await p.evaluate(async()=>{ phoneOpen('security'); await new Promise(r=>setTimeout(r,200)); return document.querySelector('.ph-body').textContent.slice(0,160); });
console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1));await b.close();})();
