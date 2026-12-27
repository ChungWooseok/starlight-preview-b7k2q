/* 2026-12-28 클로드 — 타로 긴 풀이를 '정 많은 할매' 말투로 바꿔요. 따옴표 안의 말은 그대로 둡니다. */
(function(){
'use strict';
const BASE=0xAC00,final=ch=>(ch.charCodeAt(0)-BASE)%28,isH=ch=>ch>='가'&&ch<='힣';
const setFinal=(ch,f)=>String.fromCharCode(ch.charCodeAt(0)-final(ch)+f);
/* 끝말: [찾을 것, 바꿀 것] — 앞에서부터 처음 맞는 하나만 써요. */
const rules=[
  [/녹이 습니다$/,'녹이 슨단다'],
  [/주무세요$/,'자렴'],[/만드세요$/,'만들렴'],[/드세요$/,'들렴'],[/거세요$/,'걸렴'],[/여세요$/,'열렴'],[/파세요$/,'팔렴'],[/아세요$/,'알렴'],[/푸세요$/,'풀렴'],[/계세요$/,'있으렴'],
  [/어떠세요$/,'어떠니'],[/으세요\?$/,'니?'],[/세요$/,'렴'],
  [/무엇인가요$/,'무엇이니'],[/인가요$/,'이니'],[/한가요$/,'하니'],[/은가요$/,'은가'],[/런가요$/,'런가'],[/가요\?$/,'가?'],[/나요\?$/,'니?'],[/까요$/,'까'],
  [/지요$/,'지'],[/죠$/,'지'],[/네요$/,'네'],[/군요$/,'구나'],[/(데|게|고|니까|처럼|함께|없이|으로|부터|나만)요$/,'$1'],
  [/아니에요$/,'아니란다'],[/이에요\?$/,'이니?'],[/예요\?$/,'니?'],[/이에요$/,'이란다'],[/예요$/,'란다'],
  [/아닙니다$/,'아니란다'],
  [/(보|쓰|모|놓|쌓|섞|붙|줄|높|기울|움직|먹|녹|묶|꼬|트|조)입니다$/,'$1인단다'],[/않습니다$/,'않아'],
  [/있어요$/,'있단다'],[/없어요$/,'없단다'],[/좋아요$/,'좋단다'],[/돼요$/,'된단다']
];
const adjStem=/(좋|같|많|낫|작|높|깊|짧|얕|괜찮|싫|적|옳|늦|넓|좁|밝|맑|렇)$/;
const adjB=/(필요|중요|편|편안|안전|든든|충분|솔직|당연|분명|특별|소중|건강|따뜻|행복|유리|적당|비슷|든든|단단|공평|정직|크|예쁘|기쁘|아프|바쁘|다르|빠르|느리|흐리|희|귀하|흔하|드물|정확|깔끔|막막|조용|강|선명|가득|만)$/;
function formal(s){
  if(s.endsWith('습니다')){
    const stem=s.slice(0,-3),last=stem.slice(-1);
    if(!isH(last))return s;
    return stem+((final(last)===20||(final(last)===17&&!/(입|잡|뽑|씹|접|업)$/.test(stem))||/[있없]$/.test(stem)||adjStem.test(stem))?'단다':'는단다');
  }
  if(s.endsWith('니다')){
    const head=s.slice(0,-2),last=head.slice(-1);
    if(!isH(last)||final(last)!==17)return s;            /* ㅂ 받침이 아니면 그대로 */
    const open=head.slice(0,-1)+setFinal(last,0);
    if(open.endsWith('하')&&adjB.test(open.slice(0,-1)))return open+'단다';
    if(adjB.test(open))return open+'단다';
    return head.slice(0,-1)+setFinal(last,4)+'단다';       /* 된단다·한단다 */
  }
  return s;
}
function ending(s){
  /* 이름말 + 입니다 */
  if(s.endsWith('입니다')&&!/(아닙|보입|쓰입|모입|놓입|쌓입|섞입|붙입|줄입|높입|기울입|움직입|먹입|녹입|묶입|꼬입|트입|조입)니다$/.test(s)){const h=s.slice(0,-3),c=h.slice(-1);if(isH(c))return h+(final(c)?'이란다':'란다');}
  for(const [from,to] of rules)if(from.test(s))return s.replace(from,to);
  if(s.endsWith('니다'))return formal(s);
  if(s.endsWith('요')&&!/(필|중|개|주|수)요$/.test(s))return s.slice(0,-1);
  if(s.endsWith('요?')&&!/(필|중|개|주|수)요\?$/.test(s))return s.slice(0,-2)+'?';
  return s;
}
/* 문장 끝(마침표·물음표·느낌표·글 끝) 앞의 말만 바꿔요. */
function speak(text){
  return String(text).replace(/당신에게/g,'너에게').replace(/당신의/g,'네').replace(/당신은/g,'너는').replace(/당신이/g,'네가').split(/("[^"]*"|“[^”]*”|‘[^’]*’)/).map((part,i,all)=>{
    if(i%2)return part;
    const atEnd=i===all.length-1;
    return part.replace(/([가-힣][^.?!\n]*?)(?=([.?!~]|\)|$))/g,(m,body,mark,off,str)=>{
      if(mark===''&&!atEnd&&off+m.length>=str.length)return m;
      if(mark==='?'){const q=ending(body+'?');return q.endsWith('?')?q.slice(0,-1):ending(body);}
      return ending(body);
    });
  }).join('');
}
window.StarlightHalmae=speak;
})();
