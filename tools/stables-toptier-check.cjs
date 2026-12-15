// Regression: the stables must open and race for a top-tier horse with more than 3 wins. Usage: node tools/stables-toptier-check.cjs http://localhost:8765/ <dir>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const URL=process.argv[2];const D=process.argv[3];
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,4).join(' | ')));p.on('console',m=>{if(m.type()!=='error')return;
 const url=m.location().url||'';
 if(process.env.RESORT_OFFLINE==='1'&&m.text().includes('net::ERR_NAME_NOT_RESOLVED')&&!url.startsWith('http://localhost:8765/')){
   console.warn('Offline external request',url.split('?')[0]);return;
 }
 errs.push('console: '+m.text()+' '+url.split('?')[0])});
// Isolate external assets and live feeds. Local game resource failures still surface.
p.on('requestfailed',r=>{
 if(r.url().startsWith('http://localhost:8765/')&&['script','stylesheet','image'].includes(r.resourceType()))errs.push('Local asset unavailable: '+r.url());
});
await p.route(/^https:\/\//,route=>{
 const css=route.request().resourceType()==='stylesheet';
 return route.fulfill({status:200,contentType:css?'text/css':'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:css?'':'{}'});
});
await p.goto(URL);await p.waitForTimeout(2500);
await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); S.bank=2e12; S.horse={acc:84,spd:85,sta:90,name:'Comet Glory',silk:'#3a7aff',tier:6,wins:4,breed:'pegasus',races:25}; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; save(); try{closeModal()}catch(e){} openGrounds(); await z(1000); try{openingStop()}catch(e){} try{closeModal()}catch(e){} const L=wdGen().L.find(o=>o.k==='stables'); wdAct(L); });
await p.waitForTimeout(800); await p.screenshot({path:D+'/s0.png'});
const click=async sel=>{ const el=await p.$(sel); if(!el) return 'MISSING '+sel; const box=await el.boundingBox(); if(!box) return 'HIDDEN '+sel; await p.mouse.click(box.x+box.width/2,box.y+box.height/2); await p.waitForTimeout(700); return 'ok'; };
const st=()=>p.evaluate(()=>({tab:HR.tab,horse:S.horse&&S.horse.name,bank:S.bank,race:HR.race&&HR.race.phase,card:document.querySelector('#horses .gf-card, .horses .gf-card, .golf.on .gf-card')?.textContent.replace(/\s+/g,' ').slice(0,90)}));
const log=[];
log.push(['initial',await st()]);
log.push(['tab shop',await click('[data-hr=tab][data-v=shop]'),await st()]);
await p.screenshot({path:D+'/s1.png'});
log.push(['close celebrate',await p.evaluate(()=>{ try{closeModal()}catch(e){} return 1; })]);
log.push(['tab horse',await click('[data-hr=tab][data-v=horse]'),await st()]);
log.push(['train',await click('[data-hr=train]'),await st()]);
log.push(['tab race',await click('[data-hr=tab][data-v=race]'),await st()]);
log.push(['enter race',await click('[data-hr=race]:not([data-hr=tab])'),await st()]); await p.waitForTimeout(4000); log.push(['after count',await st()]); await p.screenshot({path:D+'/s2.png'});
log.push(['stride',await click('.gf-swing'),await st()]);
log.push(['win at top tier',await p.evaluate(()=>{ const R=HR.race; R.finish=[R.field[0]]; R.field[0].done=1; hrFinish(R); return {wins:S.horse.wins,tier:S.horse.tier,card:document.querySelector('.golf.on .gf-card')?.textContent.replace(/\s+/g,' ').slice(0,120)}; })]);
log.push(['back to horse tab',await click('[data-hr=tab][data-v=horse]'),await st()]); await p.screenshot({path:D+'/s3.png'});
console.log(JSON.stringify({log,errs:[...new Set(errs)].filter(e=>!/TUNNEL/.test(e))},null,1)); await b.close();})();
