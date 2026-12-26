/* 2026-12-26 다트 제작 · 두 사람의 명식 비교 (전통 명리학의 상징적 해석)
   점수·사실 추정 없이, 확정 가능한 기둥과 오행의 관계만 비교한다. */
(function(root){
'use strict';
const GENERATES={목:'화',화:'토',토:'금',금:'수',수:'목'};
const CONTROLS={목:'토',화:'금',토:'수',금:'목',수:'화'};
const STEM_UNIONS=['갑기','을경','병신','정임','무계'];
const BRANCH_UNIONS=['자축','인해','묘술','진유','사신','오미'];
const BRANCH_CLASHES=['자오','축미','인신','묘유','진술','사해'];
const ELEMENTS=['목','화','토','금','수'];
const SYMS={목:'나무',화:'불',토:'흙',금:'쇠',수:'물'};
const ELEMENT_ADVICE={목:'일정을 미리 함께 정하는 대화',화:'감정을 곧바로 표현하되 충분히 들어 주는 대화',토:'생활 약속과 책임을 나누는 대화',금:'서로의 기준과 경계를 조율하는 대화',수:'생각할 시간과 각자의 속도를 존중하는 대화'};
function pairIn(list,a,b){return a&&b&&list.some(p=>p===a+b||p===b+a);}
function stemLink(a,b){
  const x=a.dayStemElement,y=b.dayStemElement, aStem=a.dayStem,bStem=b.dayStem;
  const union=pairIn(STEM_UNIONS,aStem,bStem);
  let kind,detail,advice;
  if(x===y){kind='같은 오행 · 비화';detail='전통 오행에서는 같은 성질이 서로 부각되는 관계입니다. 비슷한 방식에 공감할 여지가 있지만, 늘 같은 답을 원하는 것은 아닙니다.';advice='의견이 같을 때도 누가 언제 무엇을 맡는지 나누어 보세요.';}
  else if(GENERATES[x]===y || GENERATES[y]===x){
    const from=GENERATES[x]===y?'첫째 사람':'둘째 사람', to=GENERATES[x]===y?'둘째 사람':'첫째 사람';
    kind='오행의 상생';detail=from+'의 일간 오행이 '+to+'의 일간 오행을 생하는 관계입니다. 전통 명리에서는 서로의 기운을 이어 주는 상징으로 해석하지만 실제 배려가 자동으로 생기는 것은 아닙니다.';advice='도움을 주고받는 일이 한쪽 몫이 되지 않도록, 시간과 마음을 서로 챙기는 약속을 만들어 보세요.';
  }else if(CONTROLS[x]===y || CONTROLS[y]===x){
    const from=CONTROLS[x]===y?'첫째 사람':'둘째 사람', to=CONTROLS[x]===y?'둘째 사람':'첫째 사람';
    kind='오행의 상극';detail=from+'의 일간 오행이 '+to+'의 일간 오행을 극하는 관계입니다. 전통 명리에서는 서로 다듬고 조절하는 상징으로 읽습니다. 좋고 나쁨을 정하는 판정이 아닙니다.';advice='서로를 고치려 하기보다 바꾸어도 좋은 부분과 지켜야 할 부분을 말로 정해 보세요.';
  }else {kind='확인 유보';detail='일간 오행 관계를 확정하지 못했습니다.';advice='서로의 현재 생각을 먼저 확인하세요.';}
  return {kind,detail,advice,union,unionText:union?'두 일간은 천간합 짝에 해당합니다. 전통적으로 서로 연결되는 상징이나, 실제 합의나 결혼 여부를 뜻하지는 않습니다.':'두 일간 자체의 천간합 짝은 아닙니다. 이것만으로 관계의 좋고 나쁨을 판단하지 않습니다.',tenA:root.SajuEngine.tenGod(aStem,bStem),tenB:root.SajuEngine.tenGod(bStem,aStem)};
}
function branchLink(a,b){
  if(!a||!b)return {kind:'확인 유보',detail:'기둥 하나가 확정되지 않아 이 항목의 비교를 유보합니다.'};
  if(pairIn(BRANCH_UNIONS,a,b))return {kind:'육합',detail:'전통 지지 관계에서 서로 어울리는 짝으로 봅니다. 실제로는 서로의 약속과 신뢰가 관계를 만듭니다.'};
  if(pairIn(BRANCH_CLASHES,a,b))return {kind:'충',detail:'전통 지지 관계에서 서로 마주 보는 짝으로 봅니다. 변화와 의견 차이를 조율하는 주제로 참고할 수 있으며 이별이나 불화를 뜻하지 않습니다.'};
  if(a===b)return {kind:'같은 지지',detail:'두 사람이 같은 지지를 공유합니다. 공통점을 생각해 보는 단서이지 같은 성격이라는 뜻은 아닙니다.'};
  return {kind:'직접 육합·충 없음',detail:'이 두 지지만으로는 육합이나 충에 해당하지 않습니다. 다른 기둥의 영향이나 실제 관계를 따로 살펴야 합니다.'};
}
function compare(a,b){
  if(!a||!b||!a.ok||!b.ok)return {ok:false,message:'두 사람의 출생 정보를 먼저 확인해 주세요.'};
  const links=['year','month','day','hour'].map(key=>{const p=a.pillars[key],q=b.pillars[key];return {key,a:p,b:q,...branchLink(p&&p[1],q&&q[1])};});
  const tally=ELEMENTS.map(e=>({element:e,a:a.elements.counts[e]||0,b:b.elements.counts[e]||0}));
  const peak=x=>ELEMENTS.filter(e=>x.elements.counts[e]===Math.max(...ELEMENTS.map(k=>x.elements.counts[k])));
  const pa=peak(a),pb=peak(b);
  const overlap=pa.filter(e=>pb.includes(e));
  const stem=stemLink(a,b);
  const day=links.find(k=>k.key==='day');
  return {ok:true,stem,links,tally,pa,pb,overlap,day,
    shared:overlap.length?'두 원국에서 가장 많이 보이는 오행 중 '+overlap.join('·')+'이 겹칩니다. 공통의 생활 기준을 찾는 대화부터 시작할 수 있습니다.':'두 원국에서 가장 많이 보이는 오행이 서로 다릅니다. 이를 우열로 보지 말고 각자가 중요하게 여기는 생활 기준을 확인하는 계기로 삼으세요.',
    adviceA:'첫째 사람의 일간은 '+a.dayStem+'('+a.dayStemElement+'·'+SYMS[a.dayStemElement]+')입니다. '+ELEMENT_ADVICE[a.dayStemElement]+'를 참고해 보세요.',
    adviceB:'둘째 사람의 일간은 '+b.dayStem+'('+b.dayStemElement+'·'+SYMS[b.dayStemElement]+')입니다. '+ELEMENT_ADVICE[b.dayStemElement]+'를 참고해 보세요.',
    partial:!a.pillars.hour||!b.pillars.hour||!a.pillarsConfirmed||!b.pillarsConfirmed};
}
root.SajuCouple={compare,branchLink,stemLink};
})(typeof window!=='undefined'?window:globalThis);
