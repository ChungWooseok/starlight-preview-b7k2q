const test=require('node:test'),assert=require('node:assert/strict');const f=require('../admin/reporting.js');
test('net can be negative on refund day',()=>assert.equal(f.net({gross:100000,refunds:120000}),-20000));
test('Korean timestamp contains seconds at year boundary',()=>assert.equal(f.time('2026-12-31T15:00:00.123Z'),'2027-01-01 00:00:00'));
test('guest order email is not a linked account',()=>assert.match(f.account({order_email:'a@example.com'}),/로그인 미기록/));
test('linked Kakao account',()=>assert.equal(f.account({user_id:'x',account:{provider:'kakao',email:'a@example.com'}}),'카카오 · a@example.com'));
test('CSV formula injection escaped',()=>assert.match(f.csv([['=SUM(A1)',-1]]),/'=SUM\(A1\)/));
test('negative revenue on refund day fits graph',()=>assert.ok(f.scale([{gross:50000,refunds:100000}]).lo<=-50000));
test('ticket use is not a cash payment',()=>assert.equal(f.eventValues({ts:'2026-12-24T00:00:00Z',event:'타로 이용권 사용',status:'기록됨',ticket:-100})[5],'—'));