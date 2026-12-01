// Live field route. The archive and field encounters share the original evidence gates.
const FIELD = {
  run: null, route: null, hints: 0, guidance: true,
  titles: ['The handoff', 'Dead circuit', 'Night crossing', 'The second signal'],
  objectives: ['Follow the courier. Keep the coat in sight.', 'Restore power to the service relay.',
    'Reach the crossing while the signal is dark.', 'Trace the returning transmission.']
};
function fieldStage(){
  if(!gsHas('chip') || !gsCasinoReady())return 0;
  if(!gsHas('compartment'))return 1;
  if(!gsHas('raceledger') || !gsHas('stablephoto'))return 2;
  return gsState().deductions.fieldSignal ? 4 : 3;
}
function fieldCard(){
  const n=fieldStage();
  return '<section class="gs-lead"><small>FIELD ASSIGNMENT</small><h3>'+
    (FIELD.titles[n]||'Dispatch complete')+'</h3><p>'+
    (FIELD.objectives[n]||'Your signal station is available in the Grounds.')+
    '</p><button class="btn gold wide" data-a="fieldStart">'+(n===4?'Use signal station':'Enter the Grounds')+'</button></section>';
}
function fieldBrief(){modal('<div class="gs-kicker">A black envelope slides under the door</div>'+fieldCard(),'gs-modal');}
ACT.fieldStart=()=>{
  gsCollect('invitation');
  if(GS_UI.safe)gsSafeClose();
  openGrounds();
  fieldBegin();
};
function fieldCrossingPoint(){
  const id=['scorecard','survey','cottage','stablephoto','raceledger'].find(k=>!gsHas(k));
  if(!id)return null;
  if(id==='cottage'&&!gsState().deductions.coordinates){gsState().deductions.coordinates=true;save();}
  const site=storyGroundSites().find(s=>s.id===id);
  return site&&[site.x,site.y];
}
function fieldBegin(){
  const stage=fieldStage(),world=wdGen(),origin=world.L[0].door;
  const target=world.L.find(l=>l.reg===0&&l.k===(stage===2?'stables':'golf'));
  const path=target&&wdPath(...origin,...target.door);
  if(!path||path.length<6){toast('No route from the lodge entrance','loss');return;}
  const offset=Math.min(path.length-6,stage*5);
  FIELD.route=path.slice(offset,offset+Math.min(23,path.length-offset));
  if(stage===2){
    const point=fieldCrossingPoint();if(!point){toast('The grounds contact is unavailable','loss');return;}
    FIELD.route=[point];
  }
  FIELD.run={stage,index:0,elapsed:0,time:performance.now(),armed:false};
  if(stage===1)FIELD.run.index=FIELD.route.length-1;
  FIELD.hints=0;
  const old=GR.el.querySelector('.field-tracker');if(old)old.remove();
  const el=document.createElement('section');el.className='field-tracker';
  el.innerHTML='<b></b><span aria-live="polite"></span><div><button data-field="hint">Hint</button><button data-field="walk">Approach</button><button data-field="guide">Guide on</button><button data-field="end" aria-label="Stop tracking">×</button></div>';
  GR.el.append(el);
  el.onclick=e=>{
    const a=e.target.dataset.field;
    if(a==='end'){FIELD.run=null;el.remove();return;}
    if(a==='walk'&&FIELD.run){
      const dest=FIELD.route[FIELD.run.index];
      if(FIELD.run.stage===2){
        const trail=wdPath(...wdMeT(),...dest);
        if(trail&&trail.length>1)wdWalkTo(...trail[trail.length-2]);
        else fieldTap(...dest);
      }else fieldTap(...dest);
    }
    if(a==='guide'){FIELD.guidance=!FIELD.guidance;e.target.textContent=FIELD.guidance?'Guide on':'Guide off';}
    if(a==='hint')FIELD.hints=Math.min(2,FIELD.hints+1);
  };
  el.querySelector('[data-field="guide"]').textContent=FIELD.guidance?'Guide on':'Guide off';
}
function fieldTap(x,y){
  const r=FIELD.run;if(!r)return false;
  const p=FIELD.route[r.index];
  if(x!==p[0]||y!==p[1])return false;
  wdWalkTo(...p,()=>{if(FIELD.run===r&&FIELD.route[r.index]===p)r.contact=true;});return true;
}
function fieldDraw(ctx,t,cx,cy,w,h){
  const r=FIELD.run;if(!r)return;
  const el=GR.el.querySelector('.field-tracker');if(!el)return;
  const route=FIELD.route,last=route.length-1,p=route[r.index],me=wdMeT();
  const distance=Math.abs(me[0]-p[0])+Math.abs(me[1]-p[1]);
  const now=performance.now(),dt=Math.min(100,now-r.time);r.time=now;
  const x=p[0]*16+8-cx,y=p[1]*16+15-cy;
  const lit=Math.floor(Date.now()/1800)%2===0;
  if(r.stage===0)drawPerson(ctx,'player','walk'+(Math.floor(t*5)%4),{h:'#332d37',s:'#c39878',c:'#be7740',C:'#854526'},x,y,1);
  else{
    rect(ctx,x-6,y-10,12,10,'#282c38');rect(ctx,x-5,y-11,10,2,'#c2a471');
    rect(ctx,x-3,y-7,6,3,r.stage===2&&lit?'#ff755f':'#80e3cc');
  }
  if(r.stage===2){
    ctx.save();
    const sweep=Math.sin(t*2)*5;
    if(lit){ctx.fillStyle='rgba(255,101,78,.28)';ctx.beginPath();ctx.moveTo(x-7,y-16);ctx.lineTo(x-9+sweep,y+2);ctx.lineTo(x+10+sweep,y+2);ctx.fill();}
    rect(ctx,x-10,y-19,3,11,'#534c4a');rect(ctx,x-12,y-20,8,4,'#373842');rect(ctx,x-6,y-19,2,2,lit?'#ff785f':'#7ff2ca');ctx.restore();
  }
  if(FIELD.guidance){
    const px=Math.max(10,Math.min(w-10,x)),py=Math.max(12,Math.min(h-9,y-20));
    ctx.fillStyle='#ffda84';ctx.beginPath();ctx.moveTo(px-4,py-4);ctx.lineTo(px+4,py-4);ctx.lineTo(px,py);ctx.fill();
  }
  if(r.stage===1){
    const plate=route[Math.max(0,r.index-1)],px=plate[0]*16-cx,py=plate[1]*16-cy;
    rect(ctx,px+2,py+10,12,4,'#376f72');rect(ctx,px+4,py+11,8,1,'#abdfc5');
  }
  const title=FIELD.titles[r.stage]||'Signal station';
  const hint=['Stay within four tiles of the coat.','Follow the copper line from left to right. A friend can power the teal plate.',
    'Stop one tile short. Step onto the green signal to cross.','Turn the receiver toward a stronger signal, then fix the bearing.'][r.stage];
  let msg=r.stage===2?(lit?'Red light · hold outside the signal':'Green light · cross now'):FIELD.objectives[r.stage]||'Approach the beacon to mark a destination.';
  if(FIELD.hints&&hint)msg=hint;
  if(FIELD.guidance||FIELD.hints===2)msg+=' · '+distance+' tiles '+(me[1]>p[1]?'N':me[1]<p[1]?'S':'')+(me[0]>p[0]?'W':me[0]<p[0]?'E':'');
  const handoff=r.stage===0&&GS_REQUIRED.find((id,i)=>!gsHas(id)&&r.index>=Math.floor((i+1)*last/GS_REQUIRED.length));
  if(handoff)msg='Collect the handoff · tap the courier';
  if(el.firstChild.textContent!==title)el.firstChild.textContent=title;
  if(el.children[1].textContent!==msg)el.children[1].textContent=msg;
  if(document.querySelector('#fgModal.on'))return;
  if(r.stage===0){
    const item=handoff;
    if(item){
      if(!r.contact||distance>1)return;
      gsCollect(item);r.contact=false;toast(GS_CONTENT[item].title,'gold');
    }
    if(distance<=4)r.elapsed+=dt;
    if(r.elapsed>=550){r.elapsed=0;if(r.index<last)r.index++;else if(distance<=1)fieldFinish();}
  }else if(r.stage===2){
    if(distance>0)r.armed=true;
    if(distance===0&&r.armed){r.armed=false;if(!lit){const site=storyGroundSites().find(s=>s.x===p[0]&&s.y===p[1]);
      if(site&&gsCollect(site.id))toast(GS_CONTENT[site.id].title,'gold');
      const next=fieldCrossingPoint();
      if(next)FIELD.route=[next];else fieldFinish();}else toast('Spotted · step away and try the next green','loss');}
  }else if(distance<=1){
    if(r.stage===4){FIELD.run=null;el.remove();fieldTravel();}
    else if(r.stage===3)fieldTune();
    else fieldConsole(r.stage);
  }
}
function fieldTune(){
  const r=FIELD.run,route=FIELD.route,last=route.length-1;
  const target=(r.index*7+3)%12;
  let dial=(target+4)%12;
  modal('<section class="field-console"><small>SHORTWAVE RECEIVER</small><h3>Find the strongest signal</h3><div class="field-dial" aria-hidden="true">▲</div><p class="field-meter" aria-live="polite"></p><div class="field-controls"><button class="btn" data-tune="-1" aria-label="Turn left">↶</button><button class="btn gold" data-tune="0">Fix bearing</button><button class="btn" data-tune="1" aria-label="Turn right">↷</button></div></section>','gs-modal');
  const el=document.querySelector('.field-console');
  const strength=()=>6-Math.min((dial-target+12)%12,(target-dial+12)%12);
  const update=()=>{el.querySelector('.field-dial').style.transform='rotate('+dial*30+'deg)';el.querySelector('.field-meter').textContent='Signal '+strength()+' / 6';};
  el.querySelectorAll('[data-tune]').forEach(b=>b.onclick=()=>{
    const step=Number(b.dataset.tune);
    if(step){dial=(dial+step+12)%12;update();return;}
    if(strength()<6){toast('Weak bearing · turn toward stronger reception','loss');return;}
    closeModal();
    if(r.index===last){fieldFinish();return;}
    r.index=Math.min(last,r.index+Math.ceil(last/2));toast('Bearing fixed · follow the next pulse','gold');
  });
  update();
}
function fieldTravel(){
  const places=wdGen().L.filter(l=>l.reg===0&&['golf','stables','track'].includes(l.k));
  modal('<h3>Signal station</h3><p>Choose a marked trail.</p>'+places.map((l,i)=>'<button class="btn wide" data-field-trip="'+i+'">'+esc(wdName(l))+'</button>').join(''),'gs-modal');
  document.querySelectorAll('[data-field-trip]').forEach(b=>b.onclick=()=>{closeModal();wdWalkTo(...places[Number(b.dataset.fieldTrip)].door);});
}
function fieldConsole(stage){
  const r=FIELD.run,angles=stage===1?[1,0,2]:[2,1,1],goal=[0,0,0];
  modal('<section class="field-console"><small>SERVICE RELAY</small><h3>Bridge the copper contacts</h3><p>Turn each link to carry current from left to right.</p><div class="field-links"></div><p class="field-meter" aria-live="polite"></p><button class="btn wide" data-field-leave>Leave relay</button></section>','gs-modal');
  const panel=document.querySelector('.field-console'),links=panel.querySelector('.field-links');
  const refresh=()=>{
    let power=true;
    angles.forEach((v,i)=>{const b=links.children[i];power=power&&v%2===goal[i];b.style.setProperty('--angle',(90*v)+'deg');b.classList.toggle('live',power);b.setAttribute('aria-label','Contact '+(i+1)+(v%2?' vertical':' horizontal'));});
    panel.querySelector('.field-meter').textContent=power?'Circuit closed':'Input live · output offline';
    if(power){closeModal();fieldFinish();}
  };
  angles.forEach((v,i)=>{const b=document.createElement('button');b.innerHTML='<i></i>';links.append(b);b.onclick=()=>{angles[i]++;refresh();};});
  // A nearby partner can supply current at the preceding tile while the operator works.
  const pad=FIELD.route[Math.max(0,r.index-1)];
  const assist=()=>{
    if(!panel.isConnected)return;
    if(S.resortOnline&&performance.now()-RP.at<9000&&[...RP.peers.values()].some(p=>Math.floor(p.tx/16)===pad[0]&&Math.floor(p.ty/16)===pad[1])){
      angles[0]=0;toast('Partner connected the first contact','gold');refresh();return;
    }
    setTimeout(assist,1000);
  };
  setTimeout(assist,100);
  panel.querySelector('[data-field-leave]').onclick=()=>{FIELD.run=null;GR.el.querySelector('.field-tracker')?.remove();closeModal();};
  refresh();
}
function fieldFinish(){
  const r=FIELD.run;if(!r)return;
  FIELD.run=null;GR.el.querySelector('.field-tracker')?.remove();
  const q=gsState();
  if(r.stage===0){q.deductions.founder=true;}
  if(r.stage===1){q.deductions.founder=true;gsCollect('compartment');}
  
  if(r.stage===3)q.deductions.fieldSignal=true;
  if(r.echo){q.safehouse.echoLamp=true;save();modal('<h3>Beacon recovered</h3><p>The restored lamp is on display in your room.</p><button class="btn wide" data-a="closeModal">Return to the Grounds</button>','gs-modal');return;}
  save();
  modal('<div class="gs-kicker">FIELD ASSIGNMENT COMPLETE</div><h3>'+['The courier leaves a case of marked exhibits.','A brass panel slides aside. The grounds plan is inside.','The crossing opens. Your cottage and racing archive are accessible.','The signal station is yours. Its trails now connect the resort.'][r.stage]+'</h3>'+fieldCard(),'gs-modal');
}

function fieldDesk(){
  const q=gsState(),channel=q.deductions.fieldChannel;
  modal('<section class="field-console"><small>HQ · PRIVATE TRANSMITTER</small><h3>Who gets your signal?</h3><p>'+ (channel?'Your receiver is tuned to '+(channel==='archive'?'the archive.':'the grounds crew.'):'One channel reveals an unfiled transmission. The other directs you to resort trails.')+'</p><button class="btn wide" data-channel="archive">Archive frequency</button><button class="btn wide" data-channel="grounds">Grounds crew</button></section>','gs-modal');
  document.querySelectorAll('[data-channel]').forEach(b=>b.onclick=()=>{
    q.deductions.fieldChannel=b.dataset.channel;save();
    if(b.dataset.channel==='grounds'){gsSafeClose();fieldTravel();return;}
    modal('<div class="gs-kicker">Archive frequency · incoming</div><h3>Someone answers with your call sign.</h3><p>A second transmitter is still active.</p><button class="btn wide" data-a="fieldEcho">Trace the echo</button>','gs-modal');
  });
}
ACT.fieldEcho=()=>{
  if(!gsState().deductions.fieldSignal)return;
  if(GS_UI.safe)gsSafeClose();openGrounds();fieldBegin();
  if(!FIELD.run)return;
  FIELD.route=FIELD.route.slice().reverse();FIELD.run.stage=3;FIELD.run.echo=true;
};
