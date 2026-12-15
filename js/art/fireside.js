// Original Fireside Club scenery. Coordinates are native canvas pixels.
const Fireside = (() => {
  const cache = new Map();
  const gold = '#c69b61', light = '#f4d499', ink = '#211d26', pine = '#20463e';
  function paint(key, width, height, draw) {
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const x = c.getContext('2d'), random = prng(4811);
    const box = (a,b,w,h,color) => { x.fillStyle=color; x.fillRect(a,b,w,h); };
    const line = (a,b,c,d,color) => {
      const n=Math.max(Math.abs(c-a),Math.abs(d-b),1);
      for(let i=0;i<=n;i++) box(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),1,1,color);
    };
    const diamond=(a,b,r,color)=>{ for(let i=-r;i<=r;i++) box(a-r+Math.abs(i),b+i,2*(r-Math.abs(i))+1,1,color); };
    const frame=(a,b,w,h,color)=>{ box(a,b,w,1,color);box(a,b+h-1,w,1,color);box(a,b,1,h,color);box(a+w-1,b,1,h,color); };
    const pot=(a,b)=>{
      box(a-4,b-5,8,5,'#975d42');box(a-5,b-6,10,2,gold);
      for(let i=0;i<38;i++){const dx=Math.floor(random()*15)-7,dy=Math.floor(random()*9);line(a,b-7,a+dx,b-8-dy,['#16382e','#315942','#59805a'][i%3]);}
    };
    draw({x,box,line,diamond,frame,pot,random}); if(key==='room') Atelier.room(c,key); cache.set(key,c); return c;
  }
  function gallery(){return paint('gallery',192,120,({box,line,frame,diamond,random})=>{
    box(0,0,192,120,'#503128');
    for(let y=0;y<120;y+=8) for(let a=0;a<192;a+=8) diamond(a+(y%16?4:0),y,2,'#604035');
    for(const a of [5,63,120,181]){
      box(a,0,6,112,'#352326');box(a+1,0,1,112,'#946842');box(a+4,0,1,112,'#714736');
    }
    // Triptych of the lake, behind individual brass mullions and gathered curtains.
    for(const a of [14,72,130]){
      box(a-2,12,48,65,ink);frame(a-1,11,46,64,gold);
      for(let i=0;i<54;i++) box(a,16+i,44,1,['#23354b','#36475b','#566775','#9b8983','#c0a387','#617a82'][Math.min(5,Math.floor(i/7))]);
      for(let k=0;k<44;k++){const peak=Math.round(7*Math.sin((a+k)*.12)+3*Math.sin((a+k)*.41));box(a+k,43+peak,1,16-peak,'#40525d');}
      for(let k=0;k<9;k++){const cx=a+k*5,h=4+Math.floor(random()*12);for(let j=0;j<h;j++)box(cx-Math.min(2,j>>2),58-h+j,1+2*Math.min(2,j>>2),1,'#233e42');}
      for(let j=0;j<22;j++)box(a+Math.floor(random()*39),60+Math.floor(random()*9),2+Math.floor(random()*3),1,'#9ba69f');
      for(const k of [14,29])box(a+k,14,2,57,'#473731');box(a,35,44,2,'#473731');
      for(let y=0;y<55;y++){const w=Math.round(2+7*Math.abs(Math.cos(y/31)));box(a,15+y,w,1,'#722f3b');box(a+w-2,15+y,1,1,'#b66c5c');}
      box(a-3,72,50,3,'#a47750');
    }
    for(const y of [3,7,82,86,113])box(0,y,192,2,y===7?gold:'#392727');
    for(let a=2;a<192;a+=19){frame(a,90,16,19,'#795342');frame(a+2,92,12,15,'#422d2b');}
  });}
  function room(){return paint('room',192,320,({x,box,line,frame,diamond,pot,random})=>{
    x.drawImage(gallery(),0,0);
    for(let y=117;y<320;y+=4) for(let a=-12;a<192;a+=12){
      const dx=a+(y%8?6:0);box(dx,y,12,4,['#76513d','#80583f','#694735','#855d44'][Math.floor(random()*4)]);box(dx+2,y+1,7,1,'#91684a');
    }
    const rug=(a,b,w,h)=>{box(a,b,w,h,'#672f38');frame(a+1,b+1,w-2,h-2,gold);frame(a+4,b+4,w-8,h-8,'#b27b57');
      for(let y=b+10;y<b+h-7;y+=9)for(let i=a+9;i<a+w-6;i+=9)diamond(i,y,1,'#82464a');};
    rug(8,135,176,72);rug(76,207,40,112);
    for(let y=219;y<302;y+=20){diamond(96,y,6,'#a36b50');diamond(96,y,4,'#673039');diamond(96,y,1,gold);}
    // Tiled hearth with copper hood, stone voussoirs and stacked split logs.
    box(14,75,54,37,'#342a2c');for(let y=76;y<110;y+=5)for(let a=14;a<65;a+=8)box(a+(y%2?0:2),y,6,4,'#725c52');
    box(24,82,33,26,ink);box(11,73,60,4,gold);box(10,111,62,5,'#95775c');
    for(let i=0;i<9;i++)line(28+i*3,105,31+i*2,101,'#ac653d');
    box(109,77,77,28,'#3c2929');for(let a=113;a<183;a+=14)frame(a,82,11,17,'#956944');
    box(107,74,81,5,'#b48a62');box(107,73,81,1,light);box(110,104,75,2,gold);
    for(let i=0;i<10;i++){const a=113+i*7,h=4+(i*7%8);box(a,72-h,4,h,['#446756','#b27d47','#77434a'][i%3]);box(a+1,69-h,2,4,gold);box(a,68,4,2,'#dbc59b');}
    for(const a of [48,144]){
      const oval=(w,h,y,col)=>{for(let k=-h;k<=h;k++){const span=Math.round(w*Math.sqrt(1-(k/h)**2));box(a-span,y+k,2*span+1,1,col);}};
      oval(31,16,172,'#47332e');oval(31,16,168,'#593b31');oval(30,15,167,gold);oval(29,14,167,pine);oval(24,10,167,'#386252');oval(23,9,167,pine);
      for(let k=-1;k<=1;k++){box(a+k*9-2,170,4,5,'#ead8b6');box(a+k*9-1,171,1,2,'#924746');}
      box(a-6,154,12,3,ink);for(let k=0;k<5;k++)box(a-5+k*2,154,1,2,k%2?gold:'#bc6860');
    }
    for(const a of [9,183]){pot(a,128);pot(a,279);}
    box(77,300,38,20,ink);frame(79,302,34,16,gold);ptext(x,'EXIT',87,307,light);
  });}
  function exterior(){return paint('front',112,80,({x,box,line,frame,pot,random})=>{
    box(2,30,108,48,'#856b54');
    for(let y=32;y<78;y+=4)for(let a=2;a<104;a+=9)box(a+(y%8?3:0),y,7,3,['#967f63','#a58a6c','#836d59'][Math.floor(random()*3)]);
    for(let y=0;y<29;y++){const inset=15-Math.floor(y/2);box(inset,5+y,112-inset*2,1,['#214443','#315652','#3b6058','#294947'][y%4]);
      for(let a=inset+3+(y%8);a<109-inset;a+=9)box(a,5+y,1,1,'#517264');}
    box(0,34,112,3,'#4d3a32');box(0,34,112,1,gold);
    for(const a of [11,29,71,89]){box(a-1,44,13,19,ink);box(a,45,11,16,'#f0c784');box(a,46,2,14,'#b28260');box(a+5,45,1,16,'#635044');box(a,51,11,1,'#635044');box(a-2,63,15,2,'#cbb593');}
    for(const a of [22,83]){box(a-5,17,11,11,'#caaf85');box(a-3,18,7,8,'#e3ae69');box(a,18,1,8,ink);for(let j=0;j<7;j++)box(a-j,10+j,j*2+1,1,'#364b4b');}
    box(44,46,24,32,'#4f3732');frame(46,48,20,29,gold);box(55,49,2,28,ink);box(49,50,4,13,'#c89662');box(59,50,4,13,'#c89662');
    for(let j=0;j<13;j++)box(56-j*2,25+j,j*4+1,1,j%3?'#37554e':'#48685b');
    box(30,38,52,8,'#362b2a');frame(30,38,52,9,gold);ptext(x,'LODGE',46,40,light);
    for(const a of [34,75]){box(a,46,3,29,'#beaa8b');box(a+2,47,2,28,'#806e59');}
    for(const a of [6,25,86,105])pot(a,78);
    for(let j=0;j<3;j++)box(40-j*2,75+j*2,32+j*4,2,j%2?'#9d8c73':'#bcaa8d');
  });}
  function flame(x,t){for(let k=0;k<6;k++){const h=3+Math.round(3*(1+Math.sin(t*5+k*2)));rect(x,29+k*4,104-h,3,h,'#d77e42');rect(x,30+k*4,105-h/2,1,h/2,light);}}
  // Entrance court overlays only the existing grass and path tiles near the lodge.
  function court(x,a,b,t,v,edges,fringe){
    if(t===T_.PATH||t===T_.DOOR){
      rect(x,a,b,16,16,'#7f796a');
      for(let row=0;row<4;row++) for(let col=-1;col<3;col++){
        const left=col*8+(row%2)*4, start=Math.max(left,0), end=Math.min(left+7,16);
        if(end<=start) continue;
        rect(x,a+start,b+row*4,end-start,3,['#b2a68c','#a69980','#b7ac93'][(v+row+col+3)%3]);
        rect(x,a+start,b+row*4,end-start,1,'#c5baa0');
      }
      return;
    }
    if(t!==T_.G && t!==T_.FLOWER) return;
    const tint=['#527250','#567750','#597d53','#547550'];
    x.save();
    x.globalAlpha=fringe===0?.24:fringe===1?.58:.85;
    rect(x,a,b,16,16,tint[v%4]);
    x.restore();
    for(let k=0;k<5;k++){
      const dx=(v*7+k*11)%14+1,dy=(v*3+k*7)%13+2;
      rect(x,a+dx,b+dy,2,1,'#486b49');rect(x,a+dx+1,b+dy-1,1,1,'#759364');
      if(t===T_.FLOWER && k%2===0)rect(x,a+dx,b+dy-2,2,1,k===0?'#dfbb95':'#d69791');
    }
    for(let i=0;i<4;i++) if(edges[i]===T_.PATH)
      rect(x,a+(i===1?15:0),b+(i===2?15:0),i%2?1:16,i%2?16:1,'#9a9479');
  }
  return {gallery,room,exterior,flame,court};
})();

let firesideWallURL;
function firesideGalleryURL(){ return firesideWallURL || (firesideWallURL=Fireside.gallery().toDataURL()); }
