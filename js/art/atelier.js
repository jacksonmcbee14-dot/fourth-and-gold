// Logical pixels. Scenery is baked into the existing chunk and room caches.
const Atelier=(()=>{
 const trees=new Map();
 function lamp(x,a,b,r,c){
   const g=x.createRadialGradient(a,b,0,a,b,r);
   g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
   rect(x,a-r,b-r,r*2,r*2,g);
 }
 const leaves={
 oak:'172f35 245044 42754c 78a353 bace70',pine:'102335 173f43 236055 488169 99b884',
 jungle:'102d3b 155251 227863 68ac60 c2d765',willow:'232e3a 344e49 567948 90aa58 dad57d',
 blossom:'492e4a 864363 bd647d f49898 ffd5b8',snowpine:'263550 42617a 6e99ad b1d6db fff8e5',
 palm:'163442 135354 2b8661 7eaa57 e0d573',deadpine:'332941 56394a 865860 bb7c60 ecb379'};
 function tree(x,X,Y,type,v){
   const key=type+v%16;
   if(!trees.has(key)){
    const c=document.createElement('canvas');c.width=32;c.height=36;
    const z=c.getContext('2d'),rand=prng(283+v%16),n=m=>Math.floor(rand()*m);
    const p=(a,b,w,h,s)=>rect(z,a+15,b+33,w,h,s),pal=leaves[type]?.split(' ').map(a=>'#'+a);
    for(let i=0;i<5;i++)p(-5+i,-i,11+i,1,'#10173166');
    if(type==='crystal'){
     for(let j=-1;j<2;j++){
      const h=10+n(8)+(j?0:7);
      for(let i=0;i<h;i++){const a=j*5+Math.round(j*i*.16),w=Math.min(3,h-i);
       p(a-w,-i,w*2,1,j?'#44569a':'#975ead');p(a-w,-i,w,1,j?'#67d2d1':'#e4a1eb');p(a-w,-i,1,1,'#e5ffff')}
     }
     lamp(z,15,20,14,'#70eaff44');
    }else{
     const h=16+n(7);
     for(let i=0;i<h;i++){const a=type==='palm'?Math.round(3*Math.sin(i*.2)):0;
      p(a-2,-i,4,1,'#352735');p(a-1,-i,1,1,i%4?'#935e42':'#684234')}
     function tuft(a,b,r,tone){
       for(let j=-r;j<=r;j++){
        let w=Math.round(Math.sqrt(r*r-j*j))+n(2);
        p(a-w,b+j,2*w+1,1,pal[0]);
        if(w>1)p(a-w,b+j,w*2-1,1,pal[j>1?1:tone]);
        if(j<0)p(a-w+1,b+j,1+n(w),1,pal[Math.min(4,tone+1)]);
       }
       for(let i=0;i<6;i++)p(a+n(r*2)-r,b-n(r),2,1,pal[2+n(3)]);
     }
     if(type.endsWith('pine')){
      for(let k=0;k<4;k++){
       let w=9-k*2,b=-5-k*5-n(2);
       for(let i=0;i<w+3;i++){const d=Math.max(1,w-Math.floor(i*.8));
        p(-d,b-i,d*2,1,pal[0]);p(-d,b-i,d+n(2),1,pal[2]);p(-d,b-i,1+n(3),1,pal[3]);
        if(i%2===0)p(n(d),b-i,2,1,pal[2]);}
       for(let i=-w;i<w;i+=3)p(i,b-1-n(3),2,2,pal[1+n(3)]);
      }
     }else if(type==='palm'){
      for(let k=-3;k<=3;k++)for(let i=0;i<12;i++){
       const a=Math.round(k*i/3),b=-h+Math.round(i*i/12-i*(1.8-Math.abs(k)*.4));
       p(a,b,2,3,pal[1]);p(a,b,2,1,pal[3+i%2]);}
     }else{
      if(type==='willow')for(let i=-9;i<=9;i+=2)p(i,-h,1,9+n(9),pal[1+n(3)]);
      tuft(2,-h+5,7,1);tuft(-5,-h+4,5,2);tuft(5,-h,5,2);tuft(-2,-h-3,6,3);
     }
    }
    trees.set(key,c);
   }
   x.drawImage(trees.get(key),X-7,Y-19);
 }
 function tile(x,a,b,t,R,v,tx,ty,at){
  const r=prng((tx+ty*257)*3091),n=m=>Math.floor(r()*m),p=(u,y,w,h,c)=>rect(x,a+u,b+y,w,h,c);
  if([0,3,7,9,14].includes(t)){
   const f=wdNoise(tx,ty,4,101);
   p(0,0,16,16,f<.43?'#102c4780':f>.6?'#d7a95825':'#12334550');
   for(let i=0;i<(f>.48?2:1);i++){
    const u=n(12),y=n(13)+2;
    p(u,y,4,1,'#0e253633');p(u+1,y-1,1,2,'#122f3955');p(u+2,y-2,1,2,'#ffec9737');
   }
   if(at(0,-1)===3)p(0,0,16,3,'#182a343c');
  }else if([2,11,13].includes(t)){
    p(0,0,16,16,t===13?'#101d45aa':'#0c5a68a0');
    for(let y=0;y<16;y+=2){
     const d=n(7),edge=at(0,-1);
     if(![2,11,13,6].includes(edge))p(0,y,16,2,'#122641'+(115-y*6).toString(16).padStart(2,'0'));
     p(d,y,n(9)+1,1,y%4?'#86ecda39':'#20235940');
    }
    for(let j=0;j<16;j+=2){
     if(![2,11,13,6].includes(at(-1,0)))p(0,j,1+n(4),2,'#9dd9bb77');
     if(![2,11,13,6].includes(at(1,0)))p(14,j,2,2,'#a8ede277');
    }
  }else if(t===4){
   p(0,0,16,16,R.g[0]);p(2,13,14,2,'#14193566');
   const h=7+n(6);
   for(let i=0;i<h;i++){
    let w=Math.min(7,3+Math.floor(i*.7)),a=7-w+n(2);
    p(a,14-h+i,w*2,1,'#38344a');p(a,14-h+i,w+1,1,i<3?'#9e98a3':'#686679');
    if(i<4)p(a+2,14-h+i,w,1,R.id==='summit'?'#f3effa':'#bbb1aa');
   }
  }else if(t===1){
   for(let i=0;i<10;i++)p(n(12),n(16),1+n(4),1,i%2?'#542e3544':'#ffedbb66');
   for(let j=0;j<16;j+=4)for(let i=0;i<2;i++){
    if(at(i?1:-1,0)!==1)p(i?14:0,j,2,3,'#57383d55');
    if(at(0,i?1:-1)!==1)p(j,i?14:0,3,2,'#56343e55');
   }
  }
 }
 function facade(x,o,X,Y){
  const w=o.w*16,h=o.h*16,d=(o.door[0]-o.x)*16+8,p=(a,b,l,k,c)=>rect(x,X+a,Y+b,l,k,c);
  if(['home','golf','stables','gunsmith'].includes(o.k)){
   for(let i of [-1,1]){
    let a=d+i*10;
    p(a-2,h-18,5,8,'#241e2b');p(a-1,h-17,3,5,'#ffb358');p(a,h-16,1,3,'#fff8cc');
    lamp(x,X+a,Y+h-15,15,'#ff993c66');
   }
   if(o.k!=='home'){
    for(let a=2;a<w-3;a+=7)p(a,20,5,3,'#1d1c3144');
    for(let a=4;a<w-4;a+=w-10){p(a,19,3,h-19,'#432f33');p(a,20,1,h-22,'#ffc891')}
    const name=o.course?o.course.slice(0,6).toUpperCase():o.k==='stables'?'BARN':'SHOP';
    const half=Math.ceil(ptextW(name)/2)+3;
    p(d-half-1,0,half*2+2,16,'#302739');
    for(let j=0;j<9;j++)p(d-10+j,-j,21-j*2,1,j%2?'#89604a':'#d6af77');
    p(d-half,2,half*2,11,'#c79255');p(d-half+1,3,half*2-2,9,'#332738');
    ptext(x,name,X+d-half+3,Y+5,'#ffe5a1');
    if(o.course){
     const k=o.course;
     if(['frost','steam','ridge'].includes(k)){
      for(const a of [13,w-14]){
       p(a-8,4,17,14,'#433847');p(a-6,5,13,12,'#765142');
       for(let i=0;i<14;i++){
        const s=Math.round(i*.85);
        p(a-s,i-7,2,3,'#e3eff3');p(a+s,i-7,2,3,'#b6d0dd');
       }
       p(a-3,6,7,8,'#ffc878');p(a,6,1,8,'#684549');p(a-3,10,7,1,'#684549');
       if(k==='steam')lamp(x,X+a,Y+5,15,'#e8fcff55');
      }
     }else if(['lakes','birch','dunes'].includes(k)){
      for(let a=1;a<w;a+=6){
       p(a,18,6,5,a%12===1?'#fff0c8':k==='dunes'?'#cc6246':'#27717b');
       p(a,23,5,2,'#462e39');
      }
      const a=10;
      p(a,-17,10,29,'#f6e9c7');p(a,-7,10,6,'#aa4b3b');p(a,-18,10,7,'#45364a');
      p(a+2,-17,6,5,'#ffd98b');p(a-2,-20,14,3,'#964344');
      lamp(x,X+a+5,Y-15,16,'#ffc2677f');
     }else if(['sakura','canyon'].includes(k)){
      for(let level=0;level<2;level++)for(let i=0;i<8;i++){
       const a=level*9+i*2;
       p(a,8-i-level*8,w-2*a,1,i%2?'#702e42':'#a14a4a');
       p(a,9-i-level*8,2,2,'#ebbd74');p(w-a-2,9-i-level*8,2,2,'#ebbd74');
      }
      for(let a of [4,w-9]){p(a,19,6,12,'#ab3547');p(a,22,6,6,'#ff9861');lamp(x,X+a,Y+24,12,'#ff804772')}
     }else if(['grotto','skyline'].includes(k)){
      for(const a of [4,w-16]){
       p(a,-8,12,48,'#443d55');p(a+2,-6,3,44,'#756b83');
       for(let j=0;j<12;j++)p(a+j/2,-8-j,12-j,1,'#2c293f');
       p(a+4,0,4,10,'#a3cfee');lamp(x,X+a+6,Y+4,17,'#7ab7fb90');
      }
     }
     // Keep the venue name above any projecting eaves.
     p(d-half,2,half*2,11,'#c79255');p(d-half+1,3,half*2-2,9,'#332738');
     ptext(x,name,X+d-half+3,Y+5,'#ffe5a1');
     for(const a of [1,w-10]){
      p(a,h-6,10,6,'#5b3934');p(a,h-6,10,1,'#de9858');
      for(let i=0;i<4;i++){p(a+2*i,h-11+i%2,4,5,'#295748');p(a+2*i,h-11+i%2,2,2,o.reg%2?'#f38a70':'#ffdda0')}
     }
    }
   }
  }else{
   const cloth=['#ba5341','#427477','#4777a2','#a9763e','#5d799b','#5b8a86','#9c542d','#9171a3','#bf647d','#197489','#5d4f87','#8e6734'][o.reg];
   if(o.k==='track'){
    for(let a=15;a<w-15;a+=5){
     p(a,-3,4,10,cloth);p(a,-3,2,10,'#fff4c775');p(a,7,4,2,'#1c1937');
     p(a,10,2,2,'#efb89b');p(a,12,3,3,cloth);
    }
    const word=o.track.toUpperCase().slice(0,7),size=ptextW(word);
    p(w/2-size/2-3,h/2-5,size+6,11,'#292436');
    ptext(x,word,X+w/2-size/2,Y+h/2-2,'#f7d990');
   }
   if(o.k==='marsh'){
    const random=prng(101+o.m);
    for(let j=0;j<10;j++){
     let a=(j%2?63:18)+random()*13,b=5+random()*35;
     p(a,b,7,2,'#143446');p(a,b-1,6,2,'#679969');p(a+1,b-2,3,1,'#a4bf74');
     if(j%3===0)p(a+3,b-3,2,2,'#ffcda2');
    }
    for(let i=0;i<8;i++){p(d-10+i*3,h-14,3,4,i%2?cloth:'#dcb382');p(d-10+i*3,h-10,3,1,'#2c2533')}
    for(let a of [d-9,d+11])p(a,h-10,2,8,'#654333');
   }
   if(o.k==='lookout'){
    p(8,3,31,3,cloth);p(9,4,30,1,'#ffd590');
    p(22,-7,1,10,'#33273c');p(23,-7,9,5,cloth);
   }
   const a=o.k==='marsh'?d+12:6;
   p(a,h-25,1,25,'#302637');p(a+1,h-25,10,6,cloth);
   p(a+2,h-24,8,1,'#f6d69e');p(a+1,h-19,3,2,'#493347');
  }
 }
 function room(c,id,tier=0){
  const x=c.getContext('2d'),r=prng(827),p=(...args)=>rect(x,...args);
  const gold='#dca66a',ink='#201b2c',cream='#ffecb2';
  const tint={midnight:'#af92ff',cellar:'#ff854a',gilt:'#ffe79b',boathouse:'#74ddd9'}[id]||'#ffae59';
  function pendant(a,b,h){
   p(a,b,1,h,ink);b+=h;
   for(let j=0;j<5;j++)p(a-j,b+j,2*j+1,1,j===4?gold:ink);
   p(a-2,b+5,5,3,cream);p(a-1,b+8,3,1,gold);lamp(x,a,b+6,26,tint+'70');
  }
  function pine(a,b,h,color){
   p(a,b-h,2,h,ink);
   for(let i=0;i<h-4;i++){let w=Math.round(i*.23+r()*2-(i%7)*.3);p(a-w,b-h+i,2*w+1,1,color)}
  }
  function rug(a,b,w,h,col){
   p(a-2,b+2,w+4,h,'#0d0a1755');p(a,b,w,h,ink);p(a+1,b+1,w-2,h-2,gold);p(a+2,b+2,w-4,h-4,col);
   for(let i=4;i<w-3;i+=4){p(a+i,b+4,2,1,gold);p(a+i,b+h-5,2,1,gold)}
   for(let j=-10;j<=10;j++){const d=10-Math.abs(j);p(a+w/2-d,b+h/2+j,2*d+1,1,d%4?ink:gold)}
  }
  if(id==='welcome'){
   for(let j=0;j<65;j++)p(0,j,192,1,'rgb('+[14+j*.65,23+j*.54,48+j*.7].join(',')+')');
   for(let j=0;j<92;j++)p(r()*192,r()*64,1,1,j%4?'#a9bde9':cream);
   for(let j=-9;j<=9;j++){let w=Math.round(Math.sqrt(81-j*j));p(153-w,31+j,2*w+1,1,cream)}
   lamp(x,153,31,34,'#ffdaa050');
   for(let a=0;a<192;a++){
    const y=51+Math.round(Math.abs((a+11)%53-26)*.65+Math.sin(a*.4)*2);
    p(a,y,1,Math.max(0,70-y),'#253452');p(a,y,1,1+r()*3,'#a5abc9');
   }
   for(const side of [0,1])for(let i=0;i<12;i++){
    const a=side?191-i*2:i*2;
    pine(a,155+r()*42,43+r()*52,i%2?'#142336':'#213849');
   }
   for(let j=0;j<48;j++){
    let w=Math.floor(j*1.37);
    p(96-w,78+j,w*2+1,1,j%5?'#312637':'#18192c');
    for(let i=0;i<w;i+=6)p(96-w+i,78+j,3,1,'#9e799333');
   }
   for(let j=0;j<52;j++)for(const s of [-1,1]){
    const a=96+s*Math.floor(j*1.37);
    p(a-2,73+j,5,3,'#efdcb9');p(a,78+j,2,2,gold);
    if(j%7===0){p(a,81+j,2,3,cream);lamp(x,a,82+j,9,'#ffac4b88')}
   }
   for(let a of [58,132,96])lamp(x,a,a===96?218:164,42,'#ffa84163');
   for(let j=0;j<80;j++){let w=16+j*.31;p(96-w,240+j,2*w,1,'#f9c37b55');p(96-w+r()*w*2,240+j,r()*6,1,'#ffffff88')}
   for(let i=0;i<26;i++)pine(i%2?188-r()*26:r()*26,242+r()*75,26+r()*48,i%2?'#172d35':'#23444a');
  }else if(id==='hub'){
   for(let j=0;j<7;j++)p(0,12+j,192,1,[ink,gold,'#704439','#493032',ink,ink,gold][j]);
   for(let a of [16,64,128,176])pendant(a,18,13);
   for(let a of [4,31,139]){
    for(let j=0;j<2;j++){
     const b=125+j*28;p(a,b,20,24,'#946344');p(a+1,b+1,18,22,'#382330');p(a+3,b+3,14,18,'#573834');
    }
    p(a+16,151,3,2,cream);
   }
   for(let a of [60,125]){
    p(a,107,7,72,'#272333');p(a+1,108,2,70,'#846655');
    for(let b of [108,115,167,174])p(a-2,b,11,3,gold);
   }
   for(let j=0;j<14;j++){p(72+j,180+j,48-2*j,1,'#ff913023')}
   lamp(x,96,172,58,'#fc662653');
   for(let i=0;i<12;i++){const a=4+i*7,h=6+r()*8;p(a,315-h,4,h,i%3?'#38716b':'#af5841');p(a+1,312-h,2,4,gold);p(a,310,4,2,cream)}
  }else if(id.startsWith('home/')){
   const space=id.slice(5);
   const fabric=['#83373a','#255456','#754453','#863f31','#2c5058','#39364f','#5b2e58'][tier];
   if(space==='vault'){
    for(const a of [44,146]){
     p(a,0,3,34,ink);p(a-10,32,23,7,ink);p(a-8,35,19,2,'#b4edff');
     lamp(x,a,37,39,'#9edbff50');
    }
    for(let i=0;i<15;i++){p(50+i*9,177,6,4,ink);p(50+i*9,177,4,4,gold)}
   }else if(space==='green'){
    for(let i=0;i<24;i++)pine(i*8,147,20+r()*25,i%2?'#264d43':'#19373a');
    lamp(x,96,116,105,'#ffda823d');
   }else{
    if(tier<6){
     pendant(46,28,16);pendant(111,28,16);
     if(space==='main'||space==='bed')rug(61,202,104,58,fabric);
     if(space==='game')for(let j=0;j<5;j++){
       p(51,182+23*j,136,1,'#66ffe055');p(55+j*29,182,1,93,'#ff61cb66');
     }
    }
    for(let i=0;i<55;i++){
     p(70+i*.55,173+i,29+i*.25,1,i%5?'#a7d6ff16':'#a7d6ff08');
    }
    lamp(x,86,62,55,'#9ecdfa34');
   }
  }else if(id==='suite'){
   rug(64,196,108,68,'#763848');pendant(48,5,27);pendant(144,5,27);
   lamp(x,96,80,88,'#89b7f236');
  }else{
   const accent={cellar:'#6b3035',midnight:'#473465',gilt:'#845535',boathouse:'#174659'}[id];
   if(accent){
    rug(71,205,50,78,accent);
    for(let a of [24,127]){
     p(a,229,41,21,ink);p(a+1,228,39,18,accent);
     for(let j=0;j<3;j++){p(a+2+j*13,230,11,8,'#ffffff20');p(a+7+j*13,233,1,2,gold)}
     p(a+5,251,31,12,ink);p(a+6,250,29,10,'#845849');p(a+8,252,25,1,gold);
     p(a+17,246,4,9,'#294840');p(a+18,243,2,4,cream);p(a+24,251,3,3,cream);
    }
   }
   for(let a of [48,144]){
    pendant(a,0,13);lamp(x,a,162,55,tint+'34');
    for(let i=0;i<44;i++){
     let angle=i*Math.PI/22;
     p(a+34*Math.cos(angle),169+14*Math.sin(angle),1,1,gold);
    }
   }
  }
  const g=x.createRadialGradient(96,150,52,96,150,199);
  g.addColorStop(0,'#18142a00');g.addColorStop(1,'#0a0c258c');p(0,0,192,320,g);
  return c;
 }
 function light(x,t,cx,cy,W,H,world){
  const night=(1-wdDay(t).light)*.5;
  for(const o of world.L){
   const a=o.door[0]*16+8-cx,b=o.door[1]*16-cy;
   if(a<-42||a>W+42||b<-42||b>H+42||!regOpen(o.reg))continue;
   x.globalAlpha=.32+.6*night;
   lamp(x,a,b-5,36+Math.sin(t*2),'#ffad495b');
   if(!S.resortEco)for(let i=0;i<5;i++){
    const u=(t*.23+i*.2)%1;
    rect(x,a+Math.sin(t+i*4)*16,b-30*u,1,1,'#ffe39c');
   }
   x.globalAlpha=1;
  }
  if(S.resortEco)return;
  const g=x.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#ffd99a30');g.addColorStop(.45,'#2b275400');g.addColorStop(1,'#14163649');
  rect(x,0,0,W,H,g);
 }
 return {room,tile,tree,facade,light,lamp};
})();

// Eight-unit silhouettes, matched to the twelve destinations in the lodge.
function lodgeGlyph(id){
 const d={
  league:'M2 1h4v1h2v3H6V3h1v1H6v2H5v1h2v1H1V7h2V6H2V4H1V3h1v2H0V2h2z',
  links:'M3 0h1v2h1v1h1v1H5v1h2v1H4v2H3V6H0V5h2V4H1V3h1V2h1z',
  tv:'M0 1h8v5H5v1h2v1H1V7h2V6H0zM1 2v3h6V2z',
  fireside:'M4 0v2h2v2h1v3H5V5H4V4H3v3H1V3h1v1h1V1z',
  library:'M0 1h3v1h2V1h3v6H5v1H3V7H0zM3 3v3h2V3z',
  wheel:'M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1zM2 2v4h4V2zM3 3h2v2H3z',
  hazard:'M0 0h8v8H0zM1 1v2h2V1zM3 3v2h2V3zM5 5v2h2V5z',
  slots:'M1 0h5v2h2v3H6v3H0V2h1zM1 3v2h1V3zM3 3v2h1V3zM5 3v2h1V3z',
  stairs:'M0 6h2V4h2V2h2V0h2v8H0z',
  merchant:'M1 3h1V1h4v2h1v5H1zM3 2v1h2V2z',
  bar:'M0 0h8v2H7v1H6v1H5v3h2v1H1V7h2V4H2V3H1V2H0z',
  book:'M1 0h6v8H1zM2 2v1h4V2zM2 4v1h3V4z'
 };
 return '<svg aria-hidden="true" viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill-rule="evenodd" d="'+d[id]+'"/></svg>';
}

function venueTrim(x,id,X,Y,w,h,D,t){
 const p=(a,b,l,k,c)=>rect(x,X+a,Y+b,l,k,c);
 const brass='#dba262',ink='#241e32',light='#fff1ba';
 if(id==='cellar'){
  for(const a of [2,11]){p(a,6,3,2,brass);p(a,12,3,1,brass)}
  p(5,9,6,1,ink);p(7,10,2,2,light);
  return;
 }
 if(id==='midnight'){
  for(let j=0;j<5;j++){
   p(5+j*3,4-j*2,w-10-j*6,2,j%2?ink:'#b490e3');
   p(6+j*8,16,1,4,'#9274ae');
  }
  for(let a of [2,w-9]){
   p(a,24,7,22,ink);
   for(let i=0;i<5;i++)p(a+1,26+i*4,5,2,Math.sin(t*2+i)>0?'#c3aaff':'#685995');
  }
 }else if(id==='boathouse'){
  for(let a of [5,w-17]){
   p(a,23,12,2,ink);p(a+5,25,1,8,ink);p(a,29,12,1,ink);
   p(a-1,34,14,2,brass);
  }
  for(let a=0;a<w;a+=4)p(a,42,3,4,'#225065');
  for(let j=0;j<5;j++){p(w/2-3,3+j,6,1,j%2?ink:brass)}
 }else{
  for(let a=4;a<w-4;a+=10){p(a-1,13,6,2,brass);p(a-1,44,6,3,brass)}
  for(let i=0;i<6;i++)p(9+i*3,7-i,w-18-i*6,1,i%2?brass:light);
 }
 for(let side of [-1,1]){
  const a=D+8+side*9;
  p(a-1,h-13,4,7,ink);p(a,h-12,2,4,light);
  Atelier.lamp(x,X+a,Y+h-10,11,id==='midnight'?'#c285ff80':'#ffa95177');
 }
 p(D,h-1,16,1,brass);
}

let paddockPlate;
function paddock(){
 if(paddockPlate)return paddockPlate;
 const c=document.createElement('canvas');c.width=192;c.height=320;
 const x=c.getContext('2d'),p=(...args)=>rect(x,...args),random=prng(1937);
 const sky=x.createLinearGradient(0,0,0,164);
 sky.addColorStop(0,'#273957');sky.addColorStop(.6,'#c97965');sky.addColorStop(1,'#fbd694');
 p(0,0,192,320,sky);
 for(let j=-13;j<14;j++){
  const w=Math.round(Math.sqrt(169-j*j));p(129-w,98+j,2*w,1,'#ffecac');
 }
 Atelier.lamp(x,129,98,48,'#ffbb5877');
 for(let i=0;i<192;i++){
  const y=132+12*Math.sin(i*.04)+6*Math.cos(i*.12)+random()*3;
  p(i,y,1,180-y,'#654354');p(i,y+19,1,180-y,'#473951');
 }
 for(let i=0;i<19;i++)Atelier.tree(x,i*11-6,158+Math.floor(random()*13),'pine',i);
 p(0,182,192,138,'#526d4c');
 for(let i=0;i<420;i++)p(random()*192,182+random()*138,random()*6,1,i%2?'#8d9658':'#345546');
 for(let j=0;j<120;j++)p(34-j*.6,198+j,29+j*1.4,1,j%4?'#9f7457':'#986a52');
 for(let a=0;a<192;a+=19){p(a,179,4,24,'#523443');p(a,179,2,23,'#dda771')}
 for(let b of [183,192]){p(0,b,192,4,'#805044');p(0,b,192,1,'#ffe0ac')}
 for(let a=11;a<86;a+=5){p(a,142,5,57,'#702f37');p(a,143,3,56,'#ad5042')}
 for(let j=0;j<28;j++){
  const w=5+1.35*j;p(48-w,116+j,w*2,1,j%4?'#333345':'#55465a');p(48-w,116+j,2,1,'#ffbb75');
 }
 p(33,160,30,39,'#341e32');p(36,163,24,36,'#5b3540');
 for(let i=0;i<24;i++){p(36+i,166+i,2,2,'#e2b788');p(36+i,189-i,2,2,'#e2b788')}
 for(const a of [16,67]){p(a,159,12,12,'#f7af64');p(a+5,159,2,12,'#543039');p(a,164,12,2,'#543039');Atelier.lamp(x,a+6,165,19,'#ffb34262')}
 p(29,146,38,10,'#372b38');ptext(x,'STABLES',35,149,'#ffda93');
 return paddockPlate=c;
}
