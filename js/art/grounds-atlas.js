// Architecture in logical world pixels. The map supplies each footprint and door.
function paintGroundsLandmark(ctx,o,X,Y){
  const w=o.w*16,h=o.h*16,door=(o.door[0]-o.x)*16+8;
  const region=REG[o.reg], stone='#a69b87', wood='#735443', cream='#d6cab1', gold='#d3af70', dark='#34363a';
  const roof=({links:'#315959',ridge:'#4b5d74',lakes:'#336474',birch:'#7b6144',frost:'#839eaf',steam:'#497f81',canyon:'#995449',grotto:'#574275',sakura:'#a55667',dunes:'#a56741',skyline:'#414469'})[o.course]||{ridge:'#657783',springs:'#708492',summit:'#494557',caves:'#49465a',orchard:'#77585d',cove:'#58757b'}[region.id]||'#416058';
  ctx.save();ctx.translate(X,Y);
  const r=(a,b,c,d,col)=>rect(ctx,a,b,c,d,col);
  const line=(a,b,c,d,col)=>{const n=Math.max(1,Math.abs(c-a),Math.abs(d-b));for(let i=0;i<=n;i++)r(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),1,1,col);};
  const ellipse=(a,b,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){const s=Math.round(rx*Math.sqrt(1-(j/ry)**2));r(a-s,b+j,2*s+1,1,col);}};
  const post=(a,b,H)=>{r(a,b,3,H,wood);r(a,b,1,H,cream);r(a-1,b-1,5,2,stone);};
  const window=(a,b,W,H)=>{r(a-1,b-1,W+2,H+2,dark);r(a,b,W,H,'#cfa775');r(a+1,b,2,H,'#e6c89b');r(a+(W>>1),b,1,H,wood);r(a,b+(H>>1),W,1,wood);r(a-2,b+H,W+4,2,cream);};
  const hipRoof=(a,b,W,H,col)=>{for(let j=0;j<H;j++){const inset=Math.round((H-j)*.7);r(a+inset,b+j,W-2*inset,1,col);if(j%4===3)r(a+inset,b+j,W-2*inset,1,'#0003');else if(j%4===1)for(let k=inset+3+(j%8);k<W-inset;k+=8)r(a+k,b+j,2,1,'#fff3');}r(a,b+H,W,2,dark);r(a+1,b+H,W-2,1,gold);};
  const fence=(a,b,W)=>{r(a,b,W,2,cream);r(a,b+4,W,1,stone);for(let k=0;k<W;k+=9)post(a+k,b-2,9);};
  if(['golf','stables','gunsmith'].includes(o.k)){
    const barn=o.k==='stables',club=o.k==='golf',wall=barn?'#9c5344':club?'#beae91':'#807873';
    r(2,18,w-4,h-18,wall);
    for(let y=21;y<h-3;y+=4){r(2,y,w-4,1,'#0002');for(let a=5+(y%3);a<w-6;a+=13)r(a,y+1,barn?1:5,barn?3:1,'#fff2');}
    hipRoof(0,1,w,18,barn?'#574c49':roof);
    for(const a of [7,w-19])window(a,25,11,10);
    r(door-7,h-20,14,20,dark);r(door-5,h-18,10,17,barn?'#965347':'#5e4a3e');
    if(barn){line(door-5,h-17,door+4,h-3,cream);line(door+4,h-17,door-5,h-3,cream);
      r(door-5,1,10,7,wall);hipRoof(door-7,-3,14,5,'#555054');r(door-2,2,4,4,dark);}
    if(club){hipRoof(door-15,18,30,6,roof);for(const a of [door-13,door+11])post(a,26,19);
      r(w-7,1,1,12,cream);for(let j=0;j<5;j++)r(w-6,1+j,7-j,1,'#ad5750');}
    if(!club&&!barn){r(8,0,6,13,stone);r(7,0,8,2,dark);r(door-8,19,16,5,dark);r(door-5,21,10,1,gold);}
    r(door-9,h-2,18,2,stone);
  }else if(o.k==='track'){
    r(0,0,w,h,'#526d4d');ellipse(w/2,h/2,w/2-2,h/2-3,cream);
    ellipse(w/2,h/2,w/2-4,h/2-5,'#a97654');ellipse(w/2,h/2,w/2-8,h/2-9,'#c09267');
    ellipse(w/2,h/2,w/2-12,h/2-13,'#76865a');ellipse(w/2,h/2,w/2-15,h/2-16,'#678059');
    for(let a=16;a<w-18;a+=13){r(a,5,10,9,wood);for(let j=0;j<3;j++)r(a+1,6+j*2,8,1,cream);}
    hipRoof(12,0,w-26,5,roof);for(let j=0;j<6;j++)r(door-1,h-13+j,2,1,j%2?cream:dark);
    fence(4,h-7,door-12);fence(door+7,h-7,w-door-11);
  }else if(o.k==='lookout'){
    for(const a of [7,36])post(a,17,30);
    line(9,23,36,43,wood);line(36,23,9,43,wood);
    for(let y=0;y<6;y++)r(3,14+y*2,42,2,y%2?wood:'#99785a');
    fence(3,14,42);hipRoof(0,1,48,9,roof);
    for(let y=26;y<h;y+=4)r(door-4,y,9,2,cream);
    line(30,17,35,11,dark);r(32,10,8,3,stone);
  }else if(o.k==='soak'){
    ellipse(40,25,39,21,stone);ellipse(40,25,35,17,'#486c74');ellipse(40,25,33,15,'#559799');
    ellipse(37,24,25,10,'#6cb6b1');for(let i=0;i<25;i++){const a=19+(i*13)%41,b=19+(i*3)%13;r(a,b,2+i%5,1,'#a4d1c2');}
    for(const a of [4,72]){post(a,7,17);r(a-2,4,7,5,dark);r(a,5,3,3,'#ebbc7e');}
    for(let i=0;i<3;i++)r(door-8-i,40+i*2,16+i*2,2,i%2?cream:stone);
  }else if(o.k==='dogpark'){
    r(1,4,w-2,h-6,'#658258');fence(1,3,w-3);fence(1,h-7,door-8);fence(door+6,h-7,w-door-8);
    for(const a of [2,w-4])for(let y=9;y<h-8;y+=7)post(a,y,6);
    for(const a of [13,26])post(a,19,12);r(13,22,16,2,'#c99a68');
    ellipse(55,27,7,8,'#a46849');ellipse(55,27,4,5,'#658258');post(54,34,5);
  }else if(o.k==='marsh'){
    for(let a=28;a<63;a+=4)r(a,48,3,15,wood);
    r(28,53,34,4,dark);for(let a=25;a<66;a+=2){const j=(a*11+o.m)%6;r(a,43+j,2,7,'#8b825b');r(a,43+j,1,4,'#b0a479');}
    for(let i=0;i<10;i++){const a=23+i*4;line(a,60,a-2,52-i%3,'#6d7750');}
  }
  ctx.restore();
}

// Surface marks use the region palette and tile seed, so scrolling never changes them.
function paintGroundsPath(x,X,Y,R,v){
  const b=(a,b,w,h,c)=>rect(x,X+a,Y+b,w,h,c);
  b(0,0,16,16,R.p[0]);
  if(['bayou','marsh','lake'].includes(R.id)){
    for(let row=0;row<4;row++){b(0,row*4,16,1,R.p[1]);b(1,row*4+1,14,1,'#fff2');b(2,row*4+2,1,1,'#594c44');b(13,row*4+2,1,1,'#594c44');}
  }else if(['ridge','springs','caves','summit'].includes(R.id)){
    for(let row=0;row<4;row++){b(0,row*4,16,1,R.p[1]);for(let a=(row%2)*4;a<16;a+=8){b(a,row*4,1,4,R.p[1]);b(a+1,row*4+1,Math.min(5,15-a),1,'#fff3');}}
  }else{
    for(let k=0;k<8;k++){const a=(v*7+k*5)%14,bottom=(v+k*7)%15;b(a,bottom,2,1,R.p[1]);if(k%3===0)b(a+1,bottom+1,2,1,'#fff3');}
  }
}
function paintHQArchitecture(x){
  for(let i=0;i<14;i++){rect(x,80,121+i*14,33,12,"#20303a6e");rect(x,82,121+i*14,28,1,"#dca56868");}
  const b=(a,y,w,h,col)=>rect(x,a,y,w,h,col);
  for(let y=4;y<108;y+=7)for(let a=-12;a<192;a+=24){
    const dx=a+(y%2?12:0);b(dx,y,23,6,'#414b4c');b(dx+1,y,19,1,'#586261');
  }
  for(const a of [4,82,107,183]){b(a,0,5,111,'#253235');b(a+1,0,1,111,'#878477');for(let j=6;j<110;j+=19)b(a+3,j,1,1,'#c4ad86');}
  for(const a of [14,117]){b(a,12,56,4,'#222e32');b(a+2,13,52,2,'#dfcfa9');}
  b(116,30,60,38,'#29393d');b(118,32,56,33,'#547068');
  for(let i=0;i<50;i++){const a=120+(i*13)%49,y=35+(i*7)%24;b(a,y,2+i%4,1,'#779385');}
  for(let i=0;i<28;i++)b(123+i,58-Math.floor(i/2),2,1,'#d2b483');
  for(const [a,y] of [[125,56],[138,49],[149,44]])b(a,y,2,2,'#d89a77');
  for(const a of [42,145])Atelier.lamp(x,a,16,47,"#fbe3a352");
  for(let y=121;y<320;y+=7){b(78,y,1,5,'#a39476');b(113,y,1,5,'#a39476');}
}

function paintGroundsConifer(x,X,Y,type,v){
  const snow=type==='snowpine', dead=type==='deadpine';
  const ink=dead?'#443d55':'#29463e', shade=dead?'#62586d':'#416251', tip=snow?'#e1e9df':dead?'#998b98':'#72916e';
  const apex=7+v%3;
  rect(x,X+7,Y+8,2,7,'#674e3c');
  for(const [top,radius,height] of [[6,7,7],[3,5,6],[0,3,6]]){
    for(let j=0;j<height;j++){
      const span=Math.round(radius*j/(height-1));rect(x,X+apex-span,Y+top+j,span*2+1,1,ink);
      rect(x,X+apex-span,Y+top+j,Math.max(1,span),1,j===1||snow&&j===2?tip:shade);
    }
    rect(x,X+apex-radius+1,Y+top+height-1,2,1,tip);
  }
}
