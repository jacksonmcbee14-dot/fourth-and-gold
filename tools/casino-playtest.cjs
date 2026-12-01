// Headless playtest of the casino circuit + blackjack tournaments. Usage: python3 -m http.server 8765 & node tools/casino-playtest.cjs [screenshotDir]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const D=process.argv[2]||'/tmp'; const z=ms=>p.waitForTimeout(ms); const out={};
await p.goto('http://localhost:8765/');await z(2000);
await p.evaluate(()=>{ S.bank=2e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; save(); openGrounds(); }); await z(1200); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} });
out.spots=await p.evaluate(()=>JSON.stringify(casSpots()));
// walk up to the Boathouse: discovered + solid walls
out.boat=await p.evaluate(async()=>{ const s=casSpots().boathouse; GR.me.x=s.door[0]*16+8; GR.me.y=(s.door[1]+1)*16+15; GR.me.path=[]; await new Promise(r=>setTimeout(r,800));
  return {found:!!S.casino.found.boathouse, solid:!wdFree(s.x*16+24,s.y*16+30)}; });
await p.screenshot({path:D+'/c1.png'});
out.door=await p.evaluate(()=>{ const s=casSpots().boathouse; const t=ixHit(s.x*16+20,s.y*16+20); return t&&t.actions.map(a=>a.label+(a.off?'(off)':'')).join(' | '); });
out.vouch=await p.evaluate(async()=>{ rgAdj('teddy',{f:40}); const s=casSpots().boathouse; const t=ixHit(s.x*16+20,s.y*16+20); t.actions[0].fn(); await new Promise(r=>setTimeout(r,800)); return {mem:!!S.casino.mem.boathouse,inside:CAS.inside}; });
await p.screenshot({path:D+'/c2.png'});
// bar rumour → tournament
out.bar=await p.evaluate(async()=>{ casUse('bar','boathouse'); return !!S.casino.pw.cellar; });
out.tour=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const b0=S.bank; casUse('tour','boathouse'); await z(200); const btns=[...document.querySelectorAll('[data-a=casTour]')].map(x=>x.textContent);
  document.querySelector('[data-a=casTour][data-f=quick]').click(); await z(300); const buy=b0-S.bank, live=!!S.casino.tlive; let guard=0;
  while(BT&&BT.phase!=='done'&&guard++<400){ if(BT.phase==='bet'){ if(BT.hands-BT.hand===1) BT.myBet=BT.seats[0].stack; btDeal(); } else if(BT.phase==='play'){ btAct(hv(BT.seats[0].cards).t<13?'H':'S'); } else if(BT.phase==='between') btNext(); else if(BT.phase==='end') btEnd(); await z(250); }
  const r=BT&&BT.result; const names=BT&&BT.seats.map(s=>s.name+':'+s.stack); return {btns,buy,live,r,names,after:S.bank-b0,rec:JSON.stringify(S.casino.tours),rep:S.casino.rep,tlive:!!S.casino.tlive}; });
await p.screenshot({path:D+'/c3.png'});
await p.evaluate(()=>{ btClose(); casLeave(); });
// cellar: knock with the password
out.cellar=await p.evaluate(async()=>{ const s=casSpots().cellar; GR.me.x=s.x*16+8; GR.me.y=(s.y+1)*16+15; S.casino.found.cellar=1; const t=ixHit(s.x*16+8,s.y*16+8); const labels=t.actions.map(a=>a.label); t.actions[0].fn(); await new Promise(r=>setTimeout(r,600)); const ins=CAS.inside; casLeave(); return {labels,ins,mem:!!S.casino.mem.cellar}; });
// real blackjack from the Gilt Room (rep → membership), rep from real hands
out.gilt=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); S.casino.rep=62; const s=casSpots().gilt; GR.me.x=s.door[0]*16+8; GR.me.y=(s.door[1]+1)*16+15; await z(400);
  const t=ixHit(s.x*16+20,s.y*16+20); const lab=t.actions.map(a=>a.label+(a.off?'(off)':'')); t.actions[0].fn(); await z(500); const ins=CAS.inside;
  casUse('bj','gilt'); await z(500); const away=!!document.getElementById('casAway'), mode=S.mode+'/'+S.ctab, r0=S.casino.rep;
  for(let k=0;k<3;k++){ BJ.bet=tableMin(); BJ.phase='bet'; bjDeal(); await z(80); let g=0; while(BJ.phase==='play'&&g++<5){ ACT.bjstand(); await z(1300);} await z(1400); }
  const r1=S.casino.rep; document.querySelector('[data-casaway=back]').click(); await z(700); return {lab,ins,away,mode,r0,r1,back:CAS.inside,gr:GR.open}; });
await p.screenshot({path:D+'/c4.png'});
// championship heat → (forced) advance → final
out.champ=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); casUse('tour','gilt'); await z(200); document.querySelector('[data-a=casTour][data-f=champ]').click(); await z(300); let guard=0, sawFinal=false;
  while(BT&&BT.phase!=='done'&&guard++<600){ if(BT.stage==='final') sawFinal=true; if(BT.phase==='bet'){ btDeal(); } else if(BT.phase==='play'){ btAct(hv(BT.seats[0].cards).t<12?'H':'S'); } else if(BT.phase==='between') btNext(); else if(BT.phase==='end'){ if(BT.stage==='heat') BT.seats[0].stack=99999; btEnd(); } await z(200); }
  return {sawFinal,r:BT&&BT.result,trophies:S.casino.trophies.length,midnight:!!S.casino.found.midnight}; });
await p.evaluate(()=>{ btClose(); casLeave(); phoneOpen('casinos'); }); await z(300);
out.phone=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.ph-tabs button')].map(b=>b.textContent),cards:document.querySelectorAll('.rg-card').length}));
await p.screenshot({path:D+'/c5.png'});
// interrupted tournament → refund on reload
await p.evaluate(()=>{ closeModal(); S.casino.tlive={buyin:123000,venue:'lodge',fmt:'quick'}; S.bank=1e6; save(); });
await p.reload(); await z(3500); out.refund=await p.evaluate(()=>({bank:S.bank,tlive:!!(S.casino&&S.casino.tlive)}));
console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1));await b.close();})();
