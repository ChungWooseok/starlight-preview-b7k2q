/* 사주도사 회원 — 카카오 로그인과 타로 풀이권(서버 잔액 100 = 1장). saju-config.js, member-config.js 다음에 불러옵니다. */
(() => {
  'use strict';
  const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/+$/, '');
  const key = String(window.SAJU_MEMBER?.anonKey || '').trim();
  const STORE = 'sajudosa-member-v1';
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

  window.SajuMember = Object.freeze({
    enabled,
    loginError: () => loginError,
    loginDenied: () => loginDenied,
    loggedIn: () => !!session,
    /* 구글은 Supabase에서 켜져 있을 때만 단추를 보여 준다. 카카오톡 같은 앱 안 화면에서는 구글이 로그인을 막으므로 숨긴다. */
    google: () => googleOn ||= enabled && !/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent)
      ? fetch(base + '/auth/v1/settings', { headers: { apikey: key } }).then(r => r.json()).then(s => s?.external?.google === true).catch(() => false)
      : Promise.resolve(false),
    login(back, provider) {
      try { provider ||= sessionStorage.getItem('sajudosa-login-with'); } catch {}
      provider = provider === 'google' ? 'google' : 'kakao';
      try { sessionStorage.setItem('sajudosa-login-click', '1'); sessionStorage.setItem('sajudosa-login-with', provider); } catch {}
      location.assign(base + '/auth/v1/authorize?provider=' + provider + '&redirect_to=' + encodeURIComponent(back || location.origin + location.pathname));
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
