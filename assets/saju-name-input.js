/* 사주도사 2026-12-22: 이름과 태어난 지역 한글 우선. 운영체제 IME와 붙여넣기는 그대로, 영문 키보드 직접 입력만 두벌식으로 조합. */
(function(){
  'use strict';
  const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const finals=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const keys='qwertyuiopasdfghjklzxcvbnm';
  const jamo='ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ';
  const shifted={Q:'ㅃ',W:'ㅉ',E:'ㄸ',R:'ㄲ',T:'ㅆ',O:'ㅒ',P:'ㅖ'};
  const vowelPairs={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ'};
  const finalPairs={'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};
  const isV=c=>!!c&&vowels.includes(c);
  function compose(raw){
    const a=Array.from(raw,c=>shifted[c]||jamo[keys.indexOf(c.toLowerCase())]||c);
    let out='',i=0;
    while(i<a.length){
      const lead=a[i];
      if(initial.includes(lead)&&isV(a[i+1])){
        let v=a[i+1],f='';i+=2;
        if(vowelPairs[v+a[i]])v=vowelPairs[v+a[i++]];
        const f1=a[i],f2=a[i+1];
        if(f1&&finals.includes(f1)&&!isV(f2)){
          f=f1;i++;
          if(finalPairs[f1+f2]&&!isV(a[i+1])){f=finalPairs[f1+f2];i++;}
        }
        out+=String.fromCharCode(0xac00+(initial.indexOf(lead)*21+vowels.indexOf(v))*28+finals.indexOf(f));
      }else if(isV(lead)&&vowelPairs[lead+a[i+1]]){
        out+=vowelPairs[lead+a[i+1]];i+=2;
      }else{out+=lead;i++;}
    }return out;
  }
  function bind(field,toggle){
    if(!field||!toggle||field.dataset.nameInputReady)return;
    field.dataset.nameInputReady='1';
    field.lang='ko'; field.inputMode='text';
    let korean=true, composing=false, run=null;
    function reset(){run=null;}
    function render(prefix,raw,suffix){
      const value=compose(raw), full=prefix+value+suffix;
      if(full.length>field.maxLength&&field.maxLength>0){reset();return;}
      field.value=full;const caret=prefix.length+value.length;
      field.setSelectionRange(caret,caret);
      run={prefix,raw,suffix,full,caret};
      field.dispatchEvent(new Event('saju-hangul-input',{bubbles:true})); 
    }
    field.addEventListener('compositionstart',()=>{composing=true;reset();});
    field.addEventListener('compositionend',()=>{composing=false;reset();});
    field.addEventListener('blur',reset);
    field.addEventListener('keydown',e=>{
      if(!korean||composing||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Backspace'&&run&&field.value===run.full&&field.selectionStart===run.caret&&field.selectionEnd===run.caret){
        e.preventDefault();const raw=run.raw.slice(0,-1);render(run.prefix,raw,run.suffix);
        if(!raw)reset();
        return;
      }
      if(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End'||e.key==='Delete'||e.key==='Tab')reset();
    });
    field.addEventListener('input',e=>{
      if(!korean||composing||e.isComposing||e.inputType!=='insertText'||!e.data||!/^[A-Za-z]$/.test(e.data)){reset();return;}
      const end=field.selectionStart; if(end===null||end===0){reset();return;}
      const before=field.value.slice(0,end-1);const after=field.value.slice(end);
      if(run&&before===run.prefix+compose(run.raw)&&after===run.suffix&&end===run.caret+1)render(run.prefix,run.raw+e.data,run.suffix);
      else render(before,e.data,after);
    });
    toggle.addEventListener('click',()=>{
      korean=!korean;reset();field.lang=korean?'ko':'en';
      const label=({region:'지역',question:'고민',name:'이름'})[toggle.dataset.inputKind]||'이름';toggle.textContent=(korean?'영문 ':'한글 ')+label+' 입력';toggle.setAttribute('aria-pressed',korean?'false':'true');field.focus();
    });
  }
  function formatPhone(value){
    const raw=String(value||'');
    if(/^\s*\+/.test(raw))return raw;
    const digits=raw.replace(/\D/g,'');
    if(!/^01[016789]/.test(digits))return raw;
    const d=digits.slice(0,11);
    return [d.slice(0,3),d.slice(3,7),d.slice(7)].filter(Boolean).join('-');
  }
  function bindPhone(field){
    if(!field||field.dataset.phoneAutoReady)return;
    field.dataset.phoneAutoReady='1';
    function update(){
      const old=field.value, cursor=field.selectionStart;
      const next=formatPhone(old);
      if(next===old)return;
      const left=old.slice(0,cursor===null?old.length:cursor).replace(/\D/g,'').length;
      field.value=next;
      let index=0,digits=0;while(index<next.length&&digits<left){if(/\d/.test(next[index]))digits++;index++;}
      if(index<next.length&&next[index]==='-')index++;
      field.setSelectionRange(index,index);
    }
    field.addEventListener('input',update);
    field.addEventListener('beforeinput',e=>{
      if(e.inputType!=='deleteContentBackward'||!e.cancelable||field.selectionStart!==field.selectionEnd)return;
      const pos=field.selectionStart;if(pos<2||field.value[pos-1]!=='-')return;
      e.preventDefault();field.value=field.value.slice(0,pos-2)+field.value.slice(pos);field.setSelectionRange(pos-2,pos-2);update();
    });
  }
  if(typeof window!=='undefined')window.SajuHangulInput=Object.freeze({bind,compose});
  if(typeof document!=='undefined'){
    document.querySelectorAll('[data-name-language-switch]').forEach(b=>bind(document.getElementById(b.dataset.nameLanguageSwitch),b));
    bindPhone(document.getElementById('orderPhone'));
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={compose,formatPhone};
})();