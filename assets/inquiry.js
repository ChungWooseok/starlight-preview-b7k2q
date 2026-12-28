/* 2026-12-29 클로드: 1:1 문의 접수·답변 확인. 저장은 Supabase 함수(inquiry_submit / inquiry_lookup). */
(()=>{'use strict';
const $=id=>document.getElementById(id), MAIL='tonghapbiz@gmail.com', SAVE='sajudosa-inquiry-v1';
const base=String(window.SAJU_CONFIG?.apiBase||'').replace(/\/+$/,''), key=String(window.SAJU_MEMBER?.anonKey||'').trim();
const say=(el,text)=>{el.hidden=false;el.textContent=text;};
async function rpc(name,body){
  try{
    const r=await fetch(base+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});
    return {status:r.status,ok:r.ok,data:await r.json().catch(()=>null)};
  }catch{return {status:0,ok:false,data:null};}
}
const readFile=file=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(file);});
$('f').addEventListener('submit',async e=>{
  e.preventDefault();
  const v={order:$('order').value.trim(),name:$('name').value.trim(),phone:$('phone').value.replace(/\D/g,''),email:$('email').value.trim(),title:$('title').value.trim(),body:$('body').value.trim()};
  const file=$('file').files[0], st=$('st');$('mailto').hidden=true;
  const miss=!v.name?['name','이름을 적어 주세요.']:!/^01\d{8,9}$/.test(v.phone)?['phone','휴대폰번호를 확인해 주세요.']:v.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)?['email','이메일 형식을 확인해 주세요.']:!v.title?['title','제목을 적어 주세요.']:!v.body?['body','내용을 적어 주세요.']:null;
  if(miss){say(st,miss[1]);$(miss[0]).focus();return;}
  if(file&&(file.size>5*1024*1024||!/\.(jpe?g|png|webp|gif|pdf|txt)$/i.test(file.name))){say(st,'첨부파일은 JPG, PNG, WEBP, GIF, PDF, TXT · 5MB까지입니다.');return;}
  $('send').disabled=true;say(st,'보내는 중입니다.');
  const r=await rpc('inquiry_submit',{p_order:v.order,p_name:v.name,p_phone:v.phone,p_email:v.email,p_title:v.title,p_body:v.body,p_file_name:file?file.name:'',p_file_data:file?await readFile(file):''});
  $('send').disabled=false;
  if(r.ok&&typeof r.data==='string'){
    try{localStorage.setItem(SAVE,JSON.stringify({phone:v.phone,code:r.data}));}catch{}
    $('code').textContent=r.data;$('f').reset();st.hidden=true;location.hash='done';return;
  }
  if(r.data?.message==='too_many'){say(st,'짧은 시간에 문의가 많이 들어왔습니다. 잠시 뒤 다시 보내 주세요.');return;}
  say(st,'지금은 화면에서 접수되지 않습니다. 아래 버튼으로 메일을 보내 주세요.'+(file?'\n첨부파일은 메일에 직접 붙여 주세요.':''));
  const a=$('mailto');a.hidden=false;
  a.href='mailto:'+MAIL+'?subject='+encodeURIComponent('[사주도사 문의] '+v.title)+'&body='+encodeURIComponent(['주문번호: '+(v.order||'없음'),'이름: '+v.name,'휴대폰: '+v.phone,'',v.body].join('\n'));
});
async function lookup(){
  const phone=$('qphone').value.replace(/\D/g,''), code=$('qcode').value.trim().toUpperCase(), st=$('qst'), list=$('list');
  list.replaceChildren();
  if(!phone||!code){say(st,'휴대폰번호와 접수번호를 적어 주세요.');return;}
  say(st,'확인하는 중입니다.');
  const r=await rpc('inquiry_lookup',{p_phone:phone,p_code:code});
  if(!r.ok||!Array.isArray(r.data)){say(st,'지금은 확인할 수 없습니다. '+MAIL+' 로 문의해 주세요.');return;}
  if(!r.data.length){say(st,'맞는 문의가 없습니다. 번호를 다시 확인해 주세요.');return;}
  st.hidden=true;
  r.data.forEach(x=>{
    const card=document.createElement('article');card.className='panel item';
    const add=(tag,text,parent=card)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;};
    add('h3',x.title);add('p',new Date(x.created_at).toLocaleString('ko-KR'));add('p',x.body);
    const a=add('div','');a.className='answer';
    add('h3',x.answer?'답변':'답변 준비 중입니다',a);if(x.answer)add('p',x.answer,a);
    list.append(card);
  });
}
$('q').addEventListener('submit',e=>{e.preventDefault();lookup();});
function view(){
  const h=location.hash.slice(1), now=h==='check'?'check':h==='done'&&$('code').textContent?'done':'write';
  ['write','done','check'].forEach(n=>{$(n+'View').hidden=n!==now;});
  if(now==='check'){
    let saved=null;try{saved=JSON.parse(localStorage.getItem(SAVE)||'null');}catch{}
    if(saved&&!$('qcode').value){$('qphone').value=saved.phone;$('qcode').value=saved.code;lookup();}
  }
  scrollTo(0,0);
}
addEventListener('hashchange',view);view();
})();
