/* 사주도사 API 연결 도우미 (2026-12-22 v4 실전 준비본)
 * window.SAJU_CONFIG.apiBase (또는 window.SAJU_API_BASE) 뒤에 /functions/v1/<이름> 으로 요청합니다.
 * 서버 주소가 비어 있으면 요청을 보내지 않고 { ok:false, status:0, error:'server_not_configured' } 를 돌려줍니다.
 */
(function () {
  'use strict';

  function cfg() { return window.SAJU_CONFIG || {}; }
  function apiBase() {
    var base = window.SAJU_API_BASE || cfg().apiBase || '';
    return String(base).replace(/\/+$/, '');
  }
  function configured() { return !!apiBase(); }
  function url(fn) {
    return apiBase() + '/functions/v1/' + String(fn || '').replace(/^\/+/, '');
  }
  function post(fn, body, opts) {
    opts = opts || {};
    if (!configured()) {
      return Promise.resolve({ ok: false, status: 0, error: 'server_not_configured', data: null });
    }
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeout || 90000) : null;
    var headers = { 'Content-Type': 'application/json' };
    if (opts.token) headers['Authorization'] = 'Bearer ' + opts.token;
    return fetch(url(fn), {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body || {}),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = { raw: text }; }
        if (timer) clearTimeout(timer);
        return { ok: res.ok, status: res.status, data: data, error: (!res.ok && data && (data.error || data.message)) || null };
      });
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      return { ok: false, status: 0, error: (err && err.name === 'AbortError') ? 'timeout' : 'network', data: null };
    });
  }

  /* 명식(사주) 요약 — 결과지 AI 풀이의 바탕 자료로 주문에 함께 저장합니다.
     개인정보를 최소한으로만 담고, 사람마다 다른 명식 수치를 그대로 전달합니다. */
  function buildChartDigest(facts, extra) {
    if (!facts) return null;
    extra = extra || {};
    function arr(x) { return Array.isArray(x) ? x.slice() : []; }
    var pillars = {};
    arr(facts.pillarRows).forEach(function (r) {
      if (!r || r.empty || !r.gz) return;
      pillars[r.key] = {
        label: r.label, gz: r.gz, hanja: (r.stemHanja || '') + (r.branchHanja || ''),
        stemGod: r.stemGod || '', branchGod: r.branchGod || '',
        stemEl: r.stemEl || '', branchEl: r.branchEl || ''
      };
    });
    var months = arr(facts.months).map(function (m) {
      return {
        m: m.m, gz: m.gz, hanja: m.hanja || '', stemGod: m.stemGod || '', branchGod: m.branchGod || '',
        tone: m.tone || '', toneLabel: m.toneLabel || '',
        startName: m.startName || '', startM: m.startM || null, startD: m.startD || null,
        endName: m.endName || '', endM: m.endM || null, endD: m.endD || null
      };
    });
    return {
      pillars: pillars,
      elements: facts.counts ? { counts: facts.counts, pct: facts.pct || {} } : null,
      most: arr(facts.most), few: arr(facts.few), missing: arr(facts.missing),
      dayMaster: facts.dayStem ? { stem: facts.dayStem, hanja: facts.dayHanja || '', element: facts.dayEl || '', elementWord: facts.dayElWord || '', yinYang: facts.dayYY || '' } : null,
      dayBranch: facts.dayBranch || '', monthBranch: facts.monthBranch || '', season: facts.season || '',
      strength: facts.strength || '',
      topGods: arr(facts.topGodsOnly),
      tenGods: facts.tenGods || null,
      seun2027: facts.year2027 || null,
      daewoon: { current: facts.dwCur || null, next: facts.dwNext || null, direction: facts.dwDirection || '' },
      months: months,
      goodMonths: arr(facts.goodMs),
      careMonths: arr(facts.careMs),
      age2027: facts.age2027 || null,
      birthLabel: facts.calInput || '',
      solarLabel: facts.solarLabel || '',
      timeLabel: facts.timeUnknown ? '태어난 시각 모름' : (facts.rawTimeLabel || ''),
      sex: facts.sex || '',
      place: facts.placeName || '',
      adjustedTime: facts.adjTimeLabel || facts.adjTime || '',
      timeAdjustNote: facts.corrNote || '',
      name: facts.name || '',
      question: extra.question || ''
    };
  }

  window.SajuApi = { configured: configured, apiBase: apiBase, url: url, post: post, buildChartDigest: buildChartDigest };
})();
