/* 2026-12-28 클로드 — 오늘의 운세 타로 긴 풀이 틀. 카드 글은 daily-long-*.js 에 있어요.
   글이 없는 카드는 원래 풀이가 그대로 나옵니다. */
(function(){
'use strict';
const data=window.StarlightLongData||(window.StarlightLongData={});
/* 덧붙임 글(daily-more-*.js)을 항목별로 이어 붙여요. */
(window.StarlightMore||[]).forEach(pack=>{for(const k in pack){const c=data[k],m=pack[k];if(!c||m.length!==22||c.more)continue;c.more=1;
  const join=(list,from)=>list.map((v,i)=>m[from+i]?v+' '+m[from+i]:v);
  c.deep=c.deep.concat(m.slice(0,2));c.mind=c.mind.concat(m[2]);c.day=join(c.day,3);c.love=join(c.love,6);c.work=join(c.work,10);c.money=join(c.money,13);c.biz=join(c.biz,16);c.body=join(c.body,18);c.when=c.when.concat(m.slice(20,22));}});
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const para=text=>el('p',text,'daily-chunk');
function sections(c){
  const p=(window.StarlightPlus||{})[Object.keys(data).find(k=>data[k]===c)];
  return [
    ['카드를 더 깊이 보면',c.deep],
    ['지금 마음의 자리',c.mind],
    ['오늘 하루의 흐름',['아침 · '+c.day[0],'낮 · '+c.day[1],'저녁 · '+c.day[2]]],
    ['사랑과 사람 관계',[c.love[0],'마음에 둔 사람이 있다면 — '+c.love[1],'함께하는 사람이 있다면 — '+c.love[2],'새 인연을 기다린다면 — '+c.love[3]]],
    ['일과 공부',['일 — '+c.work[0],c.work[1],'공부 — '+c.work[2]]],
    ['돈',c.money],
    ['사업과 활동',c.biz],
    ['몸과 쉼',c.body],
    ['조심할 두 가지',['첫째, '+c.care[0],'둘째, '+c.care[1]]],
    ['이런 상황이라면',c.when],
    ['늘 하던 것 · 오늘은 이렇게',c.swap],
    ['이번 주까지 이어 보면',c.week],
    ['오늘 해 볼 작은 행동 3가지',c.act.map((a,i)=>(i+1)+'. '+a)],
    ['내게 묻는 질문',c.ask.map(q=>'· '+q)],
    ['이런 하루가 될 수 있어요',p&&p.slice(0,2)],
    ['이렇게 말해 보세요',p&&p.slice(2,5)],
    ['마음속 물음에 답해요',p&&p.slice(5,8)],
    ['한 달 뒤를 그려 보면',p&&p.slice(8,10)],
    ['오늘의 마지막 한마디',[c.end,c.saju,'이 풀이는 AI가 쓴 참고용 글이며, 결정은 본인의 판단으로 해 주세요.']]
  ].filter(x=>x[1]);
}
function fill(ix,reversed){
  const c=data[ix],detail=document.getElementById('daily-detail'),domains=document.getElementById('daily-domains');
  if(!c||!detail||!domains)return false;
  detail.replaceChildren(...(reversed?[c.rev]:[]).concat(c.card).map(x=>para(x.replace(/\*\*/g,''))));
  domains.replaceChildren(...sections(c).map(([title,list],i)=>{
    const s=el('section'),h=el('h3',title);h.id='daily-long-'+i;s.setAttribute('aria-labelledby',h.id);
    s.append(h,...list.map(x=>para(x.replace(/\*\*/g,''))));return s;
  }));
  const action=document.getElementById('daily-action');
  if(action)action.textContent=c.one;
  return true;
}
window.StarlightLong=Object.freeze({fill,sections,has:ix=>!!data[ix]});
})();
