/* 사주도사 흐름 저장 도우미 (2026-12-22 v4 실전 준비본)
   teacher.html → saju.html → pay.html → result.html 사이에서
   선택한 도사·풀이(plan)와 입력한 생년월일시를 잇고,
   결제 화면에서 만든 주문(주문번호·열람 토큰)을 보관하며,
   결과지를 이 브라우저의 내 보관함(localStorage 'sajudosa_archive_v1')에 저장한다. */
(function () {
  'use strict';

  var FLOW_KEY = 'sajudosa_flow_v1';
  var ARCHIVE_KEY = 'sajudosa_archive_v1';
  var PENDING_KEY = 'sajudosa_pending_order_v1';
  var MAX_ARCHIVE = 30;
  var DRAFT_KEY = 'sajudosa_order_drafts_v1';
  var PREFILL_KEY = 'sajudosa_order_name_prefill_v1';
  var DRAFT_TTL = 2 * 60 * 60 * 1000;

  var PLANS = {
    basic: { key: 'basic', name: '기본 풀이', price: 10000, priceText: '10,000원 · 100별빛', detail: '총평 · 성향과 기질 · 일과 재물 · 관계와 인연 · 건강과 생활 · 2027년 1~12월 월별 핵심 운세' },
    premium: { key: 'premium', name: '종합 풀이', price: 30000, priceText: '30,000원 · 300별빛', detail: '기본 풀이 전부 + 월별 상세 풀이 · 상·하반기 및 분야별 운세 · 심층 풀이 · 질문 답장' }
  };

  function teacherExists(id) {
    return !!(id && window.SAJUBOSAL_TEACHERS && Object.prototype.hasOwnProperty.call(window.SAJUBOSAL_TEACHERS, id));
  }
  function normTeacher(v) { return teacherExists(v) ? v : null; }
  function normPlan(v) { return v === 'premium' ? 'premium' : (v === 'basic' ? 'basic' : null); }
  function planInfo(plan) { return PLANS[normPlan(plan) || 'basic']; }
  function planAllowed(teacher, plan) { return !!(normTeacher(teacher) && normPlan(plan) && (teacher !== 'taesan' || plan === 'premium')); }

  function parse(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function readPair(key) {
    var local = null, session = null;
    try { local = parse(localStorage.getItem(key)); } catch (e) {}
    try { session = parse(sessionStorage.getItem(key)); } catch (e) {}
    if (local && session) return ((session.updatedAt || 0) > (local.updatedAt || 0)) ? session : local;
    return local || session || null;
  }
  function writePair(key, value) {
    value.updatedAt = Date.now();
    var raw = JSON.stringify(value);
    try { localStorage.setItem(key, raw); } catch (e) {}
    try { sessionStorage.setItem(key, raw); } catch (e) {}
    return value;
  }

  /* 선택한 도사·풀이를 저장한다. URL 쿼리를 우선으로 읽고, 없으면 이 저장값을 쓴다. */
  function saveFlow(teacherId, plan) {
    var cur = readPair(FLOW_KEY) || {};
    var t = normTeacher(teacherId) || normTeacher(cur.teacher) || null;
    var p = t === 'taesan' ? 'premium' : (normPlan(plan) || normPlan(cur.plan) || null);
    return writePair(FLOW_KEY, { teacher: t, plan: p });
  }

  function resolve(params) {
    params = params || new URLSearchParams(location.search);
    var saved = readPair(FLOW_KEY) || {};
    var urlTeacher = normTeacher(params.get('teacher')) || normTeacher(params.get('id'));
    var urlPlan = normPlan(params.get('plan'));
    var teacherId = urlTeacher || normTeacher(saved.teacher) || null;
    var plan = teacherId === 'taesan' ? 'premium' : (urlPlan || normPlan(saved.plan) || 'basic');
    if (urlTeacher || urlPlan) saveFlow(teacherId, plan);
    return { teacherId: teacherId, plan: plan, urlTeacher: urlTeacher, urlPlan: urlPlan };
  }

  function readOrderDrafts() {
    try {
      var drafts = parse(sessionStorage.getItem(DRAFT_KEY));
      return (Array.isArray(drafts) ? drafts : []).filter(function (x) {
        return x && x.ref && x.expiresAt > Date.now() && isBirthValid(x.birth);
      });
    } catch (e) { return []; }
  }

  /* 새 주문은 이전 주문과 같은 도사·상품이어도 이전 입력을 가져오지 않는다.
     입력 화면에서 만든 이번 주문의 링크만 같은 탭에서 이어진다. */
  function saveOrderBirth(info, plan, checkout) {
    var teacher = normTeacher(info && info.teacher);
    plan = normPlan(plan);
    if (!planAllowed(teacher, plan) || !isBirthValid(info)) return null;
    try {
      var ref = newArchiveRef();
      var draft = { ref: ref, teacher: teacher, plan: plan, expiresAt: Date.now() + DRAFT_TTL, birth: {
        name: String(info.name || '').slice(0, 40), cal: info.cal === 'lunar' ? 'lunar' : 'solar',
        y: String(info.y), m: String(info.m), d: String(info.d), time: String(info.time || ''),
        sex: info.sex === 'female' ? 'female' : (info.sex === 'male' ? 'male' : ''),
        place: String(info.place || '').slice(0, 60),
        lon: info.lon == null ? '' : String(info.lon),
        question: String(info.question || '').replace(/\s+/g, ' ').trim().slice(0, 200)
      }};
      if (checkout) draft.checkout = {
        email: String(checkout.email || '').trim().slice(0,120),
        phone: String(checkout.phone || '').trim().slice(0,20),
        agreeTerms: checkout.agreeTerms === true,
        agreePrivacy: checkout.agreePrivacy === true,
        agreeAd: checkout.agreeAd === true
      };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify([draft].concat(readOrderDrafts()).slice(0, 16)));
      return ref;
    } catch (e) { return null; }
  }
  function getOrderBirth(ref, teacher, plan) {
    if (!ref || !planAllowed(teacher, plan)) return null;
    var draft = readOrderDrafts().find(function (x) {
      return x.ref === ref && x.teacher === teacher && x.plan === plan;
    });
    return draft ? draft.birth : null;
  }

  function getOrderCheckout(ref, teacher, plan) {
    if (!ref || !planAllowed(teacher, plan)) return null;
    var draft = readOrderDrafts().find(function (x) {
      return x.ref === ref && x.teacher === teacher && x.plan === plan;
    });
    return draft && draft.checkout ? Object.assign({}, draft.checkout) : null;
  }

  // 주문자 이름을 먼저 적은 경우에만 같은 탭에서 이름 칸으로 전달한다.
  // 참조번호만 URL에 쓰며, 다른 주문/도사/상품에는 섞이지 않는다.
  function saveNamePrefill(name, teacher, plan) {
    teacher = normTeacher(teacher); plan = normPlan(plan);
    name = String(name || '').trim().slice(0, 40);
    if (!name || !teacher || !plan) return null;
    try {
      var ref = newArchiveRef();
      sessionStorage.setItem(PREFILL_KEY, JSON.stringify({ref:ref,name:name,teacher:teacher,plan:plan,expiresAt:Date.now()+DRAFT_TTL}));
      return ref;
    } catch(e) { return null; }
  }
  function takeNamePrefill(ref, teacher, plan) {
    if (!ref) return '';
    try {
      var x = parse(sessionStorage.getItem(PREFILL_KEY));
      if (!x || x.ref!==ref || x.teacher!==teacher || x.plan!==plan || !(x.expiresAt>Date.now())) return '';
      sessionStorage.removeItem(PREFILL_KEY);
      return String(x.name || '').slice(0,40);
    } catch(e) { return ''; }
  }
  function savePreviewBirth(draftRef, teacher, plan, buyerName) {
    var birth = getOrderBirth(draftRef, teacher, plan);
    if (!birth) return null;
    // Reading recipient's explicit name takes precedence over the orderer's name.
    // New temporary reference; no server order, payment, email or archive creation.
    return saveOrderBirth(Object.assign({},birth,{teacher:teacher,name:birth.name || String(buyerName || '').trim().slice(0,40)}),plan);
  }

  function isBirthValid(b) {
    return !!(b && /^\d{4}$/.test(String(b.y || '')) && /^\d{1,2}$/.test(String(b.m || '')) && /^\d{1,2}$/.test(String(b.d || '')));
  }
  function birthQuery(teacherId, plan, birth, extra) {
    var q = new URLSearchParams();
    var t = normTeacher(teacherId) || normTeacher(birth && birth.teacher) || 'wolhyang';
    q.set('teacher', t);
    q.set('plan', normPlan(plan) || 'basic');
    /* 개인정보(이름·생년월일시·지역)는 주소에 넣지 않는다. 이 브라우저 저장값에서 읽는다. */
    if (birth && birth.savedAt) q.set('ref', String(birth.savedAt));
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        if (extra[k] !== '' && extra[k] !== null && extra[k] !== undefined) q.set(k, String(extra[k]));
      });
    }
    return q;
  }

  /* 내 보관함 — localStorage 'sajudosa_archive_v1' */
  function readArchive() {
    try {
      var raw = localStorage.getItem(ARCHIVE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (x) { return x && isBirthValid(x); }) : [];
    } catch (e) { return []; }
  }
  function writeArchive(arr) {
    try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify(arr.slice(0, MAX_ARCHIVE))); return true; } catch (e) { return false; }
  }
  function archiveId(item) {
    return ['teacher', 'plan', 'name', 'cal', 'y', 'm', 'd', 'time', 'sex', 'place', 'lon']
      .map(function (k) { return String(item[k] || ''); }).join('|');
  }
  function saveArchive(item) {
    if (!isBirthValid(item)) return null;
    var entry = {
      id: item.orderId && item.token ? 'order:' + String(item.orderId) : archiveId(item),
      teacher: normTeacher(item.teacher) || 'wolhyang',
      plan: normPlan(item.plan) || 'basic',
      name: item.name ? String(item.name).slice(0, 40) : '',
      cal: item.cal === 'lunar' ? 'lunar' : 'solar',
      y: String(item.y), m: String(item.m), d: String(item.d),
      time: item.time ? String(item.time) : '',
      sex: item.sex === 'female' ? 'female' : (item.sex === 'male' ? 'male' : ''),
      place: item.place ? String(item.place).slice(0, 60) : '',
      lon: (item.lon === null || item.lon === undefined) ? '' : String(item.lon),
      question: item.question ? String(item.question).replace(/\s+/g, ' ').trim().slice(0, 200) : '',
      orderId: item.orderId ? String(item.orderId) : '',
      orderNo: item.orderNo ? String(item.orderNo) : '',
      token: item.token ? String(item.token) : '',
      savedAt: Date.now()
    };
    var existing = readArchive();
    var earlier = existing.find(function (x) { return entry.orderId && entry.token ? x.orderId === entry.orderId && !!x.token : x.id === entry.id; });
    entry.ref = archiveRef(earlier) || newArchiveRef();
    var priorIssue = earlier && Number(earlier.issuedAt || earlier.savedAt);
    entry.issuedAt = Number.isFinite(priorIssue) && priorIssue > 0 && priorIssue <= entry.savedAt ? priorIssue : entry.savedAt;
    var arr = existing.filter(function (x) { return x.id !== entry.id && !(entry.orderId && entry.token && x.orderId === entry.orderId && x.token); });
    arr.unshift(entry);
    return writeArchive(arr) ? entry : null;
  }
  function removeArchive(id) {
    writeArchive(readArchive().filter(function (x) { return x.id !== id; }));
  }
  function clearArchive() {
    try { localStorage.removeItem(ARCHIVE_KEY); } catch (e) {}
  }
  function archiveRef(item) {
    return item && (item.ref || (item.savedAt ? String(item.savedAt) : ''));
  }
  function newArchiveRef() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function findArchive(ref, teacher, plan, sampleRecords) {
    if (!ref || !planAllowed(teacher, plan)) return null;
    var matches = (Array.isArray(sampleRecords) ? sampleRecords : readArchive()).filter(function (item) {
      return archiveRef(item) === ref && item.teacher === teacher && item.plan === plan;
    });
    return matches.length === 1 ? matches[0] : null;
  }
  function itemQuery(item) {
    var extra = { ref: archiveRef(item) };
    if (item && item.orderId && item.token) { extra.order = item.orderId; extra.token = item.token; }
    return birthQuery(item.teacher, item.plan, null, extra);
  }

  function formatWhen(ts) {
    var d = new Date(ts || Date.now());
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function birthLabel(item) {
    var s = (item.cal === 'lunar' ? '음력' : '양력') + ' ' + item.y + '.' + item.m + '.' + item.d;
    s += item.time ? ' · ' + item.time + '생' : ' · 태어난 시각 모름';
    if (item.sex) s += ' · ' + (item.sex === 'female' ? '여자' : '남자');
    if (item.place) s += ' · ' + item.place;
    return s;
  }

  /* 결제 화면(pay.html)에서 만든 주문을 이 브라우저에 잠시 기억한다.
     새로고침하거나 결제를 마치고 돌아왔을 때 주문번호·열람 토큰을 다시 찾기 위한 것이다. */
  function savePendingOrder(info) {
    info = info || {};
    var rec = {
      orderId: String(info.orderId || ''),
      orderNo: String(info.orderNo || ''),
      token: String(info.token || ''),
      teacher: normTeacher(info.teacher) || 'wolhyang',
      plan: normPlan(info.plan) || 'basic',
      name: String(info.name || '').slice(0, 40),
      email: String(info.email || '').slice(0, 120),
      amount: Number(info.amount) || 0,
      savedAt: Date.now()
    };
    if (!rec.orderId || !rec.token) return null;
    return writePair(PENDING_KEY, rec);
  }
  function getPendingOrder() {
    var rec = readPair(PENDING_KEY);
    return (rec && rec.orderId && rec.token) ? rec : null;
  }
  function clearPendingOrder() {
    try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
    try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
  }

  window.SajuFlow = {
    PLANS: PLANS,
    normTeacher: normTeacher,
    normPlan: normPlan,
    planInfo: planInfo,
    planAllowed: planAllowed,
    saveFlow: saveFlow,
    resolve: resolve,
    saveOrderBirth: saveOrderBirth,
    getOrderBirth: getOrderBirth,
    getOrderCheckout: getOrderCheckout,
    saveNamePrefill: saveNamePrefill,
    takeNamePrefill: takeNamePrefill,
    savePreviewBirth: savePreviewBirth,
    birthQuery: birthQuery,
    getArchive: readArchive,
    findArchive: findArchive,
    saveArchive: saveArchive,
    removeArchive: removeArchive,
    clearArchive: clearArchive,
    itemQuery: itemQuery,
    formatWhen: formatWhen,
    birthLabel: birthLabel,
    savePendingOrder: savePendingOrder,
    getPendingOrder: getPendingOrder,
    clearPendingOrder: clearPendingOrder
  };
})();
