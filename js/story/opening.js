// Campaign milestones are additive deduction flags so old profiles and cloud merges retain both investigations.
const OPEN = {run:null,guide:true};
const OPEN_TITLES=['Last witness','The house seat','Playing through','Blackout','Down the stretch'];
const OPEN_CAST={
  Vale:{h:'#3e2327',s:'#ab7156',c:'#48b9a5',C:'#255e58'},
  Pike:{h:'#262230',s:'#e5b497',c:'#b64948',C:'#642c39'}
};
function openingIndex(){const flags=gsState().deductions;const i=OPEN_TITLES.findIndex((_,n)=>!flags['openingWin'+n]);return i<0?5:i;}
function openingArchive(){GS_UI.tab='evidence';gsJournal();}
ACT.openingArchive=openingArchive;
function openingCard(){
  const n=openingIndex();
  return '<section class="gs-lead"><small>BLACKWOOD · OPENING NIGHT</small><h3>'+esc(OPEN_TITLES[n]||'Opening complete')+'</h3><p>'+n+' / 5 missions complete</p><button class="btn gold wide" data-a="openingStart">'+(n===5?'Replay opening':'Play mission '+(n+1))+'</button>'+(gsStarted()?'<button class="btn wide" data-a="openingArchive">Optional archive</button>':'')+'</section>';
}
ACT.openingStart=()=>{if(GS_UI.safe)gsSafeClose();gsCollect('invitation');openGrounds();openingStart(openingIndex()%5);};
ACT.openingWaypoint=()=>{const r=OPEN.run;if(!r?.target||!OPEN.guide)return;closeModal();openingWalk(...r.target);};
function openingStop(){
  const r=OPEN.run;if(!r)return;
  r.hud.remove();r.stage.remove();GR.el.classList.remove('story-running');OPEN.run=null;
  GR.me.path=[];GR.me.arrive=null;
}
function openingStart(n){
  openingStop();FIELD.run=null;GR.el.querySelector('.field-tracker')?.remove();
  const world=wdGen(),home=world.L[0].door;
  const door=k=>world.L.find(l=>l.reg===0&&l.k===k).door;
  const links=door('golf'),stable=door('stables'),track=door('track');
  const route=(a,b)=>[a,...wdPath(...a,...b)];
  const path=n===4?route(home,track):route(home,links),hud=document.createElement('section'),stage=document.createElement('section');
  hud.className='opening-hud';stage.className='opening-stage';stage.hidden=true;
  hud.innerHTML='<header><small></small><button data-cmd="guide" aria-label="Toggle mission marker">Marker</button><button data-cmd="quit" aria-label="Leave mission">×</button></header><strong></strong><span class="opening-line"></span><progress max="1" value="0" hidden></progress><button class="opening-action" hidden></button>';
  GR.el.append(stage,hud);GR.el.classList.add('story-running');
  const r=OPEN.run={n,hud,stage,path,home,links,stable,track,phase:'',age:0,last:performance.now(),target:null,action:null,near:false,done:false};
  GR.me.path=[];GR.me.arrive=null;
  if(n===0){GR.me.x=home[0]*16+8;GR.me.y=home[1]*16+15;}
  hud.querySelector('small').textContent='MISSION '+(n+1)+' / 5   ·   '+OPEN_TITLES[n];
  hud.querySelector('[data-cmd=guide]').setAttribute('aria-pressed',String(OPEN.guide));
  hud.onclick=e=>{
    const cmd=e.target.dataset.cmd;
    if(cmd==='quit'){openingStop();return;}
    if(cmd==='guide'){OPEN.guide=!OPEN.guide;e.target.setAttribute('aria-pressed',String(OPEN.guide));return;}
    if(e.target.classList.contains('opening-action')&&r.action&&(!r.target||r.near))r.action();
  };
  if(n===0){
    r.runner=-1.3;openingBeat('pursuit','Cut Pike off at the striped barrier.','Vale: He stole the deed to your home. Close the gate!',path[Math.min(9,path.length-2)],'Drop gate',openingGate);
  }else{
    const missions=[
      null,['seat','Take Vale’s seat at the lodge table.','Vale: Pike buys properties with marked chips. Play my seat.',home,'Sit down',openingCards],
      ['tee','Join Vale at the original Links.','Vale: Draw the lookout off the service path.',links,'Tee up',openingGolf],
      ['home','Get the deed inside your lodge.','Vale: They’re coming to take it back.',home,'Secure the doors',openingDefense],
      ['track','Meet Vale at the racing gate.','Vale: The original is leaving on the last horse.',track,'Mount up',openingRide]
    ];openingBeat(...missions[n]);
  }
}
function openingBeat(phase,objective,line,target,label,action){
  const r=OPEN.run;r.phase=phase;r.age=0;r.target=target;r.action=action;r.near=false;
  r.hud.querySelector('strong').textContent=objective;r.hud.querySelector('.opening-line').textContent=line||'';
  const b=r.hud.querySelector('.opening-action');b.hidden=!label;b.textContent=label||'';b.disabled=!!target;
  r.hud.querySelector('progress').hidden=true;
}
function openingProgress(value){const bar=OPEN.run.hud.querySelector('progress');bar.hidden=false;bar.value=Math.max(0,Math.min(1,value));}
function openingWalk(x,y){const r=OPEN.run;if(!r||!r.stage.hidden||r.done)return;wdWalkTo(x,y);}
function openingScreen(markup){
  const r=OPEN.run;GR.me.path=[];GR.me.arrive=null;GR.joy=null;
  r.stage.hidden=false;r.stage.innerHTML=markup;r.stage.onclick=null;
}
function openingEnd(line){
  const r=OPEN.run;if(r.done)return;r.done=true;r.stage.hidden=true;
  gsState().deductions['openingWin'+r.n]=true;save();
  openingBeat('complete',r.n===4?'Opening complete':'Mission complete',line,null,r.n===4?'Return to the Grounds':'Next mission',()=>r.n===4?openingStop():openingStart(r.n+1));
}
function openingActor(ctx,name,p,cx,cy,t,moving){
  const x=Math.round(p[0]*16+8-cx),y=Math.round(p[1]*16+15-cy);
  drawPerson(ctx,'player',moving?'walk'+(Math.floor(t*8)%4):'idle0',OPEN_CAST[name],x,y,1);
  ctx.fillStyle=name==='Vale'?'#93f3d5':'#ff9c88';ctx.fillRect(x-3,y-24,6,2);ptext(ctx,name.toUpperCase(),x-8,y-31,name==='Vale'?'#93f3d5':'#ff9c88');
}
function openingAlong(path,step){
  const a=Math.min(path.length-1,Math.max(0,step)),i=Math.floor(a),f=a-i,p=path[i],q=path[i+1]||p;
  return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
}
function openingDraw(ctx,t,cx,cy,w,h){
  const r=OPEN.run,now=performance.now(),dt=Math.min(.09,(now-r.last)/1000);r.last=now;
  if(document.hidden||document.querySelector('#fgModal.on'))return;
  r.age+=dt;
  if(r.tick&&!r.stage.hidden)r.tick(dt);
  if(!r.stage.hidden)return;
  if(r.phase==='pursuit'){
    r.runner+=dt*1.35;
    const thief=openingAlong(r.path,r.runner);
    const toss=Math.min(1,Math.max(0,1+r.runner/1.3));
    rect(ctx,thief[0]*16+12-cx+(1-toss)*14,thief[1]*16+6-cy-Math.sin(toss*Math.PI)*9,7,4,'#d3a956');
    const end=Math.min(16,r.path.length-1);
    if(r.runner>end){r.runner=0;r.hud.querySelector('.opening-line').textContent='Pike is doubling back. Get to the barrier.';}
    openingActor(ctx,'Pike',openingAlong(r.path,r.runner),cx,cy,t,true);
    openingActor(ctx,'Vale',openingAlong(r.path,Math.max(0,r.runner-3)+(r.runner<0?1:0)),cx,cy,t,true);
    openingProgress(r.runner/end);
  }else if(r.phase==='case'){
    const gate=r.path[Math.min(9,r.path.length-2)],gx=gate[0]*16+8-cx,gy=gate[1]*16+12-cy;
    rect(ctx,gx-10,gy-6,20,4,'#eac373');for(let j=-8;j<9;j+=5)rect(ctx,gx+j,gy-6,2,4,'#543b39');
    const p=openingAlong(r.path,Math.min(13,r.path.length-1));
    openingActor(ctx,'Pike',[p[0]+Math.min(3,r.age),p[1]],cx,cy,t,r.age<3);
    const x=p[0]*16+4-cx,y=p[1]*16+12-cy-Math.max(0,Math.sin(Math.min(1,r.age)*Math.PI)*16);
    rect(ctx,x,y,10,6,'#6b3f26');rect(ctx,x+2,y-2,5,2,'#e9b864');rect(ctx,x+4,y+1,2,3,'#ffe8a3');
  }else if(r.phase==='sneak'){
    const patrol=openingAlong(r.patrol,(Math.sin(r.age*1.15)+1)*(r.patrol.length-1)/2);
    openingActor(ctx,'Pike',patrol,cx,cy,t,true);
    const px=patrol[0]*16+8-cx,py=patrol[1]*16+12-cy,angle=r.age*1.2;
    ctx.fillStyle='#f2a35255';ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,43,angle-.45,angle+.45);ctx.fill();
    const dx=GR.me.x-cx-px,dy=GR.me.y-cy-py;
    if(Math.hypot(dx,dy)<43&&Math.cos(Math.atan2(dy,dx)-angle)>.9&&r.age>1.2){
      GR.me.path=[];GR.me.arrive=null;GR.me.x=r.cover[0]*16+8;GR.me.y=r.cover[1]*16+15;r.age=0;
      r.hud.querySelector('.opening-line').textContent='Spotted. Wait for the light to turn away.';}
  }else if(r.phase==='defend'){openingDefenseDraw(ctx,t,cx,cy,dt);}
  else if(r.target){openingActor(ctx,'Vale',r.target,cx,cy,t,false);}
  if(r.target){
    const [tx,ty]=r.target,m=wdMeT();r.near=Math.abs(m[0]-tx)+Math.abs(m[1]-ty)<=1;
    r.hud.querySelector('.opening-action').disabled=!r.near;
    const x=tx*16+8-cx,y=ty*16+12-cy;
    if(r.phase==='sneak'){rect(ctx,x-9,y-5,19,3,'#605b58');rect(ctx,x-9,y-9,2,11,'#c4a06a');rect(ctx,x+3,y-8,6,5,'#e7cf92');}
    if(r.phase==='pursuit'){rect(ctx,x-9,y-5,19,3,'#ffcf79');for(let i=-8;i<9;i+=5)rect(ctx,x+i,y-5,2,3,'#332831');rect(ctx,x-9,y-7,2,9,'#775a48');}
    if(OPEN.guide){
      const mx=Math.max(9,Math.min(w-10,x)),my=Math.max(14,Math.min(h-12,y-26));
      ctx.fillStyle='#ffdb79';ctx.beginPath();ctx.moveTo(mx-4,my-4);ctx.lineTo(mx+4,my-4);ctx.lineTo(mx,my+1);ctx.fill();
      ctx.strokeStyle='#e9c77e';ctx.strokeRect(x-7,y-3,14,6);
    }
  }
}
function openingGate(){
  const r=OPEN.run,pos=r.path[Math.min(13,r.path.length-1)];
  // The barrier catches the runner on the next pass when the player arrives first.
  if(r.runner<5||r.runner>13){r.hud.querySelector('.opening-line').textContent='Hold here. Drop it when Pike reaches the stripes.';return;}
  openingBeat('case','Recover the case Pike dropped.','Vale: I know that seal. Meet me at the house table.',pos,'Grab case',()=>openingEnd('An entry chip rolls from the case. Vale saves you a seat.'));
}
function openingCards(){
  const r=OPEN.run;r.deck=newDeck();r.hand=[r.deck.pop(),r.deck.pop()];r.dealer=[r.deck.pop(),r.deck.pop()];
  openingBeat('cards','Play one private hand to draw Pike out.','Vale covers the entry.',null,null,null);
  function deal(show){
    openingScreen('<div class="opening-felt"><small>PRIVATE TABLE</small><h3>House '+(show?hv(r.dealer).t:'')+'</h3><div class="opening-hand">'+r.dealer.map((c,i)=>cardHTML(c,{back:!show&&i===1})).join('')+'</div><h3>Your hand · '+hv(r.hand).t+'</h3><div class="opening-hand">'+r.hand.map(c=>cardHTML(c)).join('')+'</div><footer>'+(show?'': '<button data-play="hit">Hit</button><button data-play="stand">Stand</button>')+'</footer></div>');
    r.stage.onclick=e=>{if(!e.target.dataset.play)return;if(e.target.dataset.play==='hit'){r.hand.push(r.deck.pop());if(hv(r.hand).t<21){deal(false);return;}}
      while(hv(r.dealer).t<17)r.dealer.push(r.deck.pop());
      const player=hv(r.hand).t,house=hv(r.dealer).t;
      r.tableWin=player<=21&&(house>21||player>=house);
      r.hud.querySelector('.opening-line').textContent=r.tableWin?'Your hand holds. Vale keeps the seal exposed.':'The house takes the pot. Watch Pike’s hand.';
      deal(true);r.age=0;r.tick=()=>{if(r.age>.9){r.tick=null;openingShuffle();}};};
  }deal(false);
}
function openingShuffle(){
  const r=OPEN.run;
  openingBeat('shuffle','Follow the black seal. Pick its chip.','Pike: Close the table.',null,null,null);
  openingScreen('<div class="opening-felt"><small>HOUSE ESCROW</small><div class="opening-chips">'+[0,1,2].map(i=>'<button aria-label="Select chip '+(i+1)+'" data-chip="'+i+'"></button>').join('')+'</div></div>');
  const chips=[...r.stage.querySelectorAll('[data-chip]')],slots=[0,1,2],marked=Math.floor(Math.random()*3);let step=0;
  const paint=()=>chips.forEach((b,i)=>{b.style.left=(slots[i]*32+1)+'%';b.textContent=i===marked&&step===0?'IV':'◆';});
  paint();r.tick=()=>{if(step<4&&r.age>(r.tableWin?2.3:1.4)+step*.85){const a=(step+marked)%3,b=(a+1)%3;[slots[a],slots[b]]=[slots[b],slots[a]];step++;paint();}if(step===4&&r.age>(r.tableWin?5.95:5.1)){r.tick=null;r.stage.onclick=e=>{if(e.target.dataset.chip===undefined)return;if(+e.target.dataset.chip===marked){openingEnd('Vale palms the seal. The lookout heads for the Links.');}else{openingShuffle();r.hud.querySelector('.opening-line').textContent='Watch the chip stamped IV before the shuffle.';}};}};
}
function openingCanvas(label){
  openingScreen('<canvas width="256" height="164" aria-label="'+label+'"></canvas><footer></footer>');
  const r=OPEN.run,c=r.stage.querySelector('canvas');return {c,x:c.getContext('2d'),footer:r.stage.querySelector('footer')};
}
function openingGolf(){
  const r=OPEN.run;
  openingBeat('golf','Tap the flag to aim. Strike when the meter hits gold.','Vale: Land it on the green. I’ll draw his eye.',null,null,null);
  const {c,x,footer}=openingCanvas('Tap the fairway to aim your shot');
  footer.innerHTML='<button>Strike</button>';let aim=[139,75],ball=null,power=0;
  const tee=[30,128],flag=[198,46],zone=golfK(1).good;
  c.onpointerdown=e=>{if(ball)return;const b=c.getBoundingClientRect();aim=[(e.clientX-b.left)*256/b.width,(e.clientY-b.top)*164/b.height];};
  footer.firstChild.onclick=()=>{if(ball)return;const strength=.62+.74*power;ball={time:0,dx:(aim[0]-tee[0])*strength,dy:(aim[1]-tee[1])*strength};};
  r.tick=dt=>{
    power=(1+Math.sin(r.age*2.3))/2;
    x.fillStyle='#284f41';x.fillRect(0,0,256,164);
    for(let i=0;i<12;i++){x.fillStyle=i%2?'#61814b':'#678a51';x.beginPath();x.ellipse(20+i*19,130-i*8,38,29,-.35,0,7);x.fill();}
    for(let i=0;i<48;i++){const a=i*67%256,b=i*31%164;if(Math.abs(b-(140-a*.42))<40)continue;rect(x,a,b,3,7,'#293b30');rect(x,a-3,b-4,9,7,'#3e684b');rect(x,a-1,b-6,5,4,'#547855');}
    x.fillStyle='#d4bb84';x.beginPath();x.ellipse(158,72,16,7,-.3,0,7);x.fill();
    x.fillStyle='#9baF62';x.beginPath();x.ellipse(...flag,22,14,-.2,0,7);x.fill();
    rect(x,198,33,1,14,'#fff5c2');rect(x,199,33,8,4,'#bf4c47');
    drawPerson(x,'player','idle0',lodgeLook(),tee[0]-6,tee[1]+4,1);
    x.strokeStyle='#fff3ae';x.setLineDash([2,4]);x.beginPath();x.moveTo(...tee);x.lineTo(...aim);x.stroke();x.setLineDash([]);
    x.strokeRect(aim[0]-3,aim[1]-3,6,6);let bx=tee[0],by=tee[1],arc=0;
    if(ball){ball.time=Math.min(1,ball.time+dt*.86);bx+=ball.dx*ball.time;by+=ball.dy*ball.time;arc=28*Math.sin(ball.time*Math.PI);}
    rect(x,bx-2,by,4,2,'#344d36');rect(x,bx-1,by-arc-2,3,3,'#fffbe5');
    rect(x,54,149,148,7,'#1c3030');rect(x,54+148*(.5-zone/2),149,148*zone,7,'#c6a257');rect(x,54+148*power,147,2,11,'#fff8df');
    if(ball&&ball.time===1){
      if(Math.hypot((bx-flag[0])/22,(by-flag[1])/14)<=1){
        r.tick=null;r.stage.hidden=true;r.cover=r.links;r.patrol=r.path.slice(-7,-2);
        openingBeat('sneak','Slip past the lookout to Vale’s service gate.','Stay outside the moving light.',r.path[r.path.length-8],'Open gate',()=>openingEnd('The deed is yours. Across the lawn, your windows go dark.'));
      }else{ball=null;r.hud.querySelector('.opening-line').textContent='Tap the flag to aim. Strike near the middle of the meter.';}
    }
  };
}
function openingDefense(){
  const r=OPEN.run;
  const road=k=>[r.home,...wdPath(...r.home,...k)].slice(0,8);
  r.doors=[road(r.track),road(r.stable)];
  r.locks=[false,false];r.defenders=[0,0];r.ownedDog=owns('decor_guard_dog');r.cameras=camsOwned()>0;
  r.stage.hidden=true;
  openingDoor(0);
  if(S.resortOnline)r.hud.querySelector('.opening-line').textContent='A friend can hold the marked shutter while you cross.';
}
function openingDoor(i){
  const r=OPEN.run;r.door=i;r.alarm=0;
  openingBeat('defend','Latch the '+(i?'east':'west')+' shutter.',i?'Vale: They cut the other feed. Get across!':'Vale: I’ll hold the hall. You take the shutters.',r.doors[i][3],'Latch shutter',()=>openingLatch(i));
}
function openingLatch(i){
  const r=OPEN.run;r.locks[i]=true;
  if(!r.locks[1-i]){openingDoor(1-i);return;}
  openingEnd('Both shutters hold. Vale points to a rider leaving the track.');
}
function openingDefenseDraw(ctx,t,cx,cy,dt){
  const r=OPEN.run;r.alarm+=dt;
  const duration=12+(r.ownedDog?4:0)+(r.cameras?3:0),progress=Math.min(1,r.alarm/duration),side=r.door,route=r.doors[side];
  const pos=openingAlong(route,(route.length-1)*(1-progress));openingActor(ctx,'Pike',pos,cx,cy,t,true);
  if(r.cameras){const px=pos[0]*16+8-cx,py=pos[1]*16-cy;ctx.strokeStyle='#8af0bf';ctx.strokeRect(px-7,py-8,14,22);}
  if(r.ownedDog){drawPet(ctx,{species:'dog',breed:'lab'},pos[0]*16+17-cx,pos[1]*16+16-cy,-1,t,Math.floor(t*5)%2,1);}
  for(let i=0;i<2;i++){
    const p=r.doors[i][3],x=p[0]*16-cx,y=p[1]*16-cy;
    rect(ctx,x,y,15,14,'#362b36');for(let k=0;k<(r.locks[i]?5:2);k++)rect(ctx,x+1,y+k*3,13,2,'#8b8780');
    rect(ctx,x+11,y+10,3,2,r.locks[i]?'#82deb2':'#e77762');
    if(i===side&&S.resortOnline&&performance.now()-RP.at<6500&&[...RP.peers.values()].some(v=>Math.hypot(v.tx-(p[0]*16+8),v.ty-(p[1]*16+15))<13)){
      r.defenders[i]+=dt;if(r.defenders[i]>1.5){openingLatch(i);return;}
    }else r.defenders[i]=0;
  }
  openingProgress(1-progress);
  if(progress>=1){r.locks=[false,false];r.defenders=[0,0];openingDoor(0);r.hud.querySelector('.opening-line').textContent='The intruder tripped the locks. Reseal the west shutter.';}
}
function openingRide(){
  const r=OPEN.run;openingBeat('ride','Ride alongside Pike. Reach for the satchel.','Vale: Watch the rails. I’ll take the outside.',null,null,null);
  const {x,footer}=openingCanvas('Racecourse with three lanes, moving riders and rail obstacles');
  footer.innerHTML='<button data-ride="up">▲ Lane</button><button data-ride="down">▼ Lane</button><button data-ride="grab">Reach</button>';
  let lane=1,actual=1,dist=0,gap=96,hit=0,seized=false,finish=0;
  const rails=[{at:65,lane:1},{at:152,lane:0},{at:232,lane:2},{at:315,lane:1},{at:406,lane:2}];
  const yLane=i=>84+i*24;
  footer.onclick=e=>{
    const cmd=e.target.dataset.ride;
    if(cmd==='up')lane=Math.max(0,lane-1);
    if(cmd==='down')lane=Math.min(2,lane+1);
    if(cmd==='grab'&&seized){
      if(finish>=2&&Math.abs(actual-2)<.32){r.tick=null;openingFinale();}
      return;
    }
    if(cmd==='grab'&&gap<21&&Math.abs(actual-1)<.32){seized=true;finish=0;r.hud.querySelector('strong').textContent='Take the outside lane. Pass the satchel to Vale.';footer.lastChild.textContent='Pass';}
  };
  r.tick=dt=>{
    dist+=dt*(hit>0?23:49);hit=Math.max(0,hit-dt);actual+=(lane-actual)*Math.min(1,dt*9);
    if(!seized)gap=Math.max(14,gap-dt*8);else{gap=Math.min(110,gap+dt*24);finish+=dt;}
    x.fillStyle='#47435e';x.fillRect(0,0,256,164);
    rect(x,198,12,13,13,'#edbb82');
    for(let i=0;i<18;i++){const xx=((i*23-dist*.12)%300+300)%300-23,top=31+i*13%19;rect(x,xx,top,22,40,'#343645');rect(x,xx+4,top-3,12,4,'#3b394a');}
    rect(x,0,60,256,100,'#9c7658');
    for(let i=0;i<18;i++){const xx=((i*19-dist)%300+300)%300-20;rect(x,xx,55,3,12,'#d3bc98');rect(x,xx,156,4,8,'#604937');}
    rect(x,0,59,256,2,'#edd5a7');for(let i=0;i<3;i++)rect(x,0,yLane(i)+2,256,2,'#a88360');
    for(const rail of rails){
      const cycle=Math.floor((dist+100)/480),world=rail.at+cycle*480;let ahead=world-dist;if(ahead< -50)ahead+=480;if(ahead>430)ahead-=480;
      const xx=54+ahead,yy=yLane(rail.lane);rect(x,xx,yy-11,3,12,'#4d352d');rect(x,xx+10,yy-11,3,12,'#4d352d');rect(x,xx,yy-10,13,4,'#edd1a0');
      if(Math.abs(ahead)<4&&Math.abs(actual-rail.lane)<.4&&hit===0){hit=1;gap=Math.min(100,gap+23);r.hud.querySelector('.opening-line').textContent='Clipped a rail. Switch lanes before the next one.';}
    }
    const frame=Math.floor(r.age*8)%2;
    drawHorse(x,{breed:'pony'},54+gap,yLane(1),frame,1.5,'#ba4845',r.age);
    if(!seized)rect(x,54+gap-7,yLane(1)-8,5,4,'#ffda80');
    drawHorse(x,S.horse||{breed:'pony'},54,yLane(actual),frame,1.5,'#54b7a1',r.age);
    if(seized)rect(x,47,yLane(actual)-8,5,4,'#ffda80');
    if(seized){drawHorse(x,{breed:'pony'},54-Math.max(0,32-finish*16),yLane(2)+5,frame,1.5,'#48b9a5',r.age);const xx=210-finish*60;for(let i=0;i<17;i++)rect(x,xx+(i%2)*3,63+i*5,3,5,'#f5e6c6');}
    footer.lastChild.disabled=seized?(finish<2||Math.abs(actual-2)>=.32):(gap>=21||Math.abs(actual-1)>=.32);
    openingProgress(seized?finish/2.8:1-gap/100);

  };
}
function openingFinale(){
  const r=OPEN.run;openingBeat('finale','', 'Vale: That’s my signature. I never signed this.',null,null,null);
  const {x}=openingCanvas('A second rider escapes with Vale’s seal');
  r.tick=()=>{
    const q=Math.min(1,r.age/2.3);x.fillStyle='#202431';x.fillRect(0,0,256,164);
    rect(x,0,96,256,50,'#504339');for(let k=0;k<14;k++)rect(x,k*22,82,3,19,'#9b8165');rect(x,0,85,256,3,'#ab9270');
    openingActor(x,'Vale',[6,7],0,0,r.age,false);
    drawHorse(x,{breed:'pony'},131+q*145,101,Math.floor(r.age*7)%2,2,'#4eb5a1',r.age);
    rect(x,116,123,19,9,'#997352');rect(x,118,119,14,7,'#ebd7ad');rect(x,126,123,3,2,'#af5546');
    if(q===1){r.tick=null;openingEnd('Across the track, a second rider wears Vale’s colors.');}
  };
}
