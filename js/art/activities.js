// Baked scenery in world pixels. Moving actors and all playable targets stay in the game renderers.
const ActivityArt=(()=>{
 const cache=new Map(), strips=new Map();
 const ink='#161b2b',gold='#dcb16d',cream='#ffeac0';
 function plate(id){
  if(cache.has(id))return cache.get(id);
  const c=document.createElement('canvas');c.width=192;c.height=['kennel','range'].includes(id)?320:36;
  const x=c.getContext('2d'),p=(...args)=>rect(x,...args),rng=prng(9981),n=k=>Math.floor(rng()*k);
  function boards(top,end,step,a,b){
    for(let y=top;y<end;y+=step){
     p(0,y,192,step,y%(2*step)?a:b);p(0,y,192,1,'#150f1d55');
     for(let j=0;j<12;j++)p(n(192),y+1+n(step-1),3+n(13),1,j%2?'#ffddac10':'#15122618');
    }
  }
  function frame(a,b,w,h,color){
   p(a-2,b-2,w+4,h+5,ink);p(a-1,b-1,w+2,h+2,gold);p(a,b,w,h,color);
  }
  function mountains(y){
   for(let i=0;i<192;i++){
    const h=Math.floor(7+5*Math.sin(i*.088)+3*Math.cos(i*.21)+n(3));
    p(i,y-h,1,h,'#3a415e');p(i,y-h,1,1+n(2),'#9e9cc1');
   }
  }
  if(id==='kennel'){
   boards(0,200,7,'#57393a','#4f3535');
   for(let a of [6,67,122,182]){p(a,0,5,198,'#312233');p(a,0,1,198,gold)}
   for(let a of [15,132]){
    frame(a,78,45,94,'#271e2a');
    for(let j=0;j<3;j++){
     const y=103+j*30;
     p(a,y,45,4,'#965e40');p(a,y,45,1,gold);
     for(let k=0;k<4;k++){
      const l=a+3+10*k,h=10+n(10);
      p(l,y-h,8,h,['#398077','#9b4246','#5e729d','#b58443'][n(4)]);
      p(l+1,y-h-2,6,3,cream);p(l+2,y-7,4,3,gold);
     }
    }
    Atelier.lamp(x,a+22,70,44,'#ffb16862');
   }
   frame(73,78,46,76,'#7c9194');
   for(let j=0;j<4;j++)Atelier.tree(x,74+j*9,136,'pine',j);
   p(95,78,3,76,ink);p(73,110,46,3,ink);
   p(0,192,192,8,ink);p(0,192,192,1,gold);
   boards(200,320,6,'#996247','#956548');
   frame(32,218,128,70,'#285456');
   for(let i=0;i<124;i+=5){p(34+i,220,2,66,'#ffffff0c');p(34+i,223,3,1,gold);p(34+i,282,3,1,gold)}
   for(let j=-14;j<=14;j++)p(56+Math.abs(j)*2,253+j,80-4*Math.abs(j),1,'#17233445');
  }else if(id==='range'){
   p(0,0,192,24,'#e2ab89');mountains(22);
   for(let y=22;y<320;y++)p(0,y,192,1,(y/12|0)%2?'#347151':'#397956');
   for(let i=0;i<850;i++)p(n(192),22+n(298),1+n(3),1,i%3?'#a3c87833':'#12354355');
   for(let a=0;a<198;a+=11)Atelier.tree(x,a-7,11,'pine',a);
   for(let i=0;i<27;i++){
    const b=14+i*11;
    for(let a of [-10+b*.015,187-b*.015])Atelier.tree(x,Math.round(a),b,'pine',i);
   }
   boards(296,320,5,'#66443c','#69463c');frame(76,287,40,21,'#204339');
  }else if(id==='bar'||id==='shop'){
   boards(0,36,6,'#3e2d36','#342734');
   for(let j=0;j<2;j++){
    for(let a=5;a<190;a+=9){
     const b=13+j*14,h=n(5)+5;
     p(a,b-h,6,h,['#956244','#34736b','#923d47','#5a6286'][n(4)]);
     if(id==='bar'){p(a+2,b-h-4,2,4,gold);p(a+1,b-4,4,2,cream)}
     else {p(a-1,b-h,8,1,gold);p(a+2,b-h,1,h,cream)}
    }
    p(0,13+j*14,192,2,gold);
   }
   p(78,0,36,34,ink);Atelier.lamp(x,96,16,29,'#fca34884');
   drawPerson(x,id==='bar'?'bartender':'merchant','idle0',null,96,31,1);
   p(0,29,192,7,'#714237');p(0,29,192,1,gold);
  }else{
   const league=['league','challenge','invite','golf','ranks'].includes(id);
   p(0,0,192,36,league?'#382a42':'#393753');
   for(let j=0;j<43;j++)p(n(192),n(16),1,1,cream);
   mountains(21);
   if(league){
    p(0,22,192,14,'#272533');
    for(let a of [18,45,96,147,174]){
     const b=a===96?4:10;
     p(a-9,b+22,18,10,ink);p(a-6,b+19,12,3,gold);p(a-1,b+11,3,9,gold);
     for(let j=0;j<11;j++){const w=8-Math.floor(j*.55);p(a-w,b+j,w*2,1,j%4?'#c3894f':gold);p(a-w+2,b+j,2,1,cream)}
     for(const d of [-1,1]){p(a+d*9,b+1,2,6,gold);p(a+d*7,b+6,3,2,gold)}
     Atelier.lamp(x,a,b,19,'#ffb34452');
    }
   }else{
    p(0,15,192,10,ink);
    for(let i=0;i<300;i++)p(n(192),15+n(10),2,1,[gold,'#79445c','#588895',cream][i%4]);
    for(let a of [16,175]){p(a,4,1,20,ink);frame(a-6,4,13,4,cream);Atelier.lamp(x,a,6,27,'#ffefb799')}
    for(let i=0;i<24;i++){p(i*8,25,8,11,i%2?'#245541':'#30634c');p(i*8,29,1,3,cream)}
    for(let a of [66,80,112,126]){
      const color=a<96?'#a84441':'#38749d';drawPerson(x,'player','idle0',{c:color,h:color},a,34,a<96?1:-1);
      p(a-4,15,9,4,color);p(a-1,15,1,4,cream);
    }
    for(let a of [33,158]){p(a-5,12,1,9,gold);p(a+5,12,1,9,gold);p(a-5,21,11,1,gold);p(a,22,1,7,gold)}
   }
  }
  cache.set(id,c);return c;
 }
 function strip(id){
  if(!strips.has(id))strips.set(id,'<img class="activity-strip" alt="" width="192" height="36" src="'+plate(id).toDataURL()+'">');
  return strips.get(id);
 }
 function park(x){
  const r=prng(7003);
  for(let i=0;i<610;i++){
   const a=r()*192,b=r()*320;
   if(((a-40)/30)**2+((b-90)/16)**2<1)rect(x,a,b,4,1,'#acdfeb77');
   else rect(x,a,b,2,1,i%2?'#1936332d':'#f7da973c');
  }
  for(const a of [4,32,108,140])for(let j=0;j<4;j++){
    rect(x,a+j*8,14,3,23,'#4a3835');rect(x,a+j*8,15,1,22,cream);
    rect(x,a,20,29,2,'#eed39b');rect(x,a,29,29,2,'#ac784b');
  }
  for(let i=0;i<9;i++)Atelier.tree(x,i*5+2,69-i%3*3,'willow',i);
  for(let i=0;i<10;i++)rect(x,31+i*2,101-i%3,5,2,'#7baf6e');
  for(let j=0;j<6;j++)rect(x,117,161+j*2,24,1,j%2?'#8a5042':'#d7a26e');
 }
 function rival(x,t){
  if(typeof RG==='undefined'||RG.act?.g!=='golf'||RG.act.phase!=='playing')return;
  const a=RG.act,c=RGC[a.id],side=toS(...GOLF.ball)[0]>96?1:-1;
  const left=side>0?5:130;
  drawPerson(x,'player',Math.sin(t*2)>.97?'idle1':'idle0',c.look,left+24,95,side);
  rect(x,left,96,56,16,'#121729eb');rect(x,left,96,56,1,c.tint);
  ptext(x,c.name.slice(0,12),left+3,99,cream);
  ptext(x,'YOU '+a.me+'  VS '+a.them,left+3,106,gold);
 }
 function jockey(x,f,a,b,t){
  const look=f.npc&&typeof RG!=='undefined'&&RG.act?RGC[RG.act.id]?.look:null;
  const y=Math.round(b-29+Math.sin(9*t+f.lane)),u=Math.round(a-6);
  x.drawImage(personSprite('player','idle0',look||{c:f.silk==='rainbow'?gold:f.silk}),0,3,12,12,u,y,12,12);
  rect(x,u+2,y-1,8,2,look?.c||gold);rect(x,u+2,y+1,11,1,ink);
 }
 return {plate,strip,park,rival,jockey};
})();
