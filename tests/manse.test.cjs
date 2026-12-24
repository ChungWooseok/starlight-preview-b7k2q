const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;const c=vm.createContext(w);for(const f of ['saju-data.js','saju-engine.js','manse-core.js'])vm.runInContext(fs.readFileSync('assets/'+f,'utf8'),c);
const M=w.SajuManse,now=new Date(2026,11,24),plain=v=>JSON.parse(JSON.stringify(v));
/* 다른 만세력 앱과 한 칸씩 맞춰 본 답 */
test('Manse matches an independent almanac for a known birth',()=>{
 const r=M.build({cal:'solar',y:1965,m:11,d:5,time:'00:30',sex:'male'},now);assert.ok(r.ok);
 const col=k=>plain(r.rows.map(x=>x[k]));
 assert.deepEqual(col('gz'),['을사','병술','계해','임자']);assert.deepEqual(col('top'),['식신','정재','나','겁재']);assert.deepEqual(col('low'),['정재','정관','겁재','비견']);
 assert.deepEqual(col('hide'),['무경병','신정무','무갑임','임계']);assert.deepEqual(col('stage'),['태','쇠','제왕','건록']);assert.deepEqual(col('sal'),['지살','반안살','역마살','육해살']);assert.deepEqual(col('empty'),[false,false,false,true]);
 assert.deepEqual(plain(r.elems.map(x=>[x.e,x.pct,x.kin])),[['목',12.5,'식상'],['화',25,'재성'],['토',12.5,'관성'],['금',0,'인성'],['수',50,'비겁']]);
 assert.equal(r.base.daewoon.startAge,9);assert.equal(r.base.daewoon.direction,'역행');const d=r.dae.find(x=>x.on);assert.deepEqual([d.head,d.gz,d.top,d.low,d.stage],['59세','경진','정인','정관','양']);
 assert.deepEqual(plain(r.dae.slice(2,8).map(x=>x.gz+x.top+x.low+x.stage)),['계미비견편관묘','임오겁재편재절','신사편인정재태','경진정인정관양','기묘편관식신장생','무인정관상관목욕']);
 const s=y=>{const x=r.se.find(v=>v.head===String(y));return x.gz+x.top+x.low+x.stage;};assert.deepEqual([2024,2025,2026,2027,2028,2029].map(s),['갑진상관정관양','을사식신정재태','병오정재편재절','정미편재편관묘','무신정관정인사','기유편관편인병']);
 const m=n=>{const x=r.wol[n-1];return x.gz+x.top+x.low+x.stage;};assert.deepEqual([12,11,10,9,8,7].map(m),['경자정인비견건록','기해편관겁재제왕','무술정관정관쇠','정유편재편인병','병신정재정인사','을미식신편관묘']);assert.equal(r.wol[0].gz,'기축');
 const names=plain(r.relations.map(x=>x.name));for(const n of ['병임 충','사해 충','사술 원진','해자 반방합'])assert.ok(names.includes(n),n+' '+names);
});
test('Manse month pillars agree with the engine across years and unknown time stays honest',()=>{
 for(let y=1990;y<2040;y++)for(let m=1;m<=12;m++){const e=w.SajuEngine.compute({calendarType:'solar',year:y,month:m,day:20,birthTime:'12:00',sex:'male'});assert.equal(M.monthGz(y,m),e.pillars.month,y+'-'+m);if(m>2)assert.equal(M.yearGz(y),e.pillars.year);}
 const r=M.build({cal:'lunar',y:1965,m:10,d:13,time:'',sex:'female'},now);assert.equal(r.rows.length,3);assert.equal(r.rows[2].gz,'계해');assert.equal(Math.round(r.elems.reduce((t,x)=>t+x.pct,0)),100);
});
