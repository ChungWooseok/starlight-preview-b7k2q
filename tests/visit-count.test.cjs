const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('2026-12-25 owner: visitor box is off by default and shows only real counts',()=>{
 const sql=read('supabase-visit/visit_counter_v1.sql'),js=read('assets/visit-count.js'),html=read('index.html');
 assert.match(sql,/show_on_home boolean not null default false/);
 assert.match(sql,/open_date date not null default date '2026-12-25'/);
 assert.match(html,/<div id="visit-box" hidden>/);
 assert.match(js,/box\.hidden = !s\?\.show/);
 assert.match(js,/\n  load\(\);\n\}\)\(\);/);
 assert.doesNotMatch(js,/record_visit|box\.hidden\) /);
 assert.match(sql,/from public\.site_visit_days/);
 for(const f of ['index.html','saju.html','teacher.html','tarot/index.html','money/index.html'])assert.match(read(f),/assets\/visit-count\.js\?v=/,f);
});
