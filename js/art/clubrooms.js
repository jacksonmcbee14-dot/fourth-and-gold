// Native-pixel scenic plates. All artwork is painted once per venue.
const Clubrooms = (() => {
  const plates = new Map(), urls = new Map();
  const styles = {
    boathouse: ['#223a46','#36555a','#bfaa83','#233d47','#8ba29b'],
    cellar: ['#32272e','#684139','#bf8763','#493038','#ad7051'],
    gilt: ['#51464c','#bba797','#e5c180','#53404a','#c0a385'],
    midnight: ['#191d37','#393954','#b4a0c5','#242438','#6d6783']
  };
  function plate(id) {
    if(plates.has(id)) return plates.get(id);
    const [dark,wall,trim,floor,accent]=styles[id];
    const c=document.createElement('canvas'); c.width=192;c.height=320;
    const x=c.getContext('2d'), random=prng(193+id.length);
    const box=(a,b,w,h,col)=>rect(x,a,b,w,h,col);
    const line=(a,b,c,d,col)=>{
      const n=Math.max(1,Math.abs(c-a),Math.abs(d-b));
      for(let i=0;i<=n;i++) box(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),1,1,col);
    };
    const oval=(a,b,w,h,col)=>{for(let j=-h;j<=h;j++){const s=Math.round(w*Math.sqrt(1-(j/h)**2));box(a-s,b+j,s*2+1,1,col);}};
    const frame=(a,b,w,h,col)=>{box(a,b,w,1,col);box(a,b+h-1,w,1,col);box(a,b,1,h,col);box(a+w-1,b,1,h,col);};
    box(0,0,192,320,wall);
    if(id==='boathouse'){
      // Copper-framed picture windows looking over a regatta at sunset.
      for(let i=0;i<192;i+=6){box(i,0,1,120,dark);box(i+1,0,1,120,'#517071');}
      box(9,10,174,65,dark);
      for(let j=0;j<55;j++)box(12,13+j,168,1,['#627d91','#a69aa0','#d7ae9a','#edc9a2','#789397','#5a7982'][Math.min(5,j/9|0)]);
      for(let i=0;i<168;i++){const h=3+Math.round(3*Math.sin(i*.06)+2*Math.cos(i*.13));box(12+i,48-h,1,h+1,'#52666d');}
      for(let i=0;i<70;i++)box(13+Math.floor(random()*160),50+Math.floor(random()*16),3,1,'#91a6a1');
      for(const [a,b,s] of [[29,55,12],[84,60,18],[147,54,10]]){line(a,b,a,b-s,dark);for(let j=2;j<s;j++)box(a+1,b-s+j,Math.max(1,j/2|0),1,'#f3e4be');line(a-4,b,a+9,b,dark);box(a-2,b+1,9,1,'#a16150');}
      for(const a of [10,62,126,179]){box(a,10,3,62,dark);box(a,10,1,62,trim);}
      box(9,70,174,3,trim);
      for(const a of [22,48]){line(a,82,a+18,106,trim);line(a+18,82,a,106,trim);line(a,83,a+5,90,'#d6c69f');line(a+18,83,a+13,90,'#d6c69f');}
    } else if(id==='cellar'){
      for(let y=0;y<118;y+=6)for(let a=-8;a<192;a+=14){const dx=a+(y%12?7:0);box(dx,y,13,5,['#63453d','#754e40','#68463e'][(Math.floor(random()*3))]);box(dx+2,y,9,1,'#875d4a');}
      for(const a of [12,70,128]){oval(a+23,39,25,25,trim);oval(a+23,39,21,21,dark);box(a+2,39,43,39,dark);
        for(const y of [39,55,70]){box(a+3,y+4,40,2,trim);for(let k=0;k<5;k++){const dx=a+5+k*7;box(dx,y-4,4,8,k%3?'#456256':'#845347');box(dx+1,y-7,2,3,trim);box(dx,y,4,2,'#c4ae88');}}}
      for(const a of [12,31,50]){oval(a+8,97,9,13,'#93644a');for(const y of [90,103])box(a,y,17,2,'#493b39');}
    } else if(id==='gilt'){
      for(let a=0;a<192;a+=24){box(a,0,23,118,'#c4b5a4');for(let j=0;j<6;j++)line(a+2+j,14+j*12,a+16+j,27+j*12,'#aa9990');}
      for(const a of [16,72,128]){frame(a,16,46,50,trim);box(a+2,18,42,46,'#435759');for(let j=0;j<16;j++)line(a+3,60-j,a+42,34-j,'#677877');}
      for(const a of [4,58,122,181]){box(a,12,7,99,'#ede1c9');box(a+5,12,2,99,'#aa9480');box(a-2,9,11,4,trim);box(a-2,110,11,4,trim);}
      line(96,0,96,17,dark);for(let i=-3;i<=3;i++){const a=96+i*6,b=30-Math.abs(i)*3;line(96,18,a,b,trim);line(a,b,a,b+6,trim);box(a-1,b+5,3,3,'#ffebbd');}
    } else {
      for(let a=0;a<192;a+=32){frame(a+2,5,29,71,accent);frame(a+4,7,25,67,dark);}
      for(let i=0;i<130;i++)box(Math.floor(random()*192),9+Math.floor(random()*60),1,1,i%4?accent:'#e2d9c6');
      for(let k=0;k<16;k++){const a=10+k*11;line(96,68,a,28+Math.round(Math.abs(k-8)*3),'#74627b');}
      oval(96,54,11,11,'#d0b59e');oval(100,50,10,10,wall);
    }
    for(const y of [3,77,113]){box(0,y,192,2,trim);box(0,y+2,192,2,dark);}
    // Counter, brass foot rail, cut-glass bottles.
    box(109,77,77,27,dark);for(let a=113;a<182;a+=14)frame(a,80,11,18,accent);
    box(107,74,81,4,trim);box(110,104,75,1,trim);
    for(let i=0;i<8;i++){const a=116+i*8,h=5+(i*3%7);box(a,73-h,4,h,i%2?'#749180':'#a27958');box(a+1,70-h,2,4,trim);box(a,69,4,2,'#e3d4b6');}
    box(0,119,192,201,floor);
    for(let y=120;y<320;y+=8)for(let a=-12;a<192;a+=24){const dx=a+(y%16?12:0);box(dx,y,23,7,'rgba(255,239,202,.06)');line(dx+1,y+1,dx+16,y+1,'rgba(255,239,202,.09)');}
    // Entry runner woven around an eight-point compass rose.
    box(72,120,48,200,dark);for(const a of [73,76,115,118])box(a,120,1,200,accent);
    for(let y=138;y<297;y+=22){line(96,y-7,107,y,accent);line(107,y,96,y+7,accent);line(96,y+7,85,y,accent);line(85,y,96,y-7,accent);}
    for(const a of [48,144]){oval(a,173,32,16,dark);oval(a,168,32,16,trim);oval(a,167,30,14,'#244b43');oval(a,167,24,10,'#42675a');oval(a,167,23,9,'#254e45');for(let k=-1;k<=1;k++){box(a+k*8,169,4,5,'#ebdcc0');box(a+k*8+1,170,1,2,'#995c50');}}
    for(let i=0;i<4;i++){const y=200+i*22;box(175,y,16,19,dark);frame(176,y+1,14,14,trim);box(178,y+3,10,7,'#47646b');for(let k=0;k<3;k++)box(179+k*3,y+5,2,3,'#d4bd8a');box(178,y+15,8,2,accent);}
    box(77,297,38,23,dark);frame(79,299,34,19,trim);ptext(x,'EXIT',87,305,'#f3e2bf');
    Atelier.room(c,id);plates.set(id,c);return c;
  }
  function wallURL(id){if(!urls.has(id)){const c=document.createElement('canvas');c.width=192;c.height=76;c.getContext('2d').drawImage(plate(id),0,0);urls.set(id,c.toDataURL());}return urls.get(id);}
  return {plate,wallURL,has:id=>Object.hasOwn(styles,id)};
})();

// Fixed-resolution details for cached landscapes, property walls and the race camera.
function resortBroadleaf(x,X,Y,type,v){
  const colors=type==='blossom'?['#633e52','#ab657f','#d78da2','#efbbc4']:type==='jungle'?['#183f39','#28634e','#46805b','#78a267']:['#28443a','#426346','#65845a','#91a677'];
  rect(x,X+7,Y+9,3,7,'#544435');rect(x,X+7,Y+12,1,3,'#917351');
  const crowns=[[5,7,4],[10,7,4],[7+(v%3),4,4],[4,5,3],[11,5,3]];
  for(const [a,b,r] of crowns)for(let j=-r;j<=r;j++){
    const span=Math.round(Math.sqrt(r*r-j*j));rect(x,X+a-span,Y+b+j,span*2+1,1,colors[j>1?0:j<0?2:1]);
  }
  for(let k=0;k<5;k++){const a=3+(k*3+v)%10,b=3+(v+k*7)%5;rect(x,X+a,Y+b,2,1,colors[3]);}
}
function resortWindow(x){
  for(let y=0;y<48;y++)rect(x,68,32+y,32,1,['#27354e','#45516a','#826f7a','#ac9385','#4c6670','#354e59'][Math.min(5,y/8|0)]);
  for(let i=0;i<32;i++){const h=4+Math.round(3*Math.sin(i*.29));rect(x,68+i,62-h,1,h+1,'#35454d');}
  for(let i=0;i<9;i++)rect(x,69+(i*13)%26,66+(i*7)%11,3,1,'#718789');
  rect(x,83,32,2,48,'#51443f');rect(x,68,53,32,2,'#51443f');
}
// Table-level views of the staff, rail and tools for the current game.
const PIT_SCENES=new Map();
function resortPit(game){
  if(PIT_SCENES.has(game)) return PIT_SCENES.get(game);
  const c=document.createElement('canvas');c.width=192;c.height=34;
  const x=c.getContext('2d'), box=(a,b,w,h,col)=>rect(x,a,b,w,h,col);
  const hall={roulette:'gilt',poker:'midnight',craps:'cellar'}[game];
  if(hall)x.drawImage(Clubrooms.plate(hall),0,0,192,76,0,0,192,32);
  else x.drawImage(Fireside.gallery(),0,26,192,58,0,0,192,31);
  box(0,24,192,10,'#322728');box(0,24,192,2,'#c59d6d');
  for(const [a,who] of [[26,'merchant'],[97,'bartender'],[161,'player']]){
    drawPerson(x,who,'idle0',who==='player'?{c:'#394f61',h:'#695044'}:null,a,29,a>100?-1:1);
  }
  box(0,28,192,6,'#2b4e43');box(0,28,192,1,'#9a774e');
  if(game==='roulette'){
    for(let y=-3;y<=3;y++){const s=Math.round(9*Math.sqrt(1-(y/3)**2));box(62-s,29+y,2*s+1,1,'#98664b');}
    for(let k=0;k<8;k++) box(55+k*2,29+k%2,2,1,k%2?'#a55450':'#343638');
    box(62,25,1,5,'#ebcc8b');
  }else if(game==='craps'){
    for(const a of [72,79]){box(a,28,5,5,'#a34f46');box(a+1,29,1,1,'#ffe1bd');box(a+3,31,1,1,'#ffe1bd');}
    for(let i=0;i<15;i++)box(116+i,30-(i>>2),1,1,'#dcbb83');
  }else{
    for(let i=0;i<3;i++){box(66+i*4,28,3,5,'#efe1bb');box(67+i*4,29,1,1,'#944b4d');}
  }
  for(let i=0;i<5;i++)for(let j=0;j<=i%3;j++)box(126+i*4,30-j*2,3,1,i%2?'#ca9f6e':'#ac6861');
  const html='<img class="resort-pit" alt="" src="'+c.toDataURL()+'">';
  PIT_SCENES.set(game,html);return html;
}

const cabinetArt=new Map();
function resortCabinet(kind){
  if(cabinetArt.has(kind)) return cabinetArt.get(kind);
  const c=document.createElement('canvas');c.width=152;c.height=22;
  const x=c.getContext('2d'),box=(a,b,w,h,col)=>rect(x,a,b,w,h,col);
  const brass='#caa671',shadow='#352d30', blue=kind==='slots'?'#294d43':'#383956';
  box(0,0,152,22,shadow);box(2,2,148,18,blue);
  for(let k=0;k<11;k++){const y=5+Math.floor(k/2);box(8+k*4,y,28-k,1,brass);box(116-k*3,y,28-k,1,brass);}
  for(const a of [3,148])for(const b of [3,17])box(a,b,1,2,'#f1dcb1');
  for(let y=-8;y<=8;y++){const w=8-Math.abs(y);box(76-w,11+y,w*2+1,1,brass);}
  for(let y=-5;y<=5;y++){const w=5-Math.abs(y);box(76-w,11+y,w*2+1,1,blue);}
  box(75,8,2,6,'#f1dcb1');box(73,10,6,2,'#f1dcb1');
  // Split the marquee into a mirrored jackpot skyline and a pinball orbit.
  for(const side of [-1,1])for(let i=0;i<7;i++){
   const a=76+side*(17+i*7);
   if(kind==='slots'){
    const h=4+(i*5)%9;
    box(a-2,19-h,5,h,shadow);box(a-1,19-h,1,h,brass);
    for(let j=2;j<h;j+=3)box(a+1,19-h+j,1,1,'#ffda91');
   }else{
    const b=11+Math.round(Math.cos(i*.7)*5);
    box(a-2,b-2,5,5,shadow);box(a-1,b-1,3,3,'#d69283');box(a-1,b-1,1,1,'#fff4cf');
   }
  }
  cabinetArt.set(kind,c);return c;
}
let slotMarqueeURL;
function resortMarqueeURL(){return slotMarqueeURL||(slotMarqueeURL=resortCabinet('slots').toDataURL());}
