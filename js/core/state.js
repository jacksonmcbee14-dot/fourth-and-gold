// Your saved state (bankroll, bets, settings) and saving it
/* =========================================================
   STATE
   ========================================================= */
const START_BANK = 1_000_000;
const KEY='fg_state_v1';
let S = {bank:START_BANK, bets:[], mode:'football', ftab:'home', ctab:'roulette', lg:'nfl', conf:'NFC', btab:'games', sfF:SF_SCHED.map(()=>'A'), byuF:['A','A'], b12:'auto', utahL:false, ttuL:false, chip:5000, picks:{w:0,l:0}, peak:START_BANK, upd:0, slip:[], slipMode:'single', stake:25000, blg:'all', howto:{}, slotBet:10000, jp:2500000, sound:true, turbo:false};
S.ctab=S.ctab||'slots';
// Bounded, device-local checkpoints, separate from the active save and cloud data.
const FG_BACKUP_PREFIX='fg_checkpoints_v1_';
function backupScope(){try{const p=JSON.parse(localStorage.getItem('fg_profile_v1')||'null');return p&&p.name?encodeURIComponent(p.name.toLowerCase()):'guest';}catch(e){return 'guest';}}
function checkpoint(raw,reason,force=false){try{if(!raw)return;const st=JSON.parse(raw);if(!st||typeof st.bank!=='number')return;const key=FG_BACKUP_PREFIX+backupScope(), at=Date.now();
  const list=JSON.parse(localStorage.getItem(key)||'[]');if(!force&&list[0]&&at-list[0].at<300000)return;
  if(list[0]&&list[0].raw===raw)return;localStorage.setItem(key,JSON.stringify([{at,reason,raw},...list].slice(0,3)));}catch(e){}}
try{ const raw=localStorage.getItem(KEY); if(raw){checkpoint(raw,'Before opening',true);S=Object.assign(S,JSON.parse(raw));} }catch(e){}
// When this device's save was last changed, before anything at start-up touches it (js/profile.js compares
// this with your profile's save, so a daily top-up can't make an old copy look newer than the real one).
const LOADED_UPD=S.upd||0;
function migrate(){S.bets=(S.bets||[]).map(b=>b.legs?b:{id:b.id,stake:b.stake,pay:b.pay,st:b.st,dec:decOf0(b.odds),legs:[b.fid?{fid:b.fid,odds:b.odds,label:b.label,sub:'Futures'}:{gid:b.gid,m:'ml',s:b.side,odds:b.odds,label:b.label.split(' · ')[0],sub:b.label.split(' · ')[1]||''}]});if(!Array.isArray(S.slip))S.slip=[];if(!S.howto)S.howto={};}
const decOf0=o=>o>0?1+o/100:1+100/(-o);
migrate();
let LIVE = {games:{}, extra:[], futures:{}, records:{}, updated:null, connected:false};
// Everything is saved in this browser's local storage, on this device only.
// (The Claude-artifact version also copied it to your Claude account; that is gone.)
function save(){
  S.upd=Date.now();
  try{const raw=JSON.stringify(S),old=localStorage.getItem(KEY);try{localStorage.setItem(KEY,raw);}catch(e){localStorage.removeItem(FG_BACKUP_PREFIX+backupScope());localStorage.setItem(KEY,raw);}checkpoint(old,'Automatic');}catch(e){}
  if(typeof cloudSave==='function') cloudSave();   // also save to your profile, if you have one (js/profile.js)
}

