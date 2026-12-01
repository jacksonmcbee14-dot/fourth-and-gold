// The Gilded Secret — versioned, optional investigation. No economy, inventory or wager mutations.
// Only released chapter material is included; the unreleased canon remains private.
const GS_VERSION=2;
const GS_CONTENT={
 invitation:{chapter:1,type:'Document',title:'The Black Envelope',place:'Your room',text:'There are two currencies at Fourth & Gold. Money and information. You have been collecting the wrong one.\n\nFind the fourth king.\n\nTell no one.'},
 chip:{chapter:1,type:'Artifact',title:'Black Chip · IV',place:'The Golden Arcade',text:'A black enamel chip lies inside the antique cabinet’s service ledge. Its gold Roman numeral IV is deliberately inlaid. The edge reads: E.B. · 1974. No denomination. No exchange value.'},
 dealer:{chapter:2,type:'Witness',title:'Miriam Vale’s account',place:'The Fireside Club',text:'“I was a junior dealer in 1984. Four seats were reserved, and no house chips were allowed. I remember Mr. Blackwood’s black chip. Sterling told us it meant the fourth founder. On the morning of the eighteenth, the fourth seat was gone from the register.”'},
 roulette:{chapter:2,type:'Document',title:'Closed-table ledger',place:'The Grand Salon',text:'The wheel’s ordinary results have been crossed out. Three entries remain: 17 / 10 / 84. Beside them, a pencil note: “Not results. Day, month, year. The service lock remembers the night.”'},
 poker:{chapter:2,type:'Witness',title:'The private society',place:'The Library Lounge',text:'“The room belonged to a club of four,” says archivist Felix Ward. “The portrait captions were replaced. The house records say three founders attended that evening, but this invitation lists four. Someone is lying.” Invitation: 17 October 1984. Four signatures; the final one has been cut away.'},
 dice:{chapter:2,type:'Artifact',title:'Antique die rubbing',place:'The Hazard Room',text:'A retired display die carries a tiny IV beneath a gilded corner. An accompanying catalogue card identifies it as part of a commemorative founder set. The mark is identical to the black chip, but the die was never part of ordinary play.'},
 pinball:{chapter:2,type:'Document',title:'Maintenance correspondence',place:'The Neon Arcade',text:'A folded service slip: “Replace the cabinet glass; retain the original compartment. The lock uses the date in the wheel-room ledger. Send the grounds plan to the original clubhouse, not the main office.” Signed E.B.'},
 archive:{chapter:2,type:'Record',title:'The missing portrait',place:'The Grand Trophy Hall',text:'In the 1984 archive, Elias Blackwood’s portrait is absent. His familiar initials appear again in a 1985 guest ledger under “E. Birch.” The archivist has marked this as a transcription error. It is not proof of identity.'},
 compartment:{chapter:2,type:'Document',title:'Sealed grounds plan',place:'The Neon Arcade',text:'The compartment contains a torn original plan. A note reads: “The back nine was drawn as a map. Ask the retired groundskeeper at the original links. Look for the brass survey plate beside the course entrance.”'},
 scorecard:{chapter:3,type:'Document',title:'Blackwood’s final scorecard',place:'Original Links',text:'Retired groundskeeper Jonas Reed hands you a brittle card. The last two entries read NORTH 2 and EAST 4. “His numbers weren’t scores. He said start at the old brass survey plate; count paving stones, not yards.”'},
 survey:{chapter:3,type:'Artifact',title:'Brass survey plate',place:'Original Links',text:'The plaque is engraved with a north arrow and a grid. From the survey plate, four columns east and two rows north are marked with a tiny cottage symbol. The stone’s date is 1974.'},
 stablephoto:{chapter:5,type:'Photograph',title:'The missing champion',place:'The Stables',text:'Trainer Ada Mercer produces a weathered photograph. Blackwood’s horse, Night Ledger, stands outside Stall IV. “He vanished the same night as his owner. I was told to destroy the photograph. I kept it.”'},
 raceledger:{chapter:5,type:'Document',title:'A racing account',place:'Original racing track',text:'An archive clerk, Julian Rowe, shows a signed construction invoice beside an old race ledger. Entries concerning Night Ledger recur under the same project reference: IV / foundation works. The dates match neither the racing schedule nor the published building records.'},
 cottage:{chapter:4,type:'Place',title:'The caretaker’s cottage',place:'The Grounds',text:'The caretaker’s cottage has been unused for years. Its key was tucked beneath the survey plaque. A letter on the desk warns: “Keep your evidence somewhere safe. The resort has eyes.”'}
};
const GS_VENUES={slots:{id:'chip',label:'Inspect antique cabinet',pos:[24,45],person:'Mabel Shaw',look:{h:'#5b3023',s:'#e7b88d',c:'#762e37',C:'#3c1821'}},blackjack:{id:'dealer',label:'Speak with Miriam',pos:[65,55],person:'Miriam Vale',look:{h:'#d1d1c8',s:'#d4a77a',c:'#244e42',C:'#122a24'}},roulette:{id:'roulette',label:'Inspect retired ledger',pos:[72,54],person:'Edwin March',look:{h:'#5a4633',s:'#c99976',c:'#3b5673',C:'#243145'}},poker:{id:'poker',label:'Speak with Felix',pos:[24,50],person:'Felix Ward',look:{h:'#292523',s:'#a97857',c:'#783d35',C:'#43231d'}},craps:{id:'dice',label:'Inspect founder display',pos:[36,45],person:'Nora Finch',look:{h:'#a97038',s:'#e3bb92',c:'#73502a',C:'#3e2d1c'}},pinball:{id:'pinball',label:'Inspect maintenance panel',pos:[76,45],person:'Theo Bell',look:{h:'#283044',s:'#d6a37d',c:'#364b91',C:'#1d2751'}},ranks:{id:'archive',label:'Inspect old portrait frame',pos:[50,35],person:'Celia Hart',look:{h:'#934538',s:'#e2aa8f',c:'#635276',C:'#372c44'}}};
const GS_REQUIRED=['chip','dealer','roulette','poker','dice','pinball','archive'];
const GS_UI={pending:null,tab:'leads',selected:[],roomButtons:null,safe:null,sceneKey:'',theory:''};
function gsState(){
  if(!S.story||typeof S.story!=='object'||Array.isArray(S.story))S.story={v:GS_VERSION,evidence:{},trust:{},pins:[],deductions:{},theory:'',started:false};
  const q=S.story;if(!q.evidence||typeof q.evidence!=='object')q.evidence={};if(!q.trust||typeof q.trust!=='object')q.trust={};if(!q.deductions||typeof q.deductions!=='object')q.deductions={};if(!Array.isArray(q.pins))q.pins=[];if(typeof q.theory!=='string')q.theory='';if(!q.safehouse||typeof q.safehouse!=='object')q.safehouse={};q.v=GS_VERSION;q.started=!!q.evidence.invitation;if(!['plain','seal','archive'].includes(q.journalStyle))q.journalStyle='plain';return q;
}
const gsHas=id=>!!(gsState().evidence[id]);
const gsStarted=()=>!!gsState().started;
const gsCasinoReady=()=>GS_REQUIRED.every(gsHas);
const gsGroundReady=()=>gsHas('compartment');
const gsCottageReady=()=>gsHas('scorecard')&&gsHas('survey')&&!!gsState().deductions.coordinates;
function gsCanCollect(id){if(id==='invitation')return true;if(!gsStarted())return false;if(id==='chip')return true;if(GS_REQUIRED.includes(id))return gsHas('chip');if(id==='compartment')return gsCasinoReady()&&!!gsState().deductions.founder;if(id==='scorecard'||id==='survey')return gsGroundReady();if(id==='cottage')return gsCottageReady();if(id==='raceledger'||id==='stablephoto')return gsHas('cottage');return false;}
function gsCollect(id){
  const q=gsState();if(!GS_CONTENT[id]||q.evidence[id]||!gsCanCollect(id))return false;
  q.evidence[id]=Date.now();if(id==='invitation')q.started=true;
  const v=Object.values(GS_VENUES).find(x=>x.id===id);if(v)q.trust[v.person]=Math.max(q.trust[v.person]||0,1);
  save();return true;
}
function gsLead(){
  if(!gsStarted())return 'An unopened letter may have been left in your room.';
  if(!gsHas('chip'))return 'Find the fourth king. Examine the original slot cabinet in the Golden Arcade.';
  if(!gsCasinoReady())return 'Investigate the old displays and people in each casino room, including the Trophy Hall. You need not place a bet.';
  if(!gsState().deductions.founder)return 'Compare the black chip with the witness account and establish what IV means.';
  if(!gsHas('compartment'))return 'The roulette ledger and maintenance slip point to a compartment in the Neon Arcade.';
  if(!gsHas('scorecard')||!gsHas('survey'))return 'Walk to the original golf clubhouse in the Grounds. The groundskeeper and brass survey plate are nearby.';
  if(!gsState().deductions.coordinates)return 'Read the final scorecard alongside the survey plate. Reconstruct the direction and distance.';
  if(!gsHas('cottage'))return 'Look near the original links for the caretaker’s cottage.';
  if(!gsHas('stablephoto')||!gsHas('raceledger'))return 'The caretaker’s records mention an old racehorse. Visit the Stables and the original racing track; inspect the records outside both buildings.';
  return 'The racing records connect the missing horse to underground construction. Review the evidence at your headquarters. Further chapters are not released yet.';
}
function gsPortrait(v){if(!v||typeof personSprite!=='function')return '';try{const c=personSprite('player','idle0',v.look);return '<img class="gs-portrait" src="'+c.toDataURL()+'" alt="">';}catch(e){return '';}}
function gsEvidenceHTML(id){const C=GS_CONTENT[id];if(!C)return '';return '<article class="gs-document"><div class="gs-document-meta">'+esc(C.type)+' · '+esc(C.place)+'</div><h3>'+esc(C.title)+'</h3><p>'+esc(C.text).replace(/\n/g,'<br>')+'</p></article>';}
function gsInspect(id){
  if(!GS_CONTENT[id]||(!gsHas(id)&&!gsCanCollect(id)))return;
  if(id==='invitation'&&!gsHas(id)&&typeof fieldBrief==='function'){fieldBrief();return;}
  if(id==='chip'&&!gsStarted())return;const v=Object.values(GS_VENUES).find(z=>z.id===id),known=gsHas(id);
  GS_UI.pending=known?null:id;
  modal('<div class="gs-kicker">THE GILDED SECRET · CHAPTER '+GS_CONTENT[id].chapter+'</div>'+
    (v?'<div class="gs-person">'+gsPortrait(v)+'<div><strong>'+esc(v.person)+'</strong><small>'+esc(GS_CONTENT[id].place)+'</small></div></div>':'')+(v&&Number(S.prestige||0)>0?'<p class="muted">Your reputation precedes you. But these records speak for themselves.</p>':'')+gsEvidenceHTML(id)+
    '<div class="gs-actions">'+(known?'<button class="btn wide" data-a="gsJournal">Open Blackwood Files</button>':'<button class="btn gold wide" data-a="gsFile" data-id="'+id+'">'+(id==='invitation'?'Keep the letter':'File evidence')+'</button>')+'<button class="btn ghost wide" data-a="closeModal">Leave</button></div>','gs-modal');
}
function gsJournal(){
 const q=gsState(), ids=Object.keys(GS_CONTENT).filter(gsHas),tab=GS_UI.tab;
 const nav=[['leads','Leads'],['evidence','Evidence'],['deductions','Deductions'],['theory','Notes'],['hq','HQ']];
 let body='';
 if(tab==='leads')body='<section class="gs-lead"><small>CURRENT LEAD</small><p>'+esc(gsLead())+'</p></section><div class="gs-chapter-list">'+[[1,'The Invitation'],[2,'The House Always Wins'],[3,'The Back Nine'],[4,'The Safe House'],[5,'The Black Horse']].map(([n,title])=>'<div><b>Chapter '+n+'</b><span>'+esc(title)+'</span><small>'+Object.keys(GS_CONTENT).filter(k=>GS_CONTENT[k].chapter===n&&gsHas(k)).length+' found</small></div>').join('')+'</div>';
 else if(tab==='evidence')body=ids.length?'<div class="gs-evidence-list">'+ids.slice().sort((a,b)=>Number(q.pins.includes(b))-Number(q.pins.includes(a))).map(id=>'<button class="gs-evidence-card '+(q.pins.includes(id)?'pinned':'')+'" data-a="gsRead" data-id="'+id+'"><span>'+esc(GS_CONTENT[id].type)+'</span><b>'+(q.pins.includes(id)?'◆ ':'')+esc(GS_CONTENT[id].title)+'</b><small>'+esc(GS_CONTENT[id].place)+'</small></button>').join('')+'</div>':'<p class="muted">No evidence discovered.</p>';
 else if(tab==='deductions'){
   if(gsCasinoReady()&&!q.deductions.founder)body+='<div class="gs-panel"><h3>What does IV signify?</h3><p>Select two pieces of evidence that support your conclusion.</p>'+[1,2].map(n=>'<label>Evidence '+n+'<select id="gsEv'+n+'"><option value="">Choose evidence</option>'+ids.map(id=>'<option value="'+id+'">'+esc(GS_CONTENT[id].title)+'</option>').join('')+'</select></label>').join('')+'<label>Conclusion<select id="gsClaim"><option value="">Choose conclusion</option><option value="rank">A casino rank</option><option value="founder">The fourth founder</option><option value="money">A cash denomination</option></select></label><button class="btn gold wide" data-a="gsDeduce">Compare evidence</button></div>';
   if(q.deductions.founder)body+='<div class="gs-panel"><b>✓ IV identifies a founder, not a wager.</b><p>The chip and witness account establish the link.</p></div>';
   if(gsHas('scorecard')&&gsHas('survey')&&!q.deductions.coordinates)body+='<div class="gs-panel"><h3>Survey reconstruction</h3><p>From the brass plate, what distances did Blackwood record?</p><label>East <input id="gsEast" inputmode="numeric" maxlength="2"></label><label>North <input id="gsNorth" inputmode="numeric" maxlength="2"></label><button class="btn gold wide" data-a="gsCoordinate">Check coordinates</button></div>';
   if(q.deductions.coordinates)body+='<div class="gs-panel"><b>✓ Coordinates reconstructed</b><p>Four stones east, two north: a cottage.</p></div>';
   if(!body)body='<p class="muted">Find more evidence to unlock deductions.</p>';
 }else if(tab==='hq')body=gsHQHTML();else body='<div class="gs-panel"><h3>Private theory</h3><p>What do you think happened? Only your save contains these notes.</p><textarea id="gsTheory" maxlength="2000" rows="6">'+esc(q.theory)+'</textarea><button class="btn gold wide" data-a="gsNotes">Save theory</button></div>';
 if(tab==='leads'&&typeof openingCard==='function')body=openingCard();
 if(tab==='evidence'&&typeof fieldCard==='function')body+='<details><summary>Legacy field assignments</summary>'+fieldCard()+'</details>';
 modal('<div class="gs-kicker">PRIVATE INVESTIGATION'+(gsHas('compartment')?' · ARCHIVE INVESTIGATOR':'')+'</div><div class="gs-journal-title">'+(q.journalStyle==='seal'&&gsHas('invitation')?'◆ ':q.journalStyle==='archive'&&gsHas('stablephoto')&&gsHas('raceledger')?'✦ ':'')+'The Blackwood Files</div><div class="gs-nav">'+nav.map(([k,n])=>'<button data-a="gsTab" data-v="'+k+'" class="'+(k===tab?'on':'')+'">'+n+'</button>').join('')+'</div><div class="gs-scroll">'+body+'</div>','gs-modal');
}
function gsRead(id){if(!gsHas(id))return;modal('<div class="gs-kicker">FILED EVIDENCE</div>'+gsEvidenceHTML(id)+'<div class="gs-actions"><button class="btn wide" data-a="gsPin" data-id="'+id+'">'+(gsState().pins.includes(id)?'Unpin evidence':'Pin evidence')+'</button><button class="btn wide" data-a="gsJournal">Back to files</button></div>','gs-modal');}
function gsLock(){if(!gsCasinoReady()||!gsState().deductions.founder||gsHas('compartment'))return;modal('<div class="gs-kicker">NEON ARCADE · SERVICE COMPARTMENT</div><div class="gs-lock-art"><span>IV</span><i>◈</i></div><h3>Six-digit maintenance lock</h3><p>The wheel-room ledger and service slip explain the order. Enter the date, without spaces.</p><input id="gsCode" class="input" inputmode="numeric" maxlength="6" aria-label="Six digit code"><button class="btn gold wide" data-a="gsUnlock">Try lock</button><button class="btn ghost wide" data-a="gsJournal">Review files</button>','gs-modal');}
Object.assign(ACT,{
 gsInvitation:()=>gsInspect('invitation'),gsJournal:()=>gsStarted()?gsJournal():gsInspect('invitation'),gsTab:b=>{GS_UI.tab=b.dataset.v;gsJournal();},gsRead:b=>gsRead(b.dataset.id),gsPin:b=>{const id=b.dataset.id,q=gsState();if(!gsHas(id))return;q.pins=q.pins.includes(id)?q.pins.filter(x=>x!==id):q.pins.concat(id);save();gsRead(id);},gsNotes:()=>{gsState().theory=(document.getElementById('gsTheory')?.value||'').slice(0,2000);save();toast('Theory saved','gold');gsJournal();},
 gsFile:b=>{const id=b.dataset.id;if(GS_UI.pending!==id)return;GS_UI.pending=null;if(!gsCollect(id))return;closeModal();toast('Evidence filed · '+GS_CONTENT[id].title,'gold');if(id==='invitation'){const b=document.querySelector?.('.gs-letter-hit');if(b){b.setAttribute('aria-label','Blackwood Files');b.title='Blackwood Files';}gsJournal();}gsSyncCasino();},
 gsInspect:b=>{const id=b.dataset.id,v=GS_VENUES[S.ctab];if(S.mode!=='casino'||!gsStarted())return;if(id==='compartment'&&S.ctab==='pinball'){gsLock();return;}if(v&&v.id===id&&(id==='chip'||gsHas('chip')))gsInspect(id);},
 gsDeduce:()=>{if(!gsCasinoReady())return;const pair=new Set([document.getElementById('gsEv1')?.value,document.getElementById('gsEv2')?.value]),claim=document.getElementById('gsClaim')?.value;if(pair.has('chip')&&pair.has('dealer')&&claim==='founder'){gsState().deductions.founder=true;save();toast('Deduction confirmed','gold');gsJournal();}else toast('The selected evidence does not support that conclusion.','loss');},
 gsUnlock:()=>{if(!gsCasinoReady()||!gsState().deductions.founder)return;const v=(document.getElementById('gsCode')?.value||'').trim();const digits=GS_CONTENT.roulette.text.match(/(\d{2}) \/ (\d{2}) \/ (\d{2})/);if(!digits||v!==digits.slice(1).join('')){toast('The lock remains closed. Check the ledger.','loss');return;}gsInspect('compartment');},
 gsCoordinate:()=>{if(!gsHas('scorecard')||!gsHas('survey'))return;const east=Number(document.getElementById('gsEast')?.value),north=Number(document.getElementById('gsNorth')?.value);if(east===4&&north===2){gsState().deductions.coordinates=true;save();toast('Survey reconstructed','gold');gsJournal();}else toast('Compare the two records again.','loss');}
});
function storyRoomDraw(ctx,t,editing){if(editing)return;const hq=gsState().safehouse;if(hq.echoLamp){rect(ctx,85,88,8,8,'#735332');rect(ctx,87,81,4,7,Math.sin(t*2)>0?'#9ffada':'#5fa69e');rect(ctx,86,80,6,2,'#cfad71');}if(hq.desk){rect(ctx,43,84,16,12,'#523824');rect(ctx,44,85,14,9,'#dec69a');rect(ctx,46,87,10,1,'#775337');rect(ctx,46,90,8,1,'#775337');}if(hq.cabinet){rect(ctx,62,84,14,12,'#59402a');rect(ctx,64,86,10,7,'#231c17');rect(ctx,67,88,4,4,'#c8a451');}if(gsState().deductions.openingWin4){rect(ctx,84,87,15,7,'#625441');rect(ctx,86,86,11,5,'#e3c68a');rect(ctx,93,89,3,2,'#a34e40');}const known=gsStarted();rect(ctx,10,92,27,4,LP.wal5);rect(ctx,15,84,17,10,known?'#5a3825':'#141720');rect(ctx,15,84,17,1,'#c9a35c');rect(ctx,16,85,15,7,known?'#c6a16b':'#151b23');if(known){rect(ctx,23,85,1,7,'#6b4226');}else{rect(ctx,18,86,11,1,'#6f6360');rect(ctx,21,89,5,3,'#b49551');rect(ctx,23,89,1,3,'#51371c');}if(!known&&Math.sin(t*2.3)>.7)rect(ctx,30,83,1,1,'#f1d28c');}
function storyRoomTap(x,y,walk){if(x<9||x>39||y<80||y>105)return false;walk(30,186,()=>{if(!LODGE.active||LODGE.el.dataset.mode!=='room')return;fieldBrief();});return true;}
function storyMountRoom(host,walk,ED){
 const b=document.createElement('button');b.className='gs-letter-hit';b.setAttribute('aria-label',gsStarted()?'Blackwood Files':'Inspect black envelope');b.title=gsStarted()?'Blackwood Files':'Inspect';b.onclick=e=>{e.stopPropagation();if(!ED.on)storyRoomTap(23,91,walk);};host.appendChild(b);
}
function gsSyncCasino(){
 const root=document.getElementById('view');if(!root)return;root.querySelectorAll('.gs-venue-spot').forEach(x=>x.remove());
 if(!gsStarted()||S.mode!=='casino')return;const v=GS_VENUES[S.ctab];if(!v||(!gsHas('chip')&&v.id!=='chip'))return;
 const head=S.ctab==='ranks'?root.querySelector('.hall-scene'):root.querySelector('#themeChip');if(!head)return;
 let wrap=head.parentElement;if(S.ctab!=='ranks'&&!wrap.classList.contains('gs-venue-wrap')){wrap=document.createElement('div');wrap.className='gs-venue-wrap';head.before(wrap);wrap.appendChild(head);}if(S.ctab==='ranks')wrap=head;
 const id=S.ctab==='pinball'&&gsCasinoReady()&&gsState().deductions.founder&&!gsHas('compartment')?'compartment':v.id;
 const b=document.createElement('button');b.className='gs-venue-spot '+(gsHas(id)?'known':'');b.dataset.a='gsInspect';b.dataset.id=id;b.style.setProperty('--sx',v.pos[0]+'%');b.style.setProperty('--sy',v.pos[1]+'%');b.textContent=id==='compartment'?'Inspect locked panel':v.label;b.title=b.textContent;wrap.appendChild(b);
}
let GS_GROUND_CACHE=null;
function storyGroundSites(){
 if(!gsGroundReady())return [];const key=gsHas('cottage')?3:gsCottageReady()?2:1;if(GS_GROUND_CACHE&&GS_GROUND_CACHE.key===key)return GS_GROUND_CACHE.sites;const o=wdGen().L.find(z=>z.k==='golf'&&z.course==='links');if(!o)return [];
 const [ax,ay]=o.door,used=new Set(),world=wdGen();
 const clear=(tx,ty)=>wdPass(tx,ty)&&!wdLandAt(tx,ty)&&!world.chests.some(ch=>ch.x===tx&&ch.y===ty)&&!used.has(tx+','+ty);
 const site=(id,dx,dy,bx=ax,by=ay,check=()=>true)=>{for(let r=0;r<14;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(Math.max(Math.abs(x),Math.abs(y))!==r)continue;const tx=bx+dx+x,ty=by+dy+y;if(clear(tx,ty)&&check(tx,ty)&&wdPath(bx,by,tx,ty)){used.add(tx+','+ty);return {id,x:tx,y:ty};}}return null;};
 const score=site('scorecard',-3,2),survey=site('survey',3,2,ax,ay,(x,y)=>clear(x+4,y-2)&&!!wdPath(ax,ay,x+4,y-2)),all=[score,survey];
 if(survey){const cottage={id:'cottage',x:survey.x+4,y:survey.y-2};used.add(cottage.x+','+cottage.y);if(gsCottageReady())all.push(cottage);}
 if(gsHas('cottage')){const stable=world.L.find(z=>z.k==='stables'),track=world.L.find(z=>z.k==='track'&&z.reg===0);if(stable)all.push(site('stablephoto',-3,2,...stable.door));if(track)all.push(site('raceledger',3,2,...track.door));}const sites=all.filter(Boolean);GS_GROUND_CACHE={key,sites};return sites;
}
function storyGroundDraw(ctx,t,cx,cy,VW,VH){if(OPEN.run){openingDraw(ctx,t,cx,cy,VW,VH);return;}fieldDraw(ctx,t,cx,cy,VW,VH);gsGroundNearby();for(const s of storyGroundSites()){const X=s.x*16+8-cx,Y=s.y*16+15-cy;if(X<-24||X>VW+24||Y<-30||Y>VH+20)continue;
 if(['scorecard','stablephoto','raceledger'].includes(s.id)){drawPerson(ctx,'player','idle'+(Math.sin(t)>.98?1:0),s.id==='stablephoto'?{h:'#a96935',s:'#d3a27a',c:'#76383b',C:'#42191b'}:s.id==='raceledger'?{h:'#423328',s:'#c59d76',c:'#435679',C:'#282e49'}:{h:'#a1a195',s:'#cda17a',c:'#52634a',C:'#304231'},X,Y,1);}
 else if(s.id==='survey'){rect(ctx,X-5,Y-7,10,7,'#634832');rect(ctx,X-4,Y-7,8,5,'#d0ac61');rect(ctx,X-2,Y-6,4,1,'#6b4d25');}
 else{rect(ctx,X-7,Y-19,14,19,'#7a5838');rect(ctx,X-9,Y-20,18,3,'#3b2a1c');rect(ctx,X-3,Y-12,6,12,'#261b14');rect(ctx,X-2,Y-8,1,1,'#e4ba6c');}
 if(!gsHas(s.id)&&Math.sin(t*2+s.x)>.6)rect(ctx,X+5,Y-13,1,1,'#ffe4a2');}}
function storyGroundTap(tx,ty){if(OPEN.run){openingWalk(tx,ty);return true;}if(fieldTap(tx,ty))return true;const s=storyGroundSites().find(p=>p.x===tx&&(p.y===ty||(['scorecard','stablephoto','raceledger','cottage'].includes(p.id)&&p.y-1===ty)));if(!s)return false;wdWalkTo(s.x,s.y,()=>{if(!GR.open||GR.paused)return;if(s.id==='cottage'){if(!gsCottageReady())return;if(!gsHas('cottage')){gsCollect('cottage');toast('Caretaker’s cottage discovered','gold');}gsSafeOpen();}else gsInspect(s.id);});return true;}
function gsSafeOpen(){
 if(!gsCottageReady()||GS_UI.safe)return;closeModal();grPause();
 const el=document.createElement('div');el.className='gs-safe';el.innerHTML='<header><button class="lg-btn" data-safe="exit">← Grounds</button><strong>Caretaker’s Cottage</strong><span>Investigation HQ</span></header><div class="gs-safe-stage"></div><footer>Tap the physical stations to investigate.</footer>';document.body.appendChild(el);const host=el.querySelector('.gs-safe-stage'),{c,ctx}=makeCanvas(host);
 const me={x:96,y:260,tx:96,ty:260,face:1},spots=[{id:'board',x:20,y:118,w:62,h:44,label:'Evidence board',at:[52,182]},{id:'research',x:108,y:100,w:68,h:63,label:'Research desk',at:[140,182]},{id:'vault',x:12,y:218,w:35,h:35,label:'Artifact cabinet',at:[52,258]}];
 const scene=document.createElement('canvas');scene.width=PW;scene.height=PH;const x=scene.getContext('2d');
 for(let y=0;y<174;y+=7){rect(x,0,y,PW,7,y%14?'#223d35':'#26473d');rect(x,0,y+6,PW,1,'#12261f');}
 for(let y=174;y<PH;y+=6){rect(x,0,y,PW,6,y%12?'#664a31':'#735238');rect(x,0,y+5,PW,1,'#39291d');for(let a=0;a<PW;a+=33)rect(x,a+(y%12)*2,y,1,5,'#39291d');}
 for(let yy=15;yy<165;yy+=8){for(let xx=3;xx<PW;xx+=19){if((xx+yy)%5===0)rect(x,xx,yy,7,1,'#315e4e');if((xx+yy)%7===0)rect(x,xx+9,yy+2,3,1,'#142b24');}}
 rect(x,0,0,PW,9,'#35261b');rect(x,0,170,PW,4,'#ac8051');rect(x,70,21,52,54,'#8a633c');rect(x,74,25,44,46,'#243e58');rect(x,95,25,2,46,'#8a633c');rect(x,74,47,44,2,'#8a633c');for(let i=0;i<13;i++)rect(x,76+i*3,27+(i*13)%38,1,1,'#e0ddc5');
 for(const bx of [19,153]){rect(x,bx,42,17,25,'#5a3421');rect(x,bx+2,44,13,21,'#b59159');rect(x,bx+3,45,11,19,'#31434c');for(let yy=2;yy<16;yy++){const w=Math.floor(yy*.4);rect(x,bx+9-w,45+yy,w*2,1,'#758472');}}
 for(const bx of [48,135]){rect(x,bx,88,2,8,'#d4b17a');rect(x,bx-3,96,8,5,'#f1c57a');rect(x,bx-1,94,4,2,'#ad7a42');}
 rect(x,20,118,62,44,'#523824');rect(x,23,121,56,38,'#c9ab77');for(let i=0;i<5;i++){rect(x,27+i*9,125+(i%2)*13,9,12,'#eee0b5');rect(x,30+i*9,126+(i%2)*13,2,2,'#813b29');}
 rect(x,108,105,68,58,'#6d4930');rect(x,108,105,68,3,'#c3a06c');for(let i=0;i<4;i++){rect(x,111,109+i*12,61,11,'#3f3028');for(let j=0;j<13;j++)rect(x,114+j*4,110+i*12,3,10,['#6e4132','#b79559','#31564a'][j%3]);}
 rect(x,112,155,62,10,'#8d6744');for(let xx=114;xx<173;xx+=9)rect(x,xx,158,6,1,'#68452b');rect(x,124,150,16,7,'#e2d0a0');rect(x,152,145,2,9,'#b49658');rect(x,148,143,10,3,'#eed397');
 rect(x,12,218,35,35,'#4b392c');rect(x,15,221,29,29,'#2a302b');rect(x,34,234,3,3,'#d4aa65');rect(x,17,223,24,1,'#9a8258');
 for(let y=212;y<281;y++){const d=Math.abs(y-246),w=Math.max(0,33-Math.round(d*.85));rect(x,96-w,y,w*2,1,'#693d32');if(w>2){rect(x,96-w,y,1,1,'#cc9b62');rect(x,96+w-1,y,1,1,'#cc9b62');}}
 for(let yy=218;yy<275;yy+=5){const w=Math.max(0,28-Math.round(Math.abs(yy-246)*.84));if(w>1){rect(x,96-w,yy,2*w,1,'#a7664b');rect(x,94,yy,4,1,'#d3a56d');}}
 rect(x,77,295,38,25,'#2f241c');rect(x,77,295,38,2,'#b18b52');ptext(x,'EXIT',87,299,'#eed4a4');
 let arrive=null;const walk=(px,py,fn)=>{me.tx=Math.max(51,Math.min(181,px));me.ty=Math.max(179,Math.min(287,py));arrive=fn||null;};
 const loop=makeLoop((t,dt)=>{ctx.drawImage(scene,0,0);const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);if(d>.6){const k=Math.min(d,65*dt);me.x+=dx/d*k;me.y+=dy/d*k;if(Math.abs(dx)>.1)me.face=dx<0?-1:1;}else if(arrive){const f=arrive;arrive=null;f();}
  const evidence=Object.keys(gsState().evidence),pins=gsState().pins;for(let i=0;i<Math.min(9,evidence.length);i++){const xx=26+(i%5)*10,yy=125+Math.floor(i/5)*15;rect(ctx,xx,yy,8,11,'#f3ddb2');rect(ctx,xx+1,yy+3,5,1,'#a18050');rect(ctx,xx+3,yy,2,2,pins.includes(evidence[i])?'#983426':'#4a5641');if(i>0&&pins.includes(evidence[i])){ctx.strokeStyle='#9c3427';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(28,126);ctx.lineTo(xx+4,yy+1);ctx.stroke();}}
  ctx.globalAlpha=.11+.03*Math.sin(t*2);rect(ctx,138,138,38,32,'#f0c570');ctx.globalAlpha=1;drawPerson(ctx,'player',d>.6?'walk'+(t*9|0)%4:'idle0',lodgeLook(),me.x,me.y,me.face);
 });const use=id=>{if(id==='exit'){gsSafeClose();return;}const s=spots.find(z=>z.id===id);if(!s)return;walk(...s.at,()=>{if(id==='research'&&gsState().deductions.fieldSignal){fieldDesk();return;}GS_UI.tab=id==='board'?'deductions':id==='vault'?'evidence':'leads';gsJournal();});};
 spots.forEach(s=>{const b=document.createElement('button');b.className='gs-safe-hot';b.textContent=s.label;b.dataset.safe=s.id;b.style.cssText='left:'+s.x/PW*100+'%;top:'+s.y/PH*100+'%;width:'+s.w/PW*100+'%;height:'+s.h/PH*100+'%';host.appendChild(b);});
 c.addEventListener('click',ev=>{const r=c.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width*PW,py=(ev.clientY-r.top)/r.height*PH;if(py>294){gsSafeClose();return;}if(py>=179)walk(px,py);});
 el.addEventListener('click',ev=>{const b=ev.target.closest('[data-safe]');if(b)use(b.dataset.safe);});GS_UI.safe={el,loop};loop.start();
}
function gsSafeClose(){const a=GS_UI.safe;if(!a)return;a.loop.stop();a.el.remove();GS_UI.safe=null;grResume();}
const gsRender=render;render=function(){gsRender();document.body.classList.toggle('resort-eco',!!S.resortEco);gsSyncCasino();const k=S.mode+'|'+(S.mode==='casino'?S.ctab:S.ftab);if(k!==GS_UI.sceneKey){GS_UI.sceneKey=k;const v=document.querySelector('#view .room-picture,#view .hall-scene');if(v)v.classList.add('gs-room-enter');}};
const gsRefresh=themeRefresh;themeRefresh=function(){gsRefresh();gsSyncCasino();};

// One options sheet for the casino. The existing table/perk actions remain authoritative.
ACT.casinoOptions=()=>{
 const t=vipTier(),heat=S.heat||0,drink=document.getElementById('drinkChip'),butler=document.getElementById('butlerHot');
 const extra=butler&&butler.textContent?'<button class="co-option" data-a="coButler"><span><b>Butler</b><small>'+esc(butler.textContent)+'</small></span><i>›</i></button>':'';
 modal('<div class="gs-kicker">FOURTH &amp; GOLD</div><div class="gs-journal-title">Game options</div><section class="co-sheet"><button class="co-option" data-a="vipOpen"><span><b>Table</b><small>'+esc(t.name)+' · '+cmp$(t.min)+'–'+cmp$(t.min*100)+'</small></span><i>Change ›</i></button><button class="co-option" data-a="themePick"><span><b>Appearance</b><small>'+esc(TTHEMES[curTheme()].name)+' · '+esc(DECKS[curDeck()].name)+'</small></span><i>Change ›</i></button><div class="co-option co-status"><span><b>Hot streak</b><small>'+(heat?'Active · +'+heat*10+'% winnings':'No active streak')+'</small></span><div class="co-heat">'+Array.from({length:5},(_,i)=>'<i class="'+(i<heat?'on':'')+'"></i>').join('')+'</div></div>'+(drink&&drink.classList.contains('on')?'<div class="co-option co-status"><span><b>Drink effect</b><small>'+esc(drink.textContent)+'</small></span></div>':'')+extra+(S.ctab==='slots'&&typeof socOn==='function'&&socOn()?'<button class="co-option" data-a="coTournament"><span><b>Weekly tournament</b><small>View standings and entry</small></span><i>›</i></button>':'')+'<button class="co-option" data-a="'+(gsStarted()?'gsJournal':'gsInvitation')+'"><span><b>'+(gsStarted()?'The Blackwood Files':'Unopened correspondence')+'</b><small>'+(gsStarted()?'Investigation journal':'A letter delivered to your room')+'</small></span><i>›</i></button>'+'</section>','co-modal');
};
ACT.coButler=()=>{if(typeof hotbGo==='function')hotbGo();ACT.casinoOptions();};
ACT.coTournament=()=>{if(typeof tourneyOpen==='function')tourneyOpen();};
// A compact, current-table-first chooser. Locked tables remain visible under a disclosure.
vipOpen=function(){const cur=vipTier().i,top=Math.max(vipAfford(),vipIndex(S.vipBest)),last=Math.min(top+5,vipMaxTier()),list=[];for(let i=0;i<=last;i++)list.push(vipAt(i));
 const row=v=>{const ok=worth()>=v.need,on=v.i===cur;return '<button class="co-tier '+(on?'on':'')+'" data-a="vipPick" data-v="'+v.i+'" '+(ok?'':'disabled')+'><span class="co-tier-icon" style="--vc:'+v.color+'">'+v.icon+'</span><span><b>'+esc(v.name)+'</b><small>'+k$(v.min)+'–'+k$(v.min*100)+' · '+esc(v.perks)+'</small></span><i>'+(on?'Current':ok?'Select ›':'Needs '+k$(v.need))+'</i></button>';};
 const current=list.find(v=>v.i===cur),unlocked=list.filter(v=>v.i!==cur&&worth()>=v.need).reverse(),locked=list.filter(v=>v.i!==cur&&worth()<v.need);
 modal('<div class="gs-kicker">TABLE SELECTION</div><div class="gs-journal-title">Choose your table</div><div class="co-sheet">'+(current?row(current):'')+unlocked.map(row).join('')+(locked.length?'<details class="co-locked"><summary>Locked tables ('+locked.length+')</summary>'+locked.map(row).join('')+'</details>':'')+'</div><button class="btn ghost wide" data-a="casinoOptions">Back to options</button>','co-modal');
};


/* Narrative entitlements are derived from discoveries, never bankroll, XP, prestige or purchases.
   Home adaptations are independent overlays; existing rooms, furniture and ownership are untouched. */
const GS_REWARDS=[
 {id:'correspondent',name:'Sealed correspondence folio',type:'Artifact · journal customization',ready:()=>gsHas('invitation')},
 {id:'insignia',name:'Archive investigator',type:'Title · investigator insignia',ready:()=>gsHas('compartment')&&gsCasinoReady()&&!!gsState().deductions.founder},
 {id:'cottage',name:'Private research cottage',type:'Secret location · access privilege',ready:()=>gsCottageReady()&&gsHas('cottage')},
 {id:'curator',name:'Historical collection seal',type:'Artifact · journal customization',ready:()=>gsHas('stablephoto')&&gsHas('raceledger')}
];
const GS_STATIONS=[
 {id:'desk',name:'Research station',needs:'Cottage access + recovered records',ready:()=>gsHas('cottage')&&gsHas('scorecard')&&gsHas('survey')},
 {id:'cabinet',name:'Historical display cabinet',needs:'Research station + both racing records',ready:()=>gsHas('stablephoto')&&gsHas('raceledger')&&!!gsState().safehouse.desk}
];
function gsFactionReputation(){return {archive:gsHas('compartment')?1:0,grounds:gsHas('scorecard')&&gsHas('survey')?1:0,racing:gsHas('stablephoto')&&gsHas('raceledger')?1:0};}
function gsHomeAdapt(id){const station=GS_STATIONS.find(x=>x.id===id);if(!station||!station.ready()||gsState().safehouse[id])return false;gsState().safehouse[id]=true;save();return true;}
function gsHQHTML(){
 const q=gsState(),rep=gsFactionReputation(),rewards=GS_REWARDS.filter(x=>x.ready());
 return '<section class="gs-panel"><h3>Investigation standing</h3><p>Independent of your casino rank or wealth. Standing is earned by discovering and verifying evidence.</p><p>Archive contacts: '+rep.archive+' · Grounds contacts: '+rep.grounds+' · Racing contacts: '+rep.racing+'</p></section>'+
 '<section class="gs-panel"><h3>Exclusive discoveries</h3>'+(!rewards.length?'<p>No rewards discovered.</p>':rewards.map(r=>'<p><b>◆ '+esc(r.name)+'</b><br><small>'+esc(r.type)+'</small></p>').join(''))+'<small>These cannot be bought.</small><div class="gs-actions"><button class="btn wide" data-a="gsStyle" data-id="plain">Plain folio</button><button class="btn wide" data-a="gsStyle" data-id="seal" '+(!gsHas('invitation')?'disabled':'')+'>Sealed folio</button><button class="btn wide" data-a="gsStyle" data-id="archive" '+(!(gsHas('stablephoto')&&gsHas('raceledger'))?'disabled':'')+'>Historical folio</button></div></section>'+
 '<section class="gs-panel"><h3>Your existing home</h3><p>Adapt your current residence as a research headquarters without replacing furniture, purchasing another home or changing ownership. Recovered documents are the required research resources.</p>'+GS_STATIONS.map(r=>'<div><b>'+esc(r.name)+'</b><p>'+esc(r.needs)+'</p><button class="btn wide" data-a="gsAdapt" data-id="'+r.id+'" '+(!r.ready()||q.safehouse[r.id]?'disabled':'')+'>'+(q.safehouse[r.id]?'Installed':r.ready()?'Install at home':'Not yet available')+'</button></div>').join('')+'</section>'+
 '<section class="gs-panel"><h3>Investigate together</h3><p>Meet friends in the Grounds with nearby-player presence enabled. A partner can stand on a brass contact plate while you operate the relay. Both routes also work solo. No level or bankroll requirement.</p></section>';
}
ACT.gsStyle=b=>{const id=b.dataset.id;if(id==='plain'||id==='seal'&&gsHas('invitation')||id==='archive'&&gsHas('stablephoto')&&gsHas('raceledger')){gsState().journalStyle=id;save();gsJournal();}};
ACT.gsAdapt=b=>{if(gsHomeAdapt(b.dataset.id)){toast('Research station installed','gold');gsJournal();}};

function gsMerge(local,remote){const a=local||{},b=remote||{};return {...a,...b,v:Math.max(a.v||1,b.v||1),started:!!(a.started||b.started),evidence:{...(a.evidence||{}),...(b.evidence||{})},deductions:{...(a.deductions||{}),...(b.deductions||{})},trust:Object.fromEntries([...new Set([...Object.keys(a.trust||{}),...Object.keys(b.trust||{})])].map(k=>[k,Math.max(a.trust?.[k]||0,b.trust?.[k]||0)])),safehouse:{...(a.safehouse||{}),...(b.safehouse||{})},pins:[...new Set([...(a.pins||[]),...(b.pins||[])])],theory:typeof b.theory==='string'?b.theory:(a.theory||'')};}

function gsGroundNearby(){
 const b=GR.el&&GR.el.querySelector('.gr-story-act');if(!b||!GR.me)return;
 const [x,y]=wdMeT(),labels={scorecard:'Speak to groundskeeper',survey:'Inspect brass survey plate',cottage:'Enter caretaker’s cottage',stablephoto:'Speak to trainer',raceledger:'Inspect racing archive'};
 const site=storyGroundSites().filter(p=>!gsHas(p.id)||p.id==='cottage').map(p=>({...p,d:Math.abs(x-p.x)+Math.abs(y-p.y)})).filter(p=>p.d<=8).sort((a,b)=>a.d-b.d)[0];
 const key=site?site.id:'';if(b.dataset.story===key)return;b.dataset.story=key;b.classList.toggle('on',!!site);b.textContent=site?labels[site.id]:'';
}
function gsGroundAct(){const id=GR.el?.querySelector('.gr-story-act')?.dataset.story,site=storyGroundSites().find(x=>x.id===id);if(site)storyGroundTap(site.x,site.y);}

const gsEco=ACT.resortEco;ACT.resortEco=()=>{gsEco();document.body.classList.toggle('resort-eco',!!S.resortEco);};
