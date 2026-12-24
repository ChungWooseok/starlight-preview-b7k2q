/* 사주도사 회원 — 카카오 로그인과 타로 풀이권(서버 잔액 100 = 1장). saju-config.js, member-config.js 다음에 불러옵니다. */
(() => {
  'use strict';
  const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/+$/, '');
  const key = String(window.SAJU_MEMBER?.anonKey || '').trim();
  const STORE = 'sajudosa-member-v1', SRC = document.currentScript?.src || location.href;
  const enabled = !!(base && key) && !/^sb_secret_/.test(key);
  let session = null, loginError = '', loginDenied = false;

  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; } };
  function keep(s) {
    session = s;
    try { s ? localStorage.setItem(STORE, JSON.stringify(s)) : localStorage.removeItem(STORE); } catch {}
  }
  const toSession = d => ({ access: d.access_token, refresh: d.refresh_token, until: Date.now() + (Number(d.expires_in) || 3600) * 1000 });

  /* 카카오에서 돌아오면 주소 뒤에 붙은 로그인 표를 받아 저장하고 주소창에서 지웁니다. */
  function capture() {
    const hash = new URLSearchParams(location.hash.slice(1));
    const query = new URLSearchParams(location.search);
    const failed = hash.get('error') || query.get('error');
    if (hash.get('access_token') && hash.get('refresh_token')) keep(toSession(Object.fromEntries(hash)));
    else if (failed) {
      loginError = hash.get('error_code') || query.get('error_code') || failed;
      const why = hash.get('error_description') || query.get('error_description');
      if (why) loginError += ' / ' + why.replace(/[?&=].*/, '').slice(0, 60);
      loginDenied = failed === 'access_denied';
    }
    else return;
    history.replaceState(null, '', location.pathname);
  }

  async function call(path, body, token, method = 'POST') {
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(base + path, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) throw Object.assign(new Error(data?.message || data?.msg || 'server'), { status: res.status, code: data?.code || data?.error_code || '' });
    return data;
  }

  let refreshing = null, googleOn = null;
  async function token() {
    session = read() || session;
    if (!session) throw Object.assign(new Error('login'), { status: 401 });
    if (session.until - Date.now() > 60000) return session.access;
    refreshing ||= call('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.refresh })
      .then(d => keep(toSession(d)))
      .catch(e => { if (e.status === 400 || e.status === 401) keep(null); throw e; })
      .finally(() => { refreshing = null; });
    await refreshing;
    return session.access;
  }

  const rpc = (name, args) => ask('/rest/v1/rpc/' + name, args);
  async function ask(path, args, method) {
    /* 로그인 직후에는 서버 시계 차이로 잠깐 401이 나거나 앱 전환 중 연결이 끊길 수 있어, 바로 로그아웃하지 않고 세 번 더 시도한다. */
    for (let n = 0; ; n++) {
      const t = await token();
      try { return await call(path, args, t, method); }
      catch (e) {
        if ((e.status === 401 || e.status === 429 || e.status >= 500 || !e.status) && n < 3) { await new Promise(r => setTimeout(r, 700 * (n + 1))); continue; }
        if (e.status === 401) keep(null);
        throw e;
      }
    }
  }

  if (enabled) { session = read(); capture(); }

  /* 카카오톡 같은 앱 안 화면에서는 구글이 로그인을 막는다 */
  const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
  const PROVIDERS = { kakao: 'kakao', google: 'google', naver: 'custom:naver' };
  const LAST = 'sajudosa-login-last';
  /* 네이버는 네이버·Supabase 등록과 서버 SQL까지 끝난 뒤 member-config.js 에 naver: true 를 넣어 켠다 */
  const naverOn = window.SAJU_MEMBER?.naver === true;

  /* 구글은 카카오톡·네이버 같은 앱 안 화면의 로그인을 막는다. 휴대폰의 인터넷 앱(크롬 등)으로 같은 창을 열어 준다. */
  function outside(b) {
    const url = new URL('tarot/index.html?login=1', new URL('../', SRC)).href, ua = navigator.userAgent;
    if (/KAKAOTALK/i.test(ua)) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
    else if (/Android/i.test(ua)) location.href = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';
    setTimeout(() => { const s = b.querySelector('small'); if (s) s.textContent = '안 열리면 크롬이나 사파리에서 사주도사.com을 열어 주세요'; }, 1200);
  }

  /* 가입·로그인 방법 고르기 (2026-12-24 우석님 지시). 화면마다 다른 단추 모양에 물들지 않게 따로 떼어 그린다. */
  function choose(back) {
    if (!enabled || document.getElementById('login-ways')) return;
    let last = ''; try { last = localStorage.getItem(LAST) || ''; } catch {}
    const host = document.createElement('div'); host.id = 'login-ways';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      dialog{box-sizing:border-box;width:min(420px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:26px 18px 14px;border:0;border-radius:26px;background:#fff;color:#17171c;text-align:center;word-break:keep-all;font-family:"Pretendard","Malgun Gothic",sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.5)}
      dialog::backdrop{background:rgba(12,8,28,.8)}
      h2{margin:0 0 8px;font-size:25px;line-height:1.35;font-weight:900}
      p{margin:0 0 18px;font-size:16px;line-height:1.55;color:#55555f}
      button{font-family:inherit;cursor:pointer}
      .way{position:relative;display:block;box-sizing:border-box;width:100%;min-height:66px;margin:0 0 13px;padding:10px 14px;border:1.5px solid rgba(255,255,255,.85);border-radius:999px;font-size:21px;font-weight:900;line-height:1.25;overflow:hidden}
      .way::before{content:"";position:absolute;left:6%;right:6%;top:3px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.06));pointer-events:none}
      .way span,.way small{position:relative;display:block}.way small{font-size:14px;font-weight:700}
      .way:active{transform:translateY(3px)}
      .way:focus-visible{outline:4px solid #7a4ce0;outline-offset:2px}
      .kakao{background:linear-gradient(180deg,#fff27a,#fee500 45%,#e9c800);color:#191600;box-shadow:inset 0 -7px 12px rgba(130,100,0,.3),0 8px 18px rgba(150,120,0,.35)}
      .google{background:linear-gradient(180deg,#fff,#f4f5f8 50%,#dcdfe7);color:#1f1f1f;border-color:#c9ccd6;box-shadow:inset 0 -7px 12px rgba(70,80,110,.16),0 8px 18px rgba(40,50,80,.22)}
      .naver{background:linear-gradient(180deg,#19a558,#078a43 50%,#046b33);color:#fff;box-shadow:inset 0 -7px 12px rgba(0,50,20,.35),0 8px 18px rgba(0,90,40,.35)}
      .naver::before{background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,.03))}
      .way:disabled{cursor:default;background:#ecedf1;color:#63636e;border-color:#d8dae1;box-shadow:none}.way:disabled::before{content:none}
      .no{min-height:46px;padding:6px 20px;border:0;background:none;color:#55555f;font-size:16px;font-weight:700;text-decoration:underline}
    </style><dialog aria-labelledby="t"><h2 id="t">어떤 방법으로 시작할까요?</h2><p>처음이시면 가입하고 10,000원 타로 풀이권을 드려요.<br>이미 회원이시면 가입할 때 고른 것을 누르세요.</p><div id="ways"></div><button type="button" class="no">닫기</button></dialog>`;
    const d = root.querySelector('dialog'), ways = root.getElementById('ways');
    const add = (id, name, on) => {
      const b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; b.className = 'way ' + id; t.textContent = name + '로 시작하기'; b.append(t);
      const note = text => { const s = document.createElement('small'); s.textContent = text; b.append(s); };
      const set = ok => { b.disabled = !ok; b.querySelector('small')?.remove(); if (!ok) note('준비 중이에요'); else if (id === 'google' && inApp) note('누르면 인터넷 앱으로 열려요'); else if (last === id) note('지난번에 이걸로 들어오셨어요'); };
      b.addEventListener('click', () => { if (id === 'google' && inApp) return outside(b); [...ways.children].forEach(x => { x.disabled = true; }); window.SajuMember.login(back, id); });
      set(on); ways.append(b); return set;
    };
    add('kakao', '카카오', true);
    const google = add('google', '구글', false); window.SajuMember.google().then(on => { if (on) google(true); });
    add('naver', '네이버', naverOn);
    root.querySelector('.no').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => host.remove());
    document.body.append(host); d.showModal();
  }
  /* 카카오 화면까지 갔다가 뒤로 가기로 돌아오면 창을 닫아 다시 고를 수 있게 한다 */
  window.addEventListener('pageshow', e => { if (e.persisted) document.getElementById('login-ways')?.remove(); });

  window.SajuMember = Object.freeze({
    enabled,
    loginError: () => loginError,
    loginDenied: () => loginDenied,
    loggedIn: () => !!session,
    /* 구글은 Supabase에서 켜져 있을 때만 단추를 보여 준다.  */
    google: () => googleOn ||= enabled
      ? fetch(base + '/auth/v1/settings', { headers: { apikey: key } }).then(r => r.json()).then(s => s?.external?.google === true).catch(() => false)
      : Promise.resolve(false),
    choose,
    login(back, provider) {
      try { provider ||= sessionStorage.getItem('sajudosa-login-with'); } catch {}
      if (!Object.hasOwn(PROVIDERS, provider || '')) provider = 'kakao';
      try { sessionStorage.setItem('sajudosa-login-click', '1'); sessionStorage.setItem('sajudosa-login-with', provider); localStorage.setItem(LAST, provider); } catch {}
      location.assign(base + '/auth/v1/authorize?provider=' + encodeURIComponent(PROVIDERS[provider]) + '&redirect_to=' + encodeURIComponent(back || location.origin + location.pathname));
    },
    async logout() {
      try { await call('/auth/v1/logout', {}, await token()); } catch {}
      keep(null);
    },
    wallet: () => rpc('my_wallet'),
    join: marketing => rpc('join_member', { p_age: true, p_terms: true, p_marketing: !!marketing }),
    spend: (tier, request) => rpc('spend_stars', { p_tier: tier, p_request: request }),
    /* 내 풀이권을 받고 쓴 기록. 서버가 본인 것만 내준다. */
    history: () => ask('/rest/v1/star_ledger?select=amount,reason,created_at&order=created_at.desc,id.desc&limit=1000', null, 'GET'),
    rouletteStatus: () => rpc('roulette_status'),
    spin: () => rpc('spin_roulette'),
    setMarketing: on => rpc('set_marketing', { p_marketing: !!on }),
    async leave() { await rpc('leave_member'); keep(null); }
  });
})();
