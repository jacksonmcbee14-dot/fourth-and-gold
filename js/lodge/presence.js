// Opt-in, nearby player presence. No gameplay, inventory or economy writes.
const RP={peers:new Map(),lastToken:null,busy:false,generation:0,at:0};
async function presenceTick(){
  const token=PROF.me&&PROF.me.token, live=!!(token&&S.resortOnline&&GR.open&&!GR.paused&&!document.hidden&&GR.me);
  if(!live){RP.peers.clear();RP.generation++;if(RP.lastToken&&RP.lastToken===token){RP.lastToken=null;try{await rpc('fg_presence_tick',{p_token:token,p_x:0,p_y:0,p_join:false});}catch(e){}}else RP.lastToken=null;return;}
  if(RP.busy)return;
  const gen=RP.generation, [x,y]=wdMeT();RP.busy=true;
  try{const r=await rpc('fg_presence_tick',{p_token:token,p_x:x,p_y:y,p_join:true});
    if(gen!==RP.generation||!S.resortOnline||!GR.open||GR.paused||!PROF.me||PROF.me.token!==token)return;
    if(!Array.isArray(r?.peers))return;
    RP.lastToken=token;RP.at=performance.now();const ids=new Set();
    for(const p of r.peers){if(!p||typeof p.id!=='string'||!Number.isInteger(p.x)||!Number.isInteger(p.y)||!wdPass(p.x,p.y))continue;
      ids.add(p.id);const tx=p.x*16+8,ty=p.y*16+15,old=RP.peers.get(p.id);if(old){old.tx=tx;old.ty=ty;old.name=String(p.name).slice(0,20);}else RP.peers.set(p.id,{x:tx,y:ty,tx,ty,name:String(p.name).slice(0,20),face:1});
    }
    for(const id of RP.peers.keys())if(!ids.has(id))RP.peers.delete(id);
  }catch(e){if(performance.now()-RP.at>18000)RP.peers.clear();}finally{RP.busy=false;}
}
function presenceDraw(ctx,t,dt,cx,cy,VW,VH){
  if(!S.resortOnline||performance.now()-RP.at>18000)return;
  for(const p of RP.peers.values()){const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),step=Math.min(d,72*dt);
    if(d>0){p.x+=dx/d*step;p.y+=dy/d*step;if(Math.abs(dx)>.1)p.face=dx<0?-1:1;}
    const x=Math.round(p.x-cx),y=Math.round(p.y-cy);if(x<-20||x>VW+20||y<0||y>VH+20)continue;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-5,y-1,10,2);
    drawPerson(ctx,'player',d>1?'walk'+(Math.floor(t*8)%4):'idle0',{c:'#416fa7',C:'#234672'},x,y,p.face);
    const name=p.name.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,14)||'PLAYER', w=ptextW(name);
    ctx.fillStyle='rgba(9,17,25,.8)';ctx.fillRect(x-w/2-2,y-PERSON_H-9,w+4,7);ptext(ctx,name,x-w/2,y-PERSON_H-8,'#f5d88c');
  }
}
setInterval(presenceTick,4000);
document.addEventListener('visibilitychange',presenceTick);
