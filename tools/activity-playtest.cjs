const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:390,height:844}});
 const errs=[],out=[];
 p.on('pageerror',e=>errs.push(e.message));
 try{
  await p.route('https://**',r=>r.fulfill({status:200,body:'{}',contentType:'application/json'}));
  await p.goto('http://localhost:8765/');
  await p.waitForSelector('[data-lg=enter]');
  const shot=async id=>{
   await p.waitForTimeout(120);
   const state=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
   assert.ok(state[0]<=state[1]+1,id+' overflow '+state);
   await p.screenshot({path:process.argv[2]+'/'+id+'.png'});
   out.push(id);
  };
  await shot('welcome');
  const enter=p.locator('[data-lg=enter]');
  if(await p.evaluate(()=>navigator.maxTouchPoints))await enter.tap();else await enter.click();
  await p.waitForTimeout(650);
  await p.evaluate(()=>{closeModal();showLabels()});
  await shot('directory');
  await p.evaluate(()=>{lodgeHub();openShop('clothes')});
  await shot('store');
  await p.evaluate(()=>{closeShop();openBar()});
  await shot('bar');
  await p.evaluate(()=>{closeBar();openKennel()});
  await shot('kennel');
  await p.evaluate(()=>{closeKennel();openRange()});
  await shot('range');
  await p.evaluate(()=>{closeRange();phoneOpen()});
  await shot('phone');
  const counts=await p.evaluate(()=>{
   closeModal();lodgeHide();
   const marshes=HU_MARSH.map((_,i)=>{HUNT.m=i;return huPaint().width});
   const park=wkBg();return [marshes.length,Math.min(...marshes),park.width];
  });
  assert.deepEqual(counts,[21,192,192]);
  for(const [mode,tabs] of Object.entries({football:['today','home','predict','bets','ranks'],league:['league','challenge','invite','golf'],casino:['roulette','blackjack','poker','slots','craps','pinball']})){
   for(const tab of tabs){
    await p.evaluate(([mode,tab])=>{
     S.mode=mode;S[{football:'ftab',casino:'ctab',league:'ltab'}[mode]]=tab;
     render();
     if(!document.querySelector('#view').textContent.trim())throw Error(tab+' blank');
    },[mode,tab]);
    await shot(mode+'-'+tab);
   }
  }
 }finally{console.log(JSON.stringify({out,errs}));await b.close()}
})();
