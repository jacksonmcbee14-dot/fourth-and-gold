// Run from the repository: node tools/resort-checks.cjs
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=read('js/lodge/prestige.js').split('/* ---------- star-only clothes')[0];
const render=new Function('S','PW','PH','drawHubStatic','document','rect','prng',source+';return drawHubStatic();');
for(let n=0;n<=8;n++){
  const drawn=[],base={base:true},ctx={drawImage:(...a)=>drawn.push(a),globalAlpha:1};
  const result=render({prestige:n},192,320,()=>base,{createElement:()=>({getContext:()=>ctx})},()=>{},()=>()=>.5);
  if(n===0)assert.equal(result,base);
  if(n>=5)assert(drawn.some(a=>a[0]===base&&a[1]===154&&a[2]===187&&a[3]===38&&a[4]===81),'Prestige floor hid stairs at '+n);
}
const ls=new Map(), storage={getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,v),removeItem:k=>ls.delete(k)};
const state=new Function('localStorage','SF_SCHED',read('js/core/state.js')+'; S.bank=42; save(); S.bank=55; save(); return {current:S.bank, backups:JSON.parse(localStorage.getItem(FG_BACKUP_PREFIX+backupScope())||"[]")};');
const result=state(storage,[]);assert.equal(result.current,55);assert.equal(JSON.parse(result.backups[0].raw).bank,42);
for(const file of fs.readdirSync(path.join(root,'js'),{recursive:true}).filter(f=>f.endsWith('.js')))new Function(read(path.join('js',file)));
console.log('Prestige, checkpoint and JavaScript syntax regression checks passed.');
