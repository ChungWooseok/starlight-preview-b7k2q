/* 2026-12-26 다트 제작 · 개인정보는 현재 브라우저 메모리에서만 사용 */
(function(){
'use strict';
const el=id=>document.getElementById(id);
const form=el('coupleForm'), template=el('person-template'), result=el('result'), errors=el('errors');
const engine=window.SajuEngine, places=window.SajuPlaces, compare=window.SajuCouple;
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;}
function set(id,text){el(id).textContent=text;}
const labels=['첫째 사람 (나)','둘째 사람 (상대)'];
const people=labels.map((title,index)=>{
 const fragment=template.content.cloneNode(true), box=fragment.querySelector('.person');
 const q=cls=>box.querySelector('.'+cls);
 const field={box,title,q};
 q('person-title').textContent=title;
 ['solar','lunar'].forEach(x=>q(x).name='calendar'+index);
 ['male','female'].forEach(x=>q(x).name='sex'+index);
 q('year').max=String(Math.min(new Date().getFullYear(),engine.range.to-1));
 q('year').min=String(engine.range.from+1);
 const syncCal=()=>{q('leap-row').hidden=!q('lunar').checked;if(!q('lunar').checked)q('leap').checked=false;q('day').max=q('lunar').checked?'30':'31';};
 q('solar').addEventListener('change',syncCal);q('lunar').addEventListener('change',syncCal);
 const syncTime=()=>{['hour','minute'].forEach(x=>{q(x).disabled=q('unknown').checked;q(x).required=!q('unknown').checked;});};
 q('unknown').addEventListener('change',syncTime);
 const syncPlace=()=>{q('place').disabled=q('abroad').checked;q('place').required=!q('abroad').checked;if(q('abroad').checked){q('place-preview').textContent='외국 출생은 입력 시각 그대로 계산합니다.';return;}
  const val=q('place').value.trim(), hit=val&&places.lookup(val);q('place-preview').textContent=hit?'확인한 지역: '+hit.name:val?'찾을 수 없는 지역입니다. 시·도 또는 시·군·구 명칭을 확인해 주세요.':'';};
 q('abroad').addEventListener('change',syncPlace);q('place').addEventListener('input',syncPlace);
 el('people').append(fragment);syncCal();syncTime();syncPlace();
 return field;
});
places.list.forEach(p=>{let o=node('option');o.value=p.name;el('places').append(o);});
function fieldError(person,field,message){return {message:person.title+': '+message,focus:person.q(field)};}
function read(person){
 const q=person.q;
 function num(k){const v=q(k).value;return v.trim()===''?NaN:Number(v);}
 function int(n,min,max){return Number.isInteger(n)&&n>=min&&n<=max;}
 const y=num('year'),m=num('month'),d=num('day'),h=num('hour'),min=num('minute');
 const lunar=q('lunar').checked, unknown=q('unknown').checked, sex=q('male').checked?'male':q('female').checked?'female':'';
 const place=q('abroad').checked?places.ABROAD:q('place').value.trim();
 if(!int(y,+q('year').min,+q('year').max))return fieldError(person,'year','태어난 해를 확인해 주세요.');
 if(!int(m,1,12))return fieldError(person,'month','태어난 달을 확인해 주세요.');
 if(!int(d,1,lunar?30:31))return fieldError(person,'day','태어난 날을 확인해 주세요.');
 if(!unknown&&!int(h,0,23))return fieldError(person,'hour','태어난 시각을 0~23시로 적거나 모름에 체크해 주세요.');
 if(!unknown&&!int(min,0,59))return fieldError(person,'minute','태어난 분을 0~59분으로 적어 주세요.');
 if(!sex)return fieldError(person,'male','성별을 선택해 주세요.');
 if(place!==places.ABROAD&&(!place||!places.lookup(place)))return fieldError(person,'place','태어난 지역을 확인해 주세요.');
 const pad=n=>String(n).padStart(2,'0');
 const input={calendarType:lunar?'lunar':'solar',year:y,month:m,day:d,isLeapMonth:lunar&&q('leap').checked,isTimeUnknown:unknown,birthTime:unknown?null:pad(h)+':'+pad(min),sex};
 const birth=places.compute(engine,input,place);
 if(!birth.ok)return fieldError(person,'day',birth.message||'출생 정보를 다시 확인해 주세요.');
 const today=new Date(), current=String(today.getFullYear())+'-'+pad(today.getMonth()+1)+'-'+pad(today.getDate());
 if(birth.solar>current)return fieldError(person,'day','미래의 날짜는 넣을 수 없어요.');
 return {birth,alias:q('alias').value.trim()||person.title,place,original:{calendar:lunar?'음력':'양력',leap:input.isLeapMonth,date:y+'-'+pad(m)+'-'+pad(d),time:input.birthTime||'모름'}};
}
const pillars=[['year','년주'],['month','월주'],['day','일주'],['hour','시주']];
function chart(person,displayTitle){
 const c=node('article',undefined,'card'), b=person.birth;
 c.append(node('h3',displayTitle+' · '+person.alias),node('p',person.original.calendar+' '+person.original.date+(person.original.leap?' (윤달)':'')+' · '+person.original.time));
 if(b.lunar)c.append(node('p','양력 '+b.solar+' / 음력 '+b.lunar.date+(b.lunar.leap?' (윤달)':'')));
 if(b.place&&!b.place.abroad)c.append(node('p','출생지: '+b.place.name+' · 기입 시간 '+b.place.from+' → 계산 시간 '+(b.place.day||'')+b.place.time+(b.place.summer?' (서머타임 포함)':'')+(b.place.changed.length?' · '+b.place.changed.join('·')+' 보정':''),'highlight'));
 else c.append(node('p',person.place===places.ABROAD?'외국 출생 · 기입 시각 그대로 계산':('출생지: '+(places.lookup(person.place)?.name||'확인 필요')+' · 출생시각 미상, 시차 및 시주 계산 유보'),'highlight'));
 const table=node('table'),head=node('thead'),row=node('tr'),body=node('tbody'),vals=node('tr');
 pillars.forEach(([k,t])=>{const th=node('th',t);th.scope='col';row.append(th);vals.append(node('td',b.pillars[k]||'미확정'));});
 head.append(row);body.append(vals);table.append(head,body);c.append(table,node('p','일간: '+b.dayStem+' · '+b.dayStemElement+'('+b.dayStemYinYang+')'));
 b.notes.forEach(n=>c.append(node('p',n.text,'notice')));
 if(b.input.isTimeUnknown)c.append(node('p','출생시각을 알 수 없어 시주는 비워 두었습니다.','notice'));
 return c;
}
function render(a,b,report){
 const charts=el('charts');charts.replaceChildren(chart(a,'첫째 명식'),chart(b,'둘째 명식'));
 set('stemKind',a.birth.dayStem+'·'+b.birth.dayStem+' — '+report.stem.kind);
 set('stemText',report.stem.detail);set('unionText',report.stem.unionText);
 set('godText','서로의 일간을 기준으로 보는 십성: 첫째 → 둘째 '+(report.stem.tenA||'미확정')+', 둘째 → 첫째 '+(report.stem.tenB||'미확정')+'. 이 명칭은 전통 명리의 관계 분류이지 상대의 감정이나 성격 판정이 아닙니다.');
 const links=el('links');links.replaceChildren();report.links.forEach(link=>{const wrap=node('div',undefined,'link-row'),label=pillars.find(p=>p[0]===link.key)[1];wrap.append(node('b',label+' · '+(link.a?link.a[1]:'미확정')+' / '+(link.b?link.b[1]:'미확정')+' — '+link.kind),node('p',link.detail));links.append(wrap);});
 const elements=el('elements');elements.replaceChildren();
 report.tally.forEach(item=>{let row=node('tr'),th=node('th',item.element);th.scope='row';row.append(th,node('td',String(item.a)),node('td',String(item.b)));elements.append(row);});
 set('shared',report.shared+' ('+a.birth.elements.total+'자 / '+b.birth.elements.total+'자 기준)');set('adviceA',report.adviceA);set('adviceB',report.adviceB);set('adviceBoth',report.stem.advice);el('partial').hidden=!report.partial;
 result.hidden=false;el('resultTitle').focus({preventScroll:true});result.scrollIntoView({block:'start',behavior:'auto'});
}
form.addEventListener('submit',e=>{
 e.preventDefault();result.hidden=true;errors.hidden=true;
 const a=read(people[0]);const b=read(people[1]);const err=a.message?a:b.message?b:!el('consent').checked?{message:'상대방의 정보 이용 동의 여부를 확인해 주세요.',focus:el('consent')}:null;
 if(err){errors.textContent=err.message;errors.hidden=false;err.focus.focus();errors.scrollIntoView({block:'center',behavior:'auto'});return;}
 const report=compare.compare(a.birth,b.birth);if(!report.ok){errors.textContent=report.message;errors.hidden=false;errors.focus();return;}
 render(a,b,report);
});
form.addEventListener('input',()=>{result.hidden=true;errors.hidden=true;});
el('edit').addEventListener('click',()=>{result.hidden=true;form.scrollIntoView({block:'start',behavior:'auto'});people[0].q('alias').focus();});
})();
