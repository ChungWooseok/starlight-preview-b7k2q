import test from 'node:test';
import assert from 'node:assert/strict';
import {createMembershipGift} from './membership-gift.review.mjs';
function fixture(){
 const calls=[];let nextReserve='reserved',fail=false;
 const api={auth:{
  async signInWithOAuth(x){calls.push(['oauth',x]);return{data:{url:'https://provider.example.invalid/authorize'}}},
  async exchangeCodeForSession(x){calls.push(['exchange',x]);return{}},
  async getUser(){return{data:{user:{id:'synthetic'}}}},
  async getSession(){return{data:{session:{access_token:'synthetic-test'}}}},
  async signOut(){calls.push(['signout']);return{}}
 },async rpc(n,p){calls.push([n,p]);if(n.endsWith('claim'))return {data:{newly_claimed:true,balance:100,state:'ready'}};if(n.endsWith('reserve'))return {data:{state:nextReserve}};if(n.endsWith('result'))return{data:{cards:[1,2,3],summary:'verified server result'}};return{data:{released:true}};}};
 const gift=createMembershipGift(api,async x=>{calls.push(['server-generate',x]);if(fail)throw Error('generation failed')});
 return {gift,calls,busy(){nextReserve='busy'},fail(){fail=true}};
}
test('social auth and successful callback precede gift claim; no claim during redirect',async()=>{const f=fixture();await assert.rejects(f.gift.signInSocial('anonymous'));assert.equal(f.calls.length,0);await f.gift.signInSocial('kakao');assert.equal(f.calls[0][1].provider,'kakao');assert.equal(f.calls[0][1].options.scopes,'profile_nickname');assert.equal(f.calls.filter(c=>c[0].endsWith('claim')).length,0);const r=await f.gift.completeOAuthCallback('synthetic-code');assert.equal(r.balance,100);assert.equal(f.calls[1][0],'exchange');assert.equal(f.calls[2][0],'sajudo_welcome_claim')});
test('repeat insert reuses same request; busy cannot be treated as accepted',async()=>{const f=fixture();const a=await f.gift.insertCoin(),b=await f.gift.insertCoin();assert.equal(a.requestId,b.requestId);f.busy();assert.equal((await f.gift.insertCoin()).state,'busy');});
test('result requires a reservation and distinct cards; trusted result read back',async()=>{const f=fixture();await assert.rejects(f.gift.finishThreeCards([{id:1},{id:2},{id:3}],'love','test'));await f.gift.insertCoin();await assert.rejects(f.gift.finishThreeCards([{id:1},{id:1},{id:3}],'love','test'));const r=await f.gift.finishThreeCards([{id:1},{id:2},{id:3}],'love','test');assert.equal(r.summary,'verified server result');assert.equal(f.calls.at(-1)[0],'sajudo_welcome_result');assert.equal(f.calls.at(-2)[0],'server-generate');});
test('generator failure does not pretend to deliver result; reservation remains releasable',async()=>{const f=fixture();await f.gift.insertCoin();f.fail();await assert.rejects(f.gift.finishThreeCards([{id:1},{id:2},{id:3}],'love','test'));assert.equal(f.calls.filter(c=>c[0].endsWith('result')).length,0);assert.equal((await f.gift.releaseCoin()).released,true);});

test('google uses fixed HTTPS callback, no unnecessary scopes',async()=>{const f=fixture();await f.gift.signInSocial('google');assert.equal(f.calls[0][1].options.redirectTo,'https://xn--hq1bt8vba426f.com/tarot/member-callback.html');assert.equal(f.calls[0][1].options.scopes,undefined);await assert.rejects(f.gift.completeOAuthCallback(''));});
