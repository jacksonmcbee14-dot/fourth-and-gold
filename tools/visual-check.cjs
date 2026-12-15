// Run existing game fixtures in isolated processes with synthetic accounts only.
const fs=require('node:fs'), {spawnSync}=require('node:child_process');
const mobile=process.argv[2]==='phone';
const context=mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}};
fs.mkdirSync('captures',{recursive:true});
for(const file of ['stables-toptier-check.cjs',...fs.readdirSync('tools').filter(f=>f.endsWith('-playtest.cjs'))]){
 const name=file.split('-')[0];
 const group={activity:'activity',coop:'crew',raid:'crew',opening:'story',ops:'story',org:'social',business:'social',regulars:'social',safehouse:'social',casino:'activity',stables:'activity'};
 if(process.argv[3]&&group[name]!==process.argv[3])continue;
 console.log('Starting',name);
 const fixture=fs.readFileSync('tools/'+file,'utf8')
 .replace(/,deviceScaleFactor:1/g,'')
 .replace(/viewport:\s*\{width:\s*390,\s*height:\s*844\}/g,JSON.stringify(context).slice(1,-1))
 .replace('await chromium.launch()',`await chromium.launch({channel:'chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']})`);
 const args=name==='stables'?['http://localhost:8765/','captures']:['captures'];
 const result=spawnSync(process.execPath,['-e',fixture,'fixture',...args],{env:{...process.env,RESORT_OFFLINE:'1'},timeout:({opening:340000,casino:300000,regulars:180000})[name]||120000,encoding:'utf8'});
 fs.writeFileSync('captures/'+name+'.txt',result.stdout+result.stderr);
 const incomplete=name==='opening'&&((result.stdout.match(/"done":\s*true/g)||[]).length<5);
 if(incomplete){console.error('Incomplete campaign run');process.exitCode=1}
 const errors=result.stdout.match(/"errs":\s*\[\s*"/);
 if(result.error)console.error(result.error.message);
 console.log(name,result.status,result.stdout.slice(name==='activity'?-850:-350),result.stderr.slice(-700));
 if(result.status!==0||errors||!result.stdout.trim())process.exitCode=1;
}
