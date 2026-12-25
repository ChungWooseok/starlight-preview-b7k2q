const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('2026-12-25 owner: the visitor button is always there and anyone opens or closes the numbers',()=>{
 const sql=read('supabase-visit/visit_counter_v1.sql'),js=read('assets/visit-count.js'),html=read('index.html');
 assert.match(html,/<div id="visit-box">/);
 assert.match(html,/>오늘의 방문자 수<\/button>/);
 assert.match(html,/<p id="visit-panel" hidden/);
 assert.match(js,/panel\.hidden = !panel\.hidden/);
 assert.match(sql,/from public\.site_visit_days/);
 assert.match(sql,/date '2026-12-25'/);
 assert.doesNotMatch(js,/record_visit/);
});
