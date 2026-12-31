/* 2026-12-31 Claude 제작 · 영상·광고별 조회·클릭 (promo-stats.json) */
(()=>{'use strict';
const panel=document.getElementById('channel-panel');if(!panel)return;
const make=(tag,text,css)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(css)n.style.cssText=css;return n;};
const num=n=>Number(n).toLocaleString('ko-KR');
const card=(src,link,title,sub,lines)=>{
  const row=make('article',undefined,'display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-bottom:1px solid rgba(160,190,230,.3)');
  const img=make('img',undefined,'width:120px;height:120px;object-fit:cover;border-radius:12px;flex:none;background:#000');
  img.src=src;img.alt=title;img.loading='lazy';img.referrerPolicy='no-referrer';
  if(link){const a=make('a',undefined,'flex:none');a.href=link;a.target='_blank';a.rel='noopener';a.append(img);row.append(a);}else row.append(img);
  const info=make('div',undefined,'min-width:0;flex:1');
  info.append(make('strong',title,'display:block;font-size:17px;line-height:1.4'));
  if(sub)info.append(make('small',sub,'display:block;opacity:.75;margin:2px 0 6px'));
  for(const [label,value,big] of lines)info.append(make('div',label+' '+value,big?'font-size:22px;font-weight:800;color:#ffd400':'font-size:16px;line-height:1.6'));
  row.append(info);return row;
};
const show=data=>{
  const box=make('div');box.id='promo-stats';
  box.append(make('h3','광고 · 클릭 많은 순'));
  box.append(make('p',data.read_at+'에 각 플랫폼에서 읽은 숫자 · 자동으로 바뀌지 않습니다.'));
  for(const a of [...data.ads].sort((x,y)=>y.clicks-x.clicks))
    box.append(card(a.img,null,a.title,a.kind,[['클릭',num(a.clicks)+'회',true],['노출',num(a.views)+'회'],['클릭률',a.rate]]));
  if(data.note)box.append(make('p',data.note,'font-weight:700'));
  box.append(make('h3','영상 · 많이 본 순'));
  box.append(make('p','유튜브·틱톡은 영상별 클릭 수를 알려 주지 않아 조회수로 줄 세웠습니다. 그림을 누르면 영상이 열립니다.'));
  const total=v=>v.youtube+(v.tiktok||0);
  for(const v of [...data.videos].sort((x,y)=>total(y)-total(x)))
    box.append(card('https://i.ytimg.com/vi/'+v.yt+'/hqdefault.jpg','https://www.youtube.com/shorts/'+v.yt,v.title,null,
      [['조회 합계',num(total(v))+'회',true],['유튜브',num(v.youtube)+'회'],['틱톡',v.tiktok===null?'아직 없음':num(v.tiktok)+'회']]));
  box.append(make('h3','어디에 몇 번 노출되고 클릭됐나'));
  const wrap=make('div');wrap.className='channel-table';
  const table=make('table'),head=make('thead'),hr=make('tr'),body=make('tbody');
  for(const t of ['어디에','노출·조회','클릭']){const th=make('th',t);th.scope='col';hr.append(th);}
  head.append(hr);
  for(const r of data.platforms){
    const tr=make('tr'),th=make('th',r.name,'white-space:normal');th.scope='row';
    if(r.period)th.append(make('small',r.period,'display:block'));
    tr.append(th,make('td',r.views),make('td',r.clicks));body.append(tr);
  }
  table.style.minWidth='0';table.append(head,body);wrap.append(table);box.append(wrap);
  document.getElementById('promo-stats')?.remove();
  panel.querySelector('h2').after(box);
};
fetch('promo-stats.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.ads))show(d);}).catch(()=>{});
})();
