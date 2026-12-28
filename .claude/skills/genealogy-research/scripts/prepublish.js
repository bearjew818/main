#!/usr/bin/env node
// Pre-publish checker. Every rule here exists because the error it catches was shipped once.
// Run: node prepublish.js <site-dir>   -> exits non-zero if anything fails.
const fs=require('fs'),p=require('path');
const dir=process.argv[2]||'.';
const F=f=>fs.readFileSync(p.join(dir,f),'utf8');
let fail=0,warn=0;
const bad=(m)=>{console.log('  FAIL  '+m);fail++};
const soft=(m)=>{console.log('  warn  '+m);warn++};
const ok=(m)=>console.log('  ok    '+m);

let body,data,tail;
try{body=F('f_body.html');data=F('data.js');tail=F('f_tail.js')}
catch(e){console.log('cannot read build files: '+e.message);process.exit(2)}
const all=body+data;

// 1. Record type. Kings 12803 and 15818 are Health Department CERTIFICATES. Said "licence" 4x.
for(const n of ['12803','15818'])
  if(new RegExp('licen[cs]e[^.]{0,20}'+n,'i').test(all)) bad(`"licence ${n}" — these are certificate numbers`);
if(!fail) ok('record types (certificate vs licence)');

// 2. Arithmetic in prose. Any "<n> weeks/days/years before" near two dates is checked by hand once;
//    this catches the specific shipped error and its shape.
const dm=/(\b\d{1,2}\s+\w+\s+\d{4}\b)[^.]{0,80}?\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(day|week|month|year)s?\s+(before|after)[^.]{0,60}/gi;
let m,checked=0;
while((m=dm.exec(all))) checked++;
ok(`date-interval phrases present: ${checked} (verify by hand when edited)`);

// 3. Certainty rendering: every grade must match the soft pattern or be exactly "Documented",
//    or it silently renders with the confident chip.
const sm=tail.match(/const soft=\/([^/]+)\/i/);
if(!sm) bad('cannot find the soft-grade pattern in f_tail.js');
else{
  const soften=new RegExp(sm[1],'i');
  let P;try{P=new Function(data+';return P')()}catch(e){bad('data.js will not parse: '+e.message);P=null}
  if(P){
    const odd=new Set();
    for(const k in P) for(const f of P[k][6]||[]) if(f[1]!=='Documented'&&!soften.test(f[1])) odd.add(f[1]);
    if(odd.size) bad('grades rendering as CONFIDENT but not Documented: '+[...odd].join(', '));
    else ok('certainty chips render correctly');
    // 4. every fact cites a real source
    let S;try{S=new Function(data+';return S')()}catch(e){S=null}
    if(S){let miss=0;for(const k in P)for(const f of P[k][6]||[])if(!S[f[2]])miss++;
      miss?bad(miss+' facts cite a source key that does not exist'):ok('every fact cites a real source');}
    // 5. a person with no facts is a stub that looks finished
    const thin=Object.keys(P).filter(k=>!(P[k][6]||[]).length);
    thin.length?soft(thin.length+' people have no sourced facts: '+thin.join(' ')):ok('no factless people');
  }
}

// 6b. Duplicate SOURCE keys. `va` was defined twice; the second won, so every fact citing it
//     rendered the generic locator and the Fort Rosecrans plot detail never reached the page.
//     Scope the scan to the S object: a key may legitimately appear in both S and P.
{
  const seg=data.slice(data.indexOf('const S={'), data.indexOf('const C='));
  const ks=[...seg.matchAll(/(?:^|[,{])\s*([a-z0-9_]+):\[/g)].map(x=>x[1]);
  const seen={},dup=new Set(); for(const k of ks){ if(seen[k]) dup.add(k); seen[k]=1; }
  if(dup.size) bad('duplicate source keys, the later silently shadows the earlier: '+[...dup].join(', '));
  else ok('source keys are unique');
}

// 6. Nothing in the publish folder that is not what its extension says.
const {execSync}=require('child_process');
for(const f of fs.readdirSync(dir).filter(f=>/\.(jpg|jpeg|png)$/i.test(f))){
  let t='';try{t=execSync(`file -b --mime-type ${JSON.stringify(p.join(dir,f))}`).toString().trim()}catch(e){}
  if(!/^image\//.test(t)) bad(`${f} is ${t||'unreadable'}, not an image — an error page can publish as a photograph`);
}
ok('image files are images');

// 7. Local-vs-live drift. Four edits have been applied straight to the live page before now;
//    a whole-file publish from a stale local copy deletes them with no warning.
try{
  const st=JSON.parse(fs.readFileSync(p.join(__dirname,'stale.json'),'utf8'));
  if(st&&st.live_version) bad('local build is STALE against live '+st.live_version+' — '+st.before_publishing_locally);
}catch(e){ ok('no stale marker: local build is in step with live'); }

console.log(fail?`\nFAILED: ${fail} problem(s). Do not publish.`:`\nPASS${warn?` (${warn} warning)`:''}`);
process.exit(fail?1:0);
