// Two-player co-op operations playtest against an in-memory fake of the crew RPCs (never calls production).
// Usage: python3 -m http.server 8765 & node tools/coop-playtest.cjs [screenshotDir]
// Two-player co-op test against an in-memory fake of supabase/update-29-crew-sessions.sql (no production calls).
const {chromium}=require('playwright');
const F={s:{},m:{},seq:0,players:{tA:{id:'A',name:'Ace'},tB:{id:'B',name:'Bea'}}};
const W={objective:3,escape:3,jam:1,lure:1,bypass:1,reset:1,ping:0,start:0,finish:0,say:0,alarm:0,bust:0,stage:0};
function view(s,me,after){ return {id:s.id,code:s.code,job:s.job,app:s.app,status:s.status,seq:s.seq,host:s.host,me,shared:s.shared,result:s.result,events:s.events.filter(e=>e.seq>(after||0)),
  members:Object.values(F.m[s.id]).map(m=>({id:m.id,name:F.players['t'+m.id].name,role:m.role,slot:m.slot,contrib:m.contrib,live:Date.now()-m.seen<15000}))}; }
const fake={
  fg_crew_create:a=>{ const me=F.players[a.p_token]; if(!me) return {error:'signed_out'}; const id='S'+(++F.seq), s={id,code:'QW'+id.padStart(4,'X').slice(-4).replace(/[^A-Z2-9]/g,'Z'),host:me.id,job:a.p_job,app:a.p_app||'quiet',status:'lobby',seq:0,shared:{},events:[],result:null}; F.s[id]=s; F.m[id]={[me.id]:{id:me.id,role:'inside',slot:{},contrib:0,claimed:false,seen:Date.now()}}; return view(s,me.id,0); },
  fg_crew_join:a=>{ const me=F.players[a.p_token]; if(!me) return {error:'signed_out'}; const s=Object.values(F.s).find(x=>x.code===String(a.p_code).toUpperCase()&&['lobby','live'].includes(x.status)); if(!s) return {error:'no_session'}; const M=F.m[s.id];
    if(M[me.id]){ M[me.id].seen=Date.now(); return view(s,me.id,0); } if(Object.keys(M).length>=4) return {error:'full'}; M[me.id]={id:me.id,role:a.p_role==='inside'&&!Object.values(M).some(m=>m.role==='inside')?'inside':'overwatch',slot:{},contrib:0,claimed:false,seen:Date.now()}; return view(s,me.id,0); },
  fg_crew_sync:a=>{ const me=F.players[a.p_token]; const s=F.s[a.p_id]; if(!me) return {error:'signed_out'}; if(!s||!F.m[s.id][me.id]) return {error:'not_member'}; const M=F.m[s.id], mm=M[me.id]; mm.seen=Date.now(); if(a.p_slot) mm.slot=a.p_slot;
    for(const e of (a.p_events||[]).slice(0,10)){ if(!(e.k in W)) continue; if(['start','finish','stage','alarm','bust'].includes(e.k)&&me.id!==s.host&&mm.role!=='inside') continue; s.seq++; s.events.push({seq:s.seq,k:e.k,by:me.id,at:Date.now(),x:e.x,y:e.y,v:e.v}); mm.contrib+=W[e.k];
      if(e.k==='start'&&s.status==='lobby') s.status='live'; if(e.k==='finish'&&s.status==='live'){ s.status='done'; s.result={ok:!!e.ok,take:e.take||0,stars:e.stars||0}; } }
    s.events=s.events.slice(-80); const ins=Object.values(M).find(m=>m.role==='inside'&&Date.now()-m.seen<20000); s.host=ins?ins.id:s.host; if((me.id===s.host||mm.role==='inside')&&a.p_shared) s.shared=a.p_shared; return view(s,me.id,a.p_after); },
  fg_crew_claim:a=>{ const me=F.players[a.p_token]; const s=F.s[a.p_id]; if(!s||s.status!=='done') return {error:'not_done'}; const mm=F.m[s.id][me.id]; if(mm.claimed) return {error:'already_claimed'}; mm.claimed=true; const all=Object.values(F.m[s.id]), tot=all.reduce((t,m)=>t+m.contrib,0), n=all.length;
    return {share:Math.round((0.5/n+0.5*(tot?mm.contrib/tot:1/n))*1e4)/1e4,contrib:mm.contrib,total:tot,members:n,result:s.result}; },
  fg_crew_leave:a=>({ok:true}) };
(async()=>{ const b=await chromium.launch(); const D=process.argv[2]||'/tmp'; const errs=[]; const out={};
  const database=process.env.CREW_SQL?await require(process.cwd()+'/tools/crew-db.cjs')():null; const server=database?.api||fake; const mk=async tok=>{ const ctx=await b.newContext({viewport:{width:390,height:844}}); await ctx.route('**/rest/v1/**',async route=>{ const u=route.request().url(), fn=(u.match(/rpc\/([a-z_0-9]+)/)||[])[1]; let body={}; try{ body=JSON.parse(route.request().postData()||'{}'); }catch(e){}
      const res=fn&&server[fn]?await server[fn](body):{}; await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)}); });
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(tok+': '+e.message+' '+(e.stack||'').split('\n')[1])); await p.goto('http://localhost:8765/'); await p.waitForTimeout(2000);
    await p.evaluate(tok=>{ PROF.me={token:tok,name:tok==='tA'?'Ace':'Bea'}; S.bank=5e8; const d=gsState().deductions; for(let i=0;i<5;i++) d['openingWin'+i]=true; opsS().unlocked=1; opsS().xp=150; save(); openGrounds(); },tok); await p.waitForTimeout(900); await p.evaluate(()=>{ openingStop(); try{closeModal()}catch(e){} }); return p; };
  const A=await mk('tA'), B=await mk('tB'); const z=ms=>A.waitForTimeout(ms);
  out.create=await A.evaluate(async()=>{ OPS_PLAN={job:'gunroom',app:'quiet',crew:[],kit:[]}; opsBoard(); await new Promise(r=>setTimeout(r,200)); const btn=!!document.querySelector('[data-a=cwCreateGo]'); document.querySelector('[data-a=cwCreateGo]').click(); await new Promise(r=>setTimeout(r,800)); return {btn,code:CW.s&&CW.s.code,role:cwRole()}; });
  out.join=await B.evaluate(async code=>{ phoneOpen('crew'); await new Promise(r=>setTimeout(r,200)); document.querySelector('.cw-code').value=code; document.querySelector('[data-a=cwJoinGo]').click(); await new Promise(r=>setTimeout(r,900)); return {role:cwRole(),console:!!document.querySelector('.cw-ov'),members:CW.s.members.length}; },out.create.code);
  await z(1500);
  out.start=await A.evaluate(async()=>{ const z=ms=>new Promise(r=>setTimeout(r,ms)); phoneOpen('crew'); await z(200); const n=document.querySelectorAll('.rg-card').length; document.querySelector('[data-a=cwStart]').click(); await z(400); const r=OPS.run; GR.me.x=r.start[0]*16+8; GR.me.y=r.start[1]*16+15; await z(700);
    return {cards:n,crewS:!!r.crewS,guards:r.guards.length,take:Math.round(r.take)}; });
  await z(2500);
  await B.screenshot({path:D+'/coop-ow.png'});
  await B.waitForFunction(()=>CW.view?.g?.length&&CW.ui.positions.has('g0'));
  const target=await B.evaluate(()=>{
    const V=CW.view,cv=document.querySelector('.cw-ov canvas'),r=cv.getBoundingClientRect();
    const unit=Math.min(cv.clientWidth/192,cv.clientHeight/200);
    const choices=V.g.map((g,i)=>{
      const {x,y}=CW.ui.positions.get('g'+i);
      return {x:x-(V.D[0]*16+8),y:y-6-(V.D[1]*16+40),i};
    });
    const hit=choices.find(g=>Math.abs(g.x)<92&&Math.abs(g.y)<96);
    if(!hit)throw Error('No visible actor');
    const x=r.left+r.width/2+hit.x*unit,y=r.top+r.height/2+hit.y*unit;
    const cover=document.elementFromPoint(x,y);
    if(cover!==cv)throw Error('Feed blocked by '+cover?.className);
    return {x,y,touch:navigator.maxTouchPoints>0};
  });
  const input=target.touch?B.touchscreen:B.mouse;
  if(target.touch)await input.tap(target.x,target.y);else await input.click(target.x,target.y);
  out.jam=await B.evaluate(()=>({sel:CW.sel,status:document.querySelector('.cw-st').textContent}));
  if(out.jam.sel<0)throw Error('Visible actor could not be selected');
  await B.locator('[data-cw=jam]')[target.touch?'tap':'click']();
  await z(2200); out.jamApplied=await A.evaluate(()=>OPS.run.guards.some(g=>g.jam>0));
  out.lock=await A.evaluate(async()=>{ const r=OPS.run; r.guards.forEach(g=>g.stun=999); GR.me.x=r.obj[0]*16+8; GR.me.y=r.obj[1]*16+15; await new Promise(z=>setTimeout(z,300)); opsDialOpen(r); return {dialBlocked:!r.dial,lock:r.powerLock}; });
  await B.evaluate(()=>document.querySelector('[data-cw=bypass]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await z(5500);
  out.unlocked=await A.evaluate(async()=>{ const r=OPS.run; const lock=r.powerLock, by=r.bypass; opsDialOpen(r); const zone=r.dial&&r.dial.zone; while(r.dial){ r.dial.ang=r.dial.targets[r.dial.i]; opsDialTap(r); await new Promise(z=>setTimeout(z,60)); } return {lock,bypassSeen:by,zone,phase:r.phase}; });
  await B.evaluate(()=>document.querySelector('.cw-ov').dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
  out.drop=await A.evaluate(()=>{ const r=OPS.run, fake={members:[{role:'inside',live:true},{role:'overwatch',live:false,slot:{}}]}; const before=r.npcOver; cwInsideWatch(r,fake); const after=r.npcOver; r.npcOver=false; return {before:!!before,after}; });
  const bankA0=await A.evaluate(()=>S.bank), bankB0=await B.evaluate(()=>S.bank);
  await A.evaluate(async()=>{ const r=OPS.run; GR.me.x=r.exit[0]*16+8; GR.me.y=r.exit[1]*16+15; }); await z(4500);
  out.after=await A.evaluate(b0=>({gain:S.bank-b0,modal:document.querySelector('#fgModal')?.textContent.slice(0,140),crew:!!CW.s}),bankA0);
  out.afterB=await B.evaluate(b0=>({gain:S.bank-b0,modal:document.querySelector('#fgModal')?.textContent.slice(0,140)}),bankB0);
  out.server=database?await database.check():Object.values(F.m).map(M=>Object.values(M).map(m=>m.id+':'+m.role+':'+m.contrib+':'+m.claimed));
  console.log(JSON.stringify({out,errs:[...new Set(errs)]},null,1)); await b.close(); })();
