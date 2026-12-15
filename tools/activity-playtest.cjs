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
   await p.waitForTimeout(380);
   assert.equal(await p.locator('#sheet.on').count(),0,'Unexpected sheet over '+id);
   const state=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
   assert.ok(state[0]<=state[1]+1,id+' overflow '+state);
   await p.screenshot({path:process.argv[2]+'/'+id+'.png'});
   out.push(id);
  };
  await shot('welcome');
  // Return guest fixture so onboarding and daily rewards cannot obscure the captures.
  await p.evaluate(()=>{
   localStorage.setItem(WELCOME_KEY,'1');
   S.daily={day:dayKey(),streak:1};
  });
  const enter=p.locator('[data-lg=enter]');
  if(await p.evaluate(()=>navigator.maxTouchPoints))await enter.tap();else await enter.click();
  await p.waitForTimeout(650);
  await p.evaluate(()=>{closeModal();showLabels()});
  await p.locator('.lg-directory').waitFor({state:'visible'});
  await shot('directory');
  await p.locator('[data-lg=labels][aria-label="Close directory"]').click();
  await shot('lodge');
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
  await p.evaluate(()=>{
    closeModal();
    const flags=gsState().deductions;
    for(let k=0;k<5;k++)flags['openingWin'+k]=true;
    openGrounds();openingStop();
  });
  await shot('grounds');
  const metrics=await p.evaluate(async()=>{
   const frames=[];
   let last=performance.now();
   for(let i=0;i<60;i++){
    await new Promise(resolve=>requestAnimationFrame(resolve));
    const now=performance.now();frames.push(now-last);last=now;
   }
   frames.sort((a,b)=>a-b);
   return {median:frames[30],p95:frames[56]};
  });
  console.log('Grounds frame times (ms)',metrics);
  await p.evaluate(()=>closeGrounds());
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
