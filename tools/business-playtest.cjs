// Casino ownership playtest: personal shares/control/management in the real game + org-venture phone flow against a fake RPC.
const {chromium}=require('playwright');
const V={fund:5e8,ventures:[],proposals:[]}; let n=0;
const PR={boathouse:2e6,cellar:5e6,gilt:2e7,midnight:8e7}, cost=(k,v,x)=>({buy:x*PR[v],staff:5*PR[v],decor:8*PR[v],event:2*PR[v]}[k]||0);
const view=()=>({org:'O1',members:1,fund:V.fund,ventures:V.ventures.map(x=>Object.assign({},x,{daily:Math.floor(x.shares*PR[x.venue]*.008*(x.policy==='open'?1.2:.9)*(1+.1*x.staff)),collectable:true})),proposals:V.proposals});
const fake={ fg_venture_get:()=>view(),
  fg_venture_propose:a=>{ const p={id:'P'+(++n),kind:a.p_kind,venue:a.p_venue,n:a.p_n,by:'Ace',yes:1,no:0,mine:'yes',status:'passed',cost:cost(a.p_kind,a.p_venue,a.p_n)}; let ve=V.ventures.find(x=>x.venue===a.p_venue); if(!ve){ ve={venue:a.p_venue,shares:0,policy:'members',staff:0,decor:0,event:false}; V.ventures.push(ve); }
    if(a.p_kind==='buy'){ if(p.cost>V.fund){ p.status='failed'; p.note='Fund too low'; } else { ve.shares+=a.p_n; V.fund-=p.cost; } } else if(ve.shares<51){ p.status='failed'; p.note='Needs a controlling stake (51+ shares)'; } else { if(a.p_kind==='staff') ve.staff++; if(a.p_kind==='event') ve.event=true; V.fund-=p.cost; } V.proposals.unshift(p); return view(); },
  fg_venture_vote:()=>view(), fg_venture_collect:()=>{ const t=view().ventures.reduce((s,x)=>s+x.daily,0); V.fund+=t; return {collected:t,view:view()}; } };
(async()=>{ const b=await chromium.launch(); const D=process.argv[2]||'/tmp'; const errs=[]; const out={};
  const ctx=await b.newContext({viewport:{width:390,height:844}}); await ctx.route('**/rest/v1/**',async route=>{ const u=route.request().url(), fn=(u.match(/rpc\/([a-z_0-9]+)/)||[])[1]; let body={}; try{ body=JSON.parse(route.request().postData()||'{}'); }catch(e){} await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fn&&fake[fn]?fake[fn](body):{})}); });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1])); await p.goto('http://localhost:8765/'); await p.waitForTimeout(2000);
  await p.evaluate(()=>{ PROF.me={token:'tA',name:'Ace'}; S.bank=5e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; const C=btCasino(); C.found.boathouse=1; C.mem.boathouse=1; C.rep=30; save(); openGrounds(); }); await p.waitForTimeout(900); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} });
  out.personal=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); const b0=S.bank; bizBuy('boathouse',5); const buy5=b0-S.bank; bizBuy('boathouse',46); const blocked=bizS().boathouse.shares;
    btCasino().rep=65; rgS().met.teddy=1; const r0=rgRel('teddy').r, b1=S.bank; bizBuy('boathouse',46); const control=b1-S.bank; const shares=bizS().boathouse.shares, teddyResp=rgRel('teddy').r-r0, ctl=bizControls('boathouse'); const daily=bizDaily('boathouse');
    bizS().boathouse.last='2026-1-1'; const b2=S.bank; bizCollect(true); const coll=S.bank-b2; const again=bizCollect(true);
    btCasino().at='boathouse'; S.mode='casino'; for(let i=0;i<5;i++) fgEmit('blackjack',{units:1,bet:1000,min:1000,wins:1,losses:0,pushes:0}); btCasino().at=null; S.mode='lodge'; const turnover=bizDaily('boathouse')/daily;
    return {buy5,blocked,control,shares,teddyResp,ctl,daily,coll,again,turnover:Math.round(turnover*100)/100}; });
  out.office=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); casInterior('boathouse'); await z(400); const office=!!document.querySelector('[data-cas=office]'); casUse('office','boathouse'); await z(200);
    const b0=S.bank; document.querySelector('[data-a=bizDo][data-k=staff]').click(); await z(800); ACT.bizDo({dataset:{v:'boathouse',k:'event'}}); await z(900); const spent=b0-S.bank; try{closeModal()}catch(e){}
    const met=RG_CAST.filter(c=>rgMet(c.id)).length; const present=casPresent('boathouse').length; const half=Math.round(btBuyin('quick',CAS_VENUE.boathouse.mul)*.5);
    casUse('tour','boathouse'); await z(200); const txt=document.querySelector('[data-a=casTour][data-f=quick]').textContent; closeModal(); return {office,spent,staff:bizS().boathouse.staff,event:bizEvent('boathouse'),met,present,quickBtn:txt,half}; });
  await p.waitForTimeout(600); await p.screenshot({path:D+'/biz1.png'});
  out.org=await p.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); await bizOrgRefresh(); casLeave(); phoneOpen('biz'); await z(300); ACT.bizSel({dataset:{v:'boathouse'}}); await z(100); ACT.bizN({dataset:{v:'51'}}); await z(100); await ACT.bizPropose({dataset:{k:'buy'}}); await z(300);
    await ACT.bizPropose({dataset:{k:'staff'}}); await z(300); await ACT.bizOrgCollect(); await z(300); return {ventures:BIZ.org.ventures.map(v=>v.venue+':'+v.shares+':'+v.staff),props:BIZ.org.proposals.map(p=>p.kind+':'+p.status),orgCtl:BIZ.org.ventures.some(v=>v.shares>=51),fund:BIZ.org.fund}; });
  await p.screenshot({path:D+'/biz2.png'});
  console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1)); await b.close(); })();
