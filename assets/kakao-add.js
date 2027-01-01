/* 2026-12-31 Claude · 카카오 채널 추가 버튼 (첫 화면, 타로 결과 아래)
   2027-01-02 우석님: 유리 단추는 짝퉁 같다 → 카카오가 나눠 주는 공식 단추 그림을 고치지 않고 그대로 쓴다.
   그림 주소는 카카오 JavaScript SDK의 createAddChannelButton(large, yellow)이 쓰는 것과 같다. */
(()=>{'use strict';
if(document.getElementById('kkoAdd'))return;
const box=document.createElement('div'),a=document.createElement('a'),img=document.createElement('img'),p=document.createElement('p');
box.id='kkoAdd';a.id='kkoBtn';a.href='https://pf.kakao.com/_xeRbkX';a.target='_blank';a.rel='noopener';
/* 타로 화면은 단추를 모두 파란 유리로 칠하므로, 이 단추의 모양은 직접 못 박는다 */
const pin=(n,o)=>{for(const k in o)n.style.setProperty(k,o[k],'important')};
pin(box,{display:'block',margin:'26px auto 28px','text-align':'center'});
pin(a,{display:'inline-block',width:'auto','min-width':'0','min-height':'0',margin:'0',padding:'0',border:'0','border-radius':'12px',overflow:'hidden',background:'#FEE500','box-shadow':'none','text-shadow':'none',filter:'none',color:'#000','-webkit-text-fill-color':'#000','font':'700 24px/90px Pretendard,"Malgun Gothic",sans-serif','text-decoration':'none','vertical-align':'top'});
img.alt='카카오톡 채널 추가';img.width=228;img.height=90;
pin(img,{display:'block',width:'228px',height:'90px',margin:'0',border:'0','border-radius':'0',filter:'none','box-shadow':'none'});
img.onerror=()=>{img.remove();a.textContent='카카오톡 채널 추가';pin(a,{padding:'0 28px'})};
img.src='https://developers.kakao.com/assets/img/about/logos/channel/friendadd_large_yellow_rect_3X.png';
p.textContent='새해 소식을 카카오톡으로 받아 보세요';
pin(p,{margin:'10px 0 0',color:'#fff','-webkit-text-fill-color':'#fff',font:'700 17px/1.4 Pretendard,"Malgun Gothic",sans-serif','text-align':'center'});
a.append(img);box.append(a,p);
const result=document.getElementById('result');
if(result){result.append(box);return;}
const today=document.querySelector('a[href*="today=1"]');
if(!today)return;
today.after(box);
})();
