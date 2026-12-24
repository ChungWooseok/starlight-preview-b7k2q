(() => {
  const bank=JSON.parse(document.getElementById('sound-bank')?.textContent||'null')?.[0] || window.starHomeBank;
  const key='star-home-tone';
  let ctx,source,leaving=false;
  function audio(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ctx||ctx.state==='closed')ctx=new AC();
    return ctx;
  }
  // 브라우저가 재생을 제한할 때 첫 사용자 입력에서 홈 버튼의 오디오도 준비한다.
  function prime(event){
    if(!event.isTrusted)return;
    try{
      const ac=audio();
      if(ac && ac.state!=='running')ac.resume().catch(()=>{});
    }catch{}
  }
  for(const name of ['pointerdown','click','keydown']){
    document.addEventListener(name,prime,{capture:true,once:true,passive:true});
  }
  function play(kind,offset=0){
    try{
      const ac=audio();
      if(!ac || !bank)return;
      if(ac.state!=='running'){
        if(kind==='hover'&&!navigator.userActivation?.hasBeenActive)return;
        ac.resume().catch(()=>{});
      }
      const bytes=Uint8Array.from(atob(bank[kind].split(',')[1]),c=>c.charCodeAt(0));
      const view=new DataView(bytes.buffer);
      const buf=ac.createBuffer(1,view.getUint32(40,true)/2,view.getUint32(24,true));
      const samples=buf.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(44+i*2,true)/32768;
      if(offset>=buf.duration)return;
      source?.stop();
      source=ac.createBufferSource();source.buffer=buf;const quiet=ac.createGain();quiet.gain.value=kind==='flip'?.235:.3;source.connect(quiet).connect(ac.destination);source.start(0,offset);
    }catch{}
  }
  function stepMuted(){
    try{return localStorage.getItem('sbMute')==='1'}catch{return false}
  }
  document.querySelectorAll('#stepper button[data-help]').forEach(button=>{
    button.addEventListener('click',()=>{if(!stepMuted())play('flip')});
  });
  const controls='button,a[href],[role="button"],input:is([type=button],[type=submit],[type=reset],[type=image]),.fp-btn,label.chip,label.fp-item,label.check:not(.off),label.opt,.btn,.kf-btn,.nav-pick';
  document.addEventListener('pointerover',e=>{
    if(leaving||e.pointerType!=='mouse')return;
    const button=e.target.closest(controls);
    if(button?.matches('#stepper button[data-help]')&&stepMuted())return;
    if(button&&!button.contains(e.relatedTarget))play('hover');
  },true);
  document.querySelectorAll('a.star-home').forEach(a=>{
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      if(leaving)return;
      leaving=true;a.classList.add('home-pressed');
      play('flip');
      setTimeout(()=>{
        try{sessionStorage.setItem(key,String(Date.now()))}catch{}
        location.assign(a.href);
      },450);
    });
  });
  if(document.getElementById('starlight-main')){
    try{
      const elapsed=Date.now()-Number(sessionStorage.getItem(key));sessionStorage.removeItem(key);
      if(elapsed>=0&&elapsed<1500)play('flip',.45+elapsed/1000);
    }catch{}
  }
  window.addEventListener('pageshow',()=>{leaving=false;document.querySelectorAll('.home-pressed').forEach(a=>a.classList.remove('home-pressed'))});
})();
