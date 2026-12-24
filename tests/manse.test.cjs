const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;const c=vm.createContext(w);for(const f of ['saju-data.js','saju-engine.js','saju-places.js','manse-core.js','saju-reading.js'])vm.runInContext(fs.readFileSync('assets/'+f,'utf8'),c);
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

test('Almanac, paid reading and investment page give the same pillars for the same birth and place (owner decision 2026-12-25)',()=>{
 const P=['서울','부산','제주','울릉도','없는곳','이리'],cals=['solar','lunar'];let n=0,moved=0;
 for(let k=0;k<1500;k++){
  const b={cal:cals[k%2],y:1930+(k*37)%90,m:1+(k*7)%12,d:1+(k*11)%28,time:String((k*5)%24).padStart(2,'0')+':'+String((k*13)%60).padStart(2,'0'),sex:k%3?'male':'female',place:P[k%6]};
  const a=M.build(b,now);assert.ok(a.ok);const f=w.SajuReading.buildFacts({...b,name:'검수'});
  const m=w.SajuPlaces.compute(w.SajuEngine,{calendarType:b.cal,year:b.y,month:b.m,day:b.d,birthTime:b.time,isTimeUnknown:false,sex:b.sex==='male'?'남성':'여성'},b.place);
  assert.deepEqual(plain(a.base.pillars),plain(f.P),JSON.stringify(b));assert.deepEqual(plain(m.pillars),plain(f.P));
  assert.equal(a.base.daewoon.startAge,f.dwStartAge);assert.equal(m.daewoon.startAge,f.dwStartAge);
  const s=f.solar;assert.equal(a.base.solar,[s.y,String(s.m).padStart(2,'0'),String(s.d).padStart(2,'0')].join('-'));n++;if(a.base.place&&a.base.place.changed.includes('시주'))moved++;
 }
 assert.ok(n===1500&&moved>50,n+' '+moved);
 const j=M.build({cal:'solar',y:1965,m:11,d:5,time:'00:30',sex:'male',place:'제주'},now);assert.deepEqual(plain(j.rows.map(x=>x.gz)),['을사','병술','임술','경자']);assert.equal(j.base.place.time,'23:56');
});

test('Every reading result explains the birthplace time correction with its numbers (owner request 2026-12-25)',()=>{
 const c=(time,place)=>w.SajuPlaces.card(M.build({cal:'solar',y:1965,m:11,d:5,time,sex:'male',place},now).base.place);
 const a=c('00:30','제주');for(const t of ['이 사주는 태어난 곳마다 해 뜨는 시간이 다르기 때문에, 그 시차를 정확하게 계산해서 뺀 시간으로 풀이한 결과입니다.','00:30','−34분','전날 ','23:56','일주와 시주가 달라졌습니다'])assert.ok(a.includes(t),t);
 assert.match(c('12:00','서울'),/여덟 글자는 그대로입니다/);assert.equal(c('','제주'),'');assert.equal(c('12:00','없는곳'),'');
 assert.match(fs.readFileSync('result.html','utf8'),/id="timeCard"><\/div>\s*<section class="chap" id="chapWish"/);assert.match(fs.readFileSync('money/index.html','utf8'),/SajuPlaces\.card\(r\.place\)/);assert.match(fs.readFileSync('assets/manse.js','utf8'),/SajuPlaces\.card\(r\.base\.place\)/);
});

test('Birthplaces cover every city and county, old names included, and always resolve to themselves',()=>{
 const P=w.SajuPlaces,n=P.list.filter(p=>/ .*[시군]$/.test(p.name)).length;assert.ok(n>=155,'시·군 '+n);
 for(const p of P.list)assert.equal(P.lookup(p.name)?.name,p.name);
 for(const [q,a] of [['이리','익산시'],['충무시','통영시'],['삼천포','사천시'],['경남 마산','마산합포구'],['조치원','세종'],['전남 고흥','고흥군'],['전라남도고흥군고흥읍','고흥군'],['경기도 광주시','경기도 광주시'],['광주','광주광역시'],['강원도 고성','강원특별자치도 고성군'],['경남 고성군','경상남도 고성군'],['부산 진구','부산진구'],['평양','평양']])assert.ok(P.lookup(q)?.name.includes(a),q+' '+P.lookup(q)?.name);
 for(const q of ['미국 뉴욕','일본 오사카','중구',''])assert.equal(P.lookup(q),null,q);
});
test('Clock changes in Korea match the standard time zone database for every day 1930-2026',()=>{
 const F=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});let n=0;
 for(let t=Date.UTC(1930,0,1,3);t<Date.UTC(2027,0,1);t+=86400000){const p=Object.fromEntries(F.formatToParts(new Date(t)).map(x=>[x.type,+x.value])),off=(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t)/60000,g=w.SajuPlaces.shift(127.5,p.year,p.month,p.day,p.hour,p.minute);assert.equal(g.std+g.summer,off,[p.year,p.month,p.day,p.hour].join('-'));n++;}
 assert.ok(n>35000);
 const at=(y,m,d,time,place)=>M.build({cal:'solar',y,m,d,time,sex:'male',place},now).base.place;
 assert.deepEqual([at(1958,1,10,'12:00','제주').minutes,at(1958,1,10,'12:00','제주').time],[-4,'11:56']);assert.equal(at(1958,7,10,'12:00','제주').time,'10:56');assert.equal(at(1988,7,1,'12:00','서울').time,'10:28');assert.equal(at(1958,1,10,'12:00','부산').time,'12:06');
 const c=w.SajuPlaces.card(at(1958,7,10,'12:00','제주'));for(const t of ['서머타임','−60분','30분 늦었습니다','−4분'])assert.ok(c.includes(t),t);assert.match(w.SajuPlaces.card(at(1958,1,10,'12:00','부산')),/계산해서 맞춘 시간.*\+6분/s);
});

test('Foreign-born customers only tick a box; no Korean time correction is applied or claimed (owner decision 2026-12-25)',()=>{
 const b={cal:'solar',y:1958,m:7,d:10,time:'00:30',sex:'male'},a=M.build({...b,place:'외국'},now),f=w.SajuReading.buildFacts({...b,name:'검수',place:'외국'});
 assert.deepEqual(plain(a.base.pillars),plain(M.build(b,now).base.pillars));assert.deepEqual(plain(f.P),plain(a.base.pillars));
 const c=w.SajuPlaces.card(a.base.place);assert.match(c,/시계에 적힌 시간 그대로/);assert.doesNotMatch(c,/뺀 시간|시차/);assert.match(f.corrNote,/^외국에서/);const g=w.SajuReading.buildFacts({...b,time:'07:03',name:'검수',place:'외국'});assert.equal(g.boundary,null);assert.match(g.boundaryNote,/07:00과 가깝습니다/);assert.doesNotMatch(g.boundaryNote+g.corrNote,/평균태양시/);
 for(const p of ['assets/saju-steps.js','assets/manse.js'])assert.match(fs.readFileSync(p,'utf8'),/외국인이에요 \(외국에서 태어났어요\)/);
});
