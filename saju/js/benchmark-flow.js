(function(g){
  'use strict';
  var draftKey='sb_bench_draft_v1', receiptKey='sb_bench_receipt_v1', resultKey='sb_bench_result_v1', ttl=2*60*60*1000;
  function put(key,value){try{g.sessionStorage.setItem(key,JSON.stringify({at:Date.now(),value:value}));return true;}catch(_){return false;}}
  function read(key){try{var x=JSON.parse(g.sessionStorage.getItem(key));if(x&&Date.now()-x.at>=0&&Date.now()-x.at<ttl)return x.value;g.sessionStorage.removeItem(key);}catch(_){}return null;}
  function remove(key){try{g.sessionStorage.removeItem(key);}catch(_){}}
  function draft(){var x=read(draftKey);return x&&x.draft&&x.draft.input&&/^\d{4}-\d{2}-\d{2}$/.test(x.draft.input.date)?x:null;}
  function saveDraft(x){remove(receiptKey);remove(resultKey);return put(draftKey,x);}
  function saveReceipt(x){return !!draft()&&x&&x.testPay===true&&x.payment&&x.payment.method==='test'&&put(receiptKey,x);}
  function complete(){var d=draft(),r=read(receiptKey);
    if(!d||!r||r.testPay!==true||!r.payment||r.payment.method!=='test')return false;
    return put(resultKey,Object.assign({},d.draft,r,{input:d.draft.input,field:d.draft.field,sex:d.draft.sex}));}
  function firstReading(engine,d){
    var i=d.input,ymd=i.date.split('-').map(Number);
    var o=engine.compute({calendarType:i.cal==='solar'?'solar':'lunar',isLeapMonth:i.cal==='leap',
      year:ymd[0],month:ymd[1],day:ymd[2],birthTime:i.time,isTimeUnknown:!i.time,sex:d.sex});
    if(!o||!o.ok)return {ok:false,message:o&&o.message||'날짜를 확인해 주세요.'};
    var k=o.dayStemElement, m={
      '목':['새 길을 찾는 힘','계획 하나를 골라 첫걸음만 작게 시작해 보세요.'],
      '화':['정성을 밖으로 전하는 힘','고마운 사람 한 분에게 구체적인 말 한마디를 건네 보세요.'],
      '토':['흩어진 일을 붙잡는 힘','내일도 쓸 수 있도록 오늘 한 일을 한 줄로 적어 보세요.'],
      '금':['기준을 세우고 정리하는 힘','해야 할 일과 미뤄도 되는 일을 하나씩 나눠 보세요.'],
      '수':['흐름을 살피고 적응하는 힘','바로 결정하기 전에 선택지 두 개를 한 줄씩 적어 보세요.']
    };
    if(o.boundary&&o.boundary.uncertain)return {ok:true,boundary:true,title:'절기나 날짜의 경계에 가까워요',tip:'태어난 시각을 확인하면 풀이를 좁힐 수 있어요.',element:null};
    return {ok:true,title:m[k]?m[k][0]:'나의 사주 한마디',tip:m[k]?m[k][1]:'오늘 할 일을 한 가지 골라 보세요.',element:k||null};
  }
  g.SBBench={draft:draft,saveDraft:saveDraft,saveReceipt:saveReceipt,complete:complete,result:function(){return read(resultKey);},saveResult:function(x){return put(resultKey,x);},firstReading:firstReading};
})(typeof window!=='undefined'?window:globalThis);
