'use strict';
/* 사주도사 관리자 (2026-12-22 v4 실전 준비본)
 * - 로그인: POST /functions/v1/admin-login (Supabase Auth 이메일·비밀번호)
 * - 데이터: POST /functions/v1/admin-orders (실주문 목록·통계)
 * - 동작  : POST /functions/v1/admin-resend (결과지 메일 재발송), admin-refund (환불 처리)
 * 서버 주소는 ../assets/saju-config.js 의 window.SAJU_CONFIG.apiBase 를 씁니다. */
(function () {
  const PRODUCTS = [{ sku: 'basic', label: '기본 풀이', price: 24900 }, { sku: 'premium', label: '종합 풀이', price: 30000 }];
  const TEACHERS = [
    { id: 'wolha', name: '월하도사' }, { id: 'cheongun', name: '청운도사' }, { id: 'wolhyang', name: '월향도사' },
    { id: 'taesan', name: '태산도사' }, { id: 'cheonsu', name: '천수도사' }, { id: 'cheongi', name: '천기도사' }
  ];
  const TEACHER_NAME = Object.fromEntries(TEACHERS.map(t => [t.id, t.name]));
  const PLAN_LABEL = { basic: '기본 풀이', premium: '종합 풀이' };
  const states = { pending: '발행 대기', unpaid: '결제 대기', issued: '발행 완료', refunded: '환불 완료', failed: '결제 실패', cancelled: '결제 전 취소', issue_failed: '발행 실패' };
  const views = {
    finance: ['매출·지출', '결제 금액, 지출 단가, 운영잔액을 기간별로 확인하세요.', '주문 목록'],
    overview: ['운영 현황', '결제에서 결과지 발행까지, 처리할 일을 먼저 확인하세요.', '주문 목록'],
    orders: ['주문·결제', '주문번호, 상품, 도사와 결제 상태를 확인하세요.', '주문 목록'],
    issue: ['결과지 발행', '결제가 끝난 결과지의 대기 상태와 발행번호를 확인하세요.', '발행 목록']
  };
  const $ = id => document.getElementById(id);
  const fmt = new Intl.NumberFormat('ko-KR');
  const money = x => fmt.format(x) + '원';
  const count = x => fmt.format(x) + '건';
  const kst = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const SESSION_KEY = 'sajudosa_admin_session_v1';
  const queues = [['전체 주문', 'all'], ['결제 대기', 'unpaid'], ['결제 실패', 'failed'], ['발행 대기', 'pending'], ['발행 실패', 'issue_failed'], ['발행 완료', 'issued'], ['결제 전 취소', 'cancelled'], ['환불 완료', 'refunded']];
  const issueStates = ['pending', 'issued', 'issue_failed'];

  let session = null;
  let orders = [];
  let period = 'day', view = 'overview', visibleRows = [], selected = null;
  let loading = false, actionBusy = false, urgentFingerprint = '', urgentLastChecked = '';

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function displayTime(iso) {
    if (!iso || !Number.isFinite(Date.parse(iso))) return '기록 없음';
    const p = Object.fromEntries(kst.formatToParts(new Date(iso)).map(x => [x.type, x.value]));
    return p.year + '.' + p.month + '.' + p.day + ' ' + p.dayPeriod + ' ' + String(p.hour).padStart(2, '0') + ':' + p.minute + ':' + p.second;
  }
  function kstDayKey(iso) {
    if (!iso) return '';
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return '';
    return new Date(t + 9 * 3600000).toISOString().slice(0, 10);
  }
  function todayKey() { return kstDayKey(new Date().toISOString()); }
  function weekKeys() {
    const out = [];
    const now = Date.now();
    for (let i = 0; i < 7; i++) out.push(kstDayKey(new Date(now - i * 86400000).toISOString()));
    return out;
  }
  function normState(s) { return (s === 'paid' || s === 'paid_pending_reading') ? 'pending' : String(s || 'unpaid'); }

  /* ── 로그인 세션 ── */
  function readSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!s || !s.accessToken) return null;
      if (s.expiresAt && Date.parse(s.expiresAt) < Date.now() - 30000) return null;
      return s;
    } catch (e) { return null; }
  }
  function writeSession(s) { session = s; try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {} }
  function clearSession() { session = null; try { sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem('sajudosa-v7-synthetic-admin-session'); sessionStorage.removeItem('sajudosa-personal-admin-preview-v7'); localStorage.removeItem('sajudosa-v7-synthetic-admin-session'); } catch (e) {} }

  function apiPost(fn, body) {
    if (!window.SajuApi) return Promise.resolve({ ok: false, status: 0, error: 'api_missing', data: null });
    return window.SajuApi.post(fn, body, { token: session ? session.accessToken : undefined, timeout: 60000 });
  }

  function showLogin(message) {
    if ($('urgent-reading-panel')) { $('urgent-reading-panel').hidden = true; $('urgent-reading-list').replaceChildren(); $('urgent-reading-status').textContent = '서버 알림을 확인 중입니다.'; urgentFingerprint = ''; urgentLastChecked = ''; }
    $('loginScreen').hidden = false;
    $('appShell').hidden = true;
    if (message) {
      const err = $('loginError');
      err.textContent = message;
      err.hidden = false;
    }
  }
  function showApp() {
    $('loginScreen').hidden = true;
    $('appShell').hidden = false;
  }

  async function doLogin(email, password) {
    const err = $('loginError');
    err.hidden = true;
    const btn = $('loginBtn');
    if (!window.SajuApi || !window.SajuApi.configured()) {
      err.textContent = '서버 주소가 설정되지 않았습니다. ../assets/saju-config.js 의 apiBase 에 Supabase 프로젝트 주소를 넣어 주세요.';
      err.hidden = false;
      return;
    }
    btn.disabled = true;
    btn.textContent = '확인 중…';
    const res = await window.SajuApi.post('admin-login', { email, password }, { timeout: 30000 });
    btn.disabled = false;
    btn.textContent = '로그인';
    if (!res.ok || !res.data || !res.data.accessToken) {
      err.textContent = res.status === 401 ? '이메일 또는 비밀번호가 맞지 않습니다.' : (res.status === 0 ? '서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.' : ((res.data && (res.data.message || res.data.error)) || '로그인하지 못했습니다.'));
      err.hidden = false;
      return;
    }
    writeSession({ email: res.data.email || email, accessToken: res.data.accessToken, refreshToken: res.data.refreshToken || '', expiresAt: res.data.expiresAt || '' });
    showApp();
    await loadOrders();
  }

  /* ── 실주문 불러오기 ── */
  function mapOrder(o) {
    const plan = o.plan === 'premium' ? 'premium' : 'basic';
    const teacherId = TEACHER_NAME[o.teacher] ? o.teacher : '';
    const teacherName = TEACHER_NAME[teacherId] || o.teacherName || '도사 미선택';
    const paidAt = o.paidAt || o.paid_at || null;
    const amount = Number(o.amount) || 0;
    const state = normState(o.status);
    const hasReading = !!(o.hasReading || o.readingStatus === 'generated' || state === 'issued');
    const createdAt = o.createdAt || o.created_at || null;
    return {
      id: o.orderNo || o.order_no || o.id,
      orderId: o.id,
      orderNo: o.orderNo || o.order_no || o.id,
      date: kstDayKey(createdAt).slice(5).replace('-', '.'),
      time: '',
      customer: o.customerName || o.customer_name || '이름 없음',
      email: o.customerEmail || o.customer_email || '',
      phone: o.customerPhone || o.customer_phone || '',
      plan: PLAN_LABEL[plan], sku: plan, teacher: teacherName, teacherId: teacherId,
      price: amount, amount: amount,
      state: state, rawStatus: String(o.status || ''),
      method: o.paidMethod || o.paid_method || (paidAt ? 'KG이니시스' : null),
      paidAt: paidAt, paidAmount: paidAt ? (o.paidAmount != null ? Number(o.paidAmount) : amount) : null,
      refundedAt: o.refundedAt || o.refunded_at || null,
      refundAmount: o.refundAmount != null ? Number(o.refundAmount) : (o.refund_amount != null ? Number(o.refund_amount) : (state === 'refunded' ? amount : null)),
      issuedAt: o.issuedAt || o.issued_at || null,
      number: o.issueNumber || (state === 'issued' ? (o.orderNo || o.order_no || '') : ''),
      arrivedAt: createdAt, orderedAt: createdAt,
      viewedAt: o.viewedAt || o.issued_at || null,
      viewedReading: hasReading ? ('2027 신년운세 ' + PLAN_LABEL[plan]) : null,
      viewedTeacher: hasReading ? teacherName : null,
      readingChars: o.charCount != null ? Number(o.charCount) : (o.readingChars != null ? Number(o.readingChars) : null),
      emailSentAt: o.emailSentAt || o.email_sent_at || null,
      question: o.question || '', note: o.note || o.notes || '',
      readingFailure: o.readingFailure && typeof o.readingFailure === 'object' ? o.readingFailure : null,
      readingProgress: o.readingProgress && typeof o.readingProgress === 'object' ? o.readingProgress : null,
      raw: o
    };
  }

  function pushData() {
    window.ADMIN_DATA = { orders: orders.slice(), products: PRODUCTS.slice() };
    try { window.dispatchEvent(new CustomEvent('admin:data', { detail: window.ADMIN_DATA })); } catch (e) {}
  }

  /* 2026-12-28 다트: 서버에 기록된 결제 후 미발급 및 환불 접수 알림. */
  const failureReasons = Object.freeze({
    reading_budget_exhausted:'보완 횟수 또는 AI 비용 한도 도달',
    reading_delivery_deadline:'결제 승인 후 24시간 제공 기한 경과',
    reading_draft_expired:'임시 결과지 보관 기간 만료',
    ai_not_configured:'AI 연결 설정 확인 필요',
    reading_unparseable:'AI 결과 형식 오류',
    reading_retry_needed:'필수 내용·분량 미충족',
    reading_not_saved:'결과지 저장·검증 실패',
    reading_failure_unknown:'결과지 작성 실패 확인 필요'
  });
  function reasonLabel(code) { return Object.hasOwn(failureReasons, code) ? failureReasons[code] : '결과지 작성 실패 확인 필요'; }
  function renderUrgentFailures(entries,total) {
    const panel=$('urgent-reading-panel'), list=$('urgent-reading-list'), status=$('urgent-reading-status');
    if(!panel || !list || !status)return;
    panel.hidden=false;
    if(!Array.isArray(entries)){
      status.textContent='서버 알림 상태를 확인하지 못했습니다.'+(urgentLastChecked?' 마지막 조회: '+urgentLastChecked:'')+' 새로고침해 확인해 주세요.';
      return;
    }
    urgentLastChecked=displayTime(new Date().toISOString());
    const safe=entries.filter(x=>x&&typeof x.orderNo==='string'&&Number.isFinite(x.amount)&&x.amount>0);
    if(safe.length!==entries.length){ status.textContent='일부 알림의 주문 정보를 확인하지 못했습니다. 서버 기록을 확인해 주세요.'; return; }
    const fingerprint=JSON.stringify(safe.map(x=>[x.orderId,x.orderNo,x.amount,x.reason,x.failedAt,x.refundRequestedAt,x.refundStatus,x.attempts]));
    if(fingerprint!==urgentFingerprint || !safe.length){
      const rows=safe.map(x=>{
        const li=node('li'); li.append(node('strong',x.orderNo+' · '+money(x.amount)),node('span',reasonLabel(x.reason)),node('small','실패 감지: '+displayTime(x.failedAt)),node('small','작성 시도: '+(Number.isInteger(x.attempts)?x.attempts+'회':'기록 없음')),node('span',x.refundStatus==='requested'?'환불 접수 · 결제 취소 확인 대기':'미발급 · 고객 확인 및 환불 처리 필요','urgent-state'));
        if(x.refundRequestedAt)li.append(node('small','환불 접수: '+displayTime(x.refundRequestedAt)));
        const order=orders.find(o=>o.orderId===x.orderId);
        if(order){const b=node('button','주문 상세 보기','detail-btn');b.type='button';b.addEventListener('click',()=>{const latest=orders.find(o=>o.orderId===x.orderId);if(latest)detail(latest);});li.append(b);}
        return li;
      });
      list.replaceChildren(...rows);urgentFingerprint=fingerprint;
    }
    const n=Number.isInteger(total)&&total>=safe.length?total:safe.length;
    const label=n?'즉시 확인할 미발급 결제 주문 '+count(n)+(n>safe.length?' (표시 '+count(safe.length)+')':''):'현재 서버 알림에 확인할 미발급 주문이 없습니다.';
    if(status.textContent!==label)status.textContent=label;
  }
  function canRetryReading(o) {
    const p=o?.readingProgress;
    return !!p && p.retryable===true && Number.isInteger(p.retryRemaining) && p.retryRemaining>0 && p.terminal!==true && p.inProgress!==true && p.refundRequested!==true && !p.refundRequestedAt && !o.readingFailure;
  }
  function canResend(o) {
    return !!o && !!o.paidAt && !o.refundedAt && !o.readingFailure && (o.state==='issued' || (o.state==='pending'||o.state==='issue_failed')&&canRetryReading(o));
  }
  async function loadOrders() {
    if (loading) return;
    loading = true;
    const notice = $('liveNoticeText');
    if (notice) notice.textContent = '서버에서 주문 기록을 불러오는 중입니다…';
    let res;
    try { res = await apiPost('admin-orders', { action: 'list', limit: 500 }); } catch (_) { res={ok:false,status:0,data:null}; }
    loading = false;
    if (res.status === 401 || res.status === 403) {
      clearSession();
      showLogin('로그인이 만료되었습니다. 다시 로그인해 주세요.');
      return;
    }
    if (!res.ok || !res.data || !Array.isArray(res.data.orders)) {
      if (notice) notice.textContent = '주문을 불러오지 못했습니다. ' + (res.status === 0 ? '서버에 연결하지 못했습니다. 잠시 뒤 새로고침해 주세요.' : '잠시 뒤 다시 시도해 주세요.');
      renderUrgentFailures(null);
      orders = [];
      pushData();
      render();
      return;
    }
    orders = res.data.orders.map(mapOrder).sort((a, b) => String(b.arrivedAt || '').localeCompare(String(a.arrivedAt || '')));
    renderUrgentFailures(res.data.urgentReadingFailures,res.data.urgentReadingFailureCount);
    if (notice) notice.textContent = '서버의 실제 주문 ' + count(orders.length) + '을 불러왔습니다 · 기준 시각 ' + displayTime(new Date().toISOString());
    pushData();
    render();
  }

  /* ── CSV ── */
  const csvColumns = [
    ['접속 시각(한국시간)', o => displayTime(o.arrivedAt)], ['고객명', o => o.customer], ['이메일', o => o.email || ''], ['휴대전화', o => o.phone || ''],
    ['주문번호', o => o.orderNo], ['상품', o => o.plan], ['담당 도사', o => o.teacher], ['주문 금액(원)', o => o.amount],
    ['결제수단', o => o.method ?? ''], ['결제 승인 시각(한국시간)', o => o.paidAt ? displayTime(o.paidAt) : ''], ['결제액(원)', o => o.paidAmount ?? ''],
    ['환불액(원)', o => o.refundAmount ?? ''], ['열어 본 풀이', o => o.viewedReading ?? ''], ['열람 도사', o => o.viewedTeacher ?? ''],
    ['발행 시각(한국시간)', o => o.issuedAt ? displayTime(o.issuedAt) : ''], ['발행번호', o => o.number ?? ''], ['글자 수', o => o.readingChars ?? ''],
    ['처리 상태', o => states[o.state] || o.state], ['고객 질문', o => o.question || '']
  ];
  function escapeCsv(value) {
    let t = String(value);
    if (typeof value !== 'number' && (/^[\s\uFEFF]*[=+@-]/.test(t) || /^[\t\r\n]/.test(t))) t = "'" + t;
    return '"' + t.replaceAll('"', '""') + '"';
  }
  function exportRows(rows) {
    return '\uFEFF' + [csvColumns.map(x => x[0]), ...rows.map(o => csvColumns.map(x => x[1](o)))].map(row => row.map(escapeCsv).join(',')).join('\r\n') + '\r\n';
  }
  function downloadVisible() {
    const url = URL.createObjectURL(new Blob([exportRows(visibleRows)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '사주도사-주문기록-' + todayKey() + '.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ── 목록/통계 ── */
  function queueStats(records) {
    return Object.fromEntries(queues.map(([, k]) => [k, k === 'all' ? records.length : records.filter(o => o.state === k).length]));
  }
  function teacherStats(records) {
    return TEACHERS.map(t => {
      const entries = records.filter(o => o.teacher === t.name);
      const paid = entries.filter(o => o.paidAt && o.paidAmount > 0);
      const gross = paid.reduce((v, o) => v + o.paidAmount, 0);
      const refunded = entries.reduce((v, o) => v + (o.refundAmount || 0), 0);
      return { teacher: t.name, orders: entries.length, approved: paid.length, gross, refunded, net: gross - refunded };
    });
  }
  const node = (tag, value, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; if (value != null) e.textContent = value; return e; };
  function rollup(records) {
    const issued = records.filter(o => o.state === 'issued').length, pending = records.filter(o => o.state === 'pending').length;
    const total = records.filter(o => issueStates.includes(o.state)).reduce((sum, o) => sum + (o.paidAmount || o.amount || 0), 0);
    return { issued, pending, total, orders: records.length };
  }
  function groupProducts(records, catalog) {
    const groups = new Map(catalog.map(p => [p.sku, { ...p, orders: 0 }]));
    for (const order of records) {
      const key = order.sku || JSON.stringify([order.plan, order.price]);
      if (!groups.has(key)) groups.set(key, { sku: key, label: order.plan, price: order.price, orders: 0 });
      groups.get(key).orders++;
    }
    return [...groups.values()];
  }
  function renderProducts(records) {
    const groups = groupProducts(records, PRODUCTS);
    $('product-orders').replaceChildren(...groups.map(g => {
      const item = node('div', null, 'product-row'), title = node('dt'), qty = node('dd', count(g.orders));
      title.append(node('strong', g.label), node('span', money(g.price), 'product-price'));
      item.append(title, qty);
      return item;
    }));
    $('product-sum').textContent = count(groups.reduce((sum, g) => sum + g.orders, 0));
  }
  function findOrders(records, query, state, mode, teacher = 'all') {
    const q = query.trim().toLowerCase();
    return records.filter(o => (mode !== 'issue' || issueStates.includes(o.state)) && (teacher === 'all' || teacher === o.teacher) && (state === 'all' || state === o.state) && [o.id, o.orderNo, o.plan, o.teacher, o.customer, o.email, o.phone, o.viewedReading, o.number].some(x => String(x || '').toLowerCase().includes(q)));
  }

  function detail(order) {
    selected = order;
    $('detail-title').textContent = order.orderNo;
    $('detail-meta').textContent = '주문번호 ' + order.orderNo + ' · 결제·발행 기록은 서버에 저장되어 있습니다.';
    const p = order.paidAt ? (order.state === 'refunded' ? '환불 완료' : '결제 완료') : (states[order.state] || order.state);
    const rows = [
      ['접속 시각', displayTime(order.arrivedAt)], ['고객명', order.customer], ['이메일', order.email || '기록 없음'], ['휴대전화', order.phone || '기록 없음'],
      ['상품', order.plan], ['담당 도사', order.teacher], ['주문 금액', money(order.amount)],
      ['결제 상태', p], ['발행·처리 상태', states[order.state] || order.state], ['결제수단', order.method || '미결제'], ['결제액', order.paidAmount == null ? '미결제' : money(order.paidAmount)],
      ['결제 승인', order.paidAt ? displayTime(order.paidAt) : '기록 없음'], ['환불액', order.refundAmount == null ? '없음' : money(order.refundAmount)],
      ['열어 본 풀이', order.viewedReading ? order.viewedReading + ' · ' + order.viewedTeacher : '아직 열람하지 않음'], ['발행 시각', order.issuedAt ? displayTime(order.issuedAt) : '아직 없음'],
      ['발행번호', order.number || '아직 없음'], ['글자 수', order.readingChars ? fmt.format(order.readingChars) + '자' : '기록 없음'],
      ['결과 메일', order.emailSentAt ? displayTime(order.emailSentAt) + ' 발송' : '발송 기록 없음'],
      ['고객 질문', order.question || '없음'],
      ['발급 실패 사유', order.readingFailure ? reasonLabel(order.readingFailure.reason) : '없음'],
      ['환불 요청', order.readingFailure?.refundStatus==='requested' ? '접수 · 결제 취소 확인 대기' : '접수 기록 없음'],
      ['보완 가능 횟수', canRetryReading(order) ? order.readingProgress.retryRemaining+'회' : '확인된 보완 기회 없음']
    ];
    $('details').replaceChildren(...rows.map(([k, v]) => { const box = node('div'); box.append(node('dt', k), node('dd', v)); return box; }));
    $('detail-note').textContent = order.readingFailure ? '결제가 끝났으나 결과지는 미발급 상태입니다. 보완 재시도는 할 수 없습니다. 고객에게 안내하고 전액 환불 처리를 확인하세요.' : (order.note || (order.state === 'pending' ? '결제는 끝났고 결과지 발행을 기다리는 주문입니다.' : (order.state === 'issue_failed' ? '결제는 끝났지만 풀이 생성에 실패했습니다. 서버에서 보완 가능 횟수가 확인된 경우에만 재시도할 수 있습니다.' : '')));
    const status = $('detail-action-status');
    status.textContent = '';
    const resent = $('detail-resend'), refund = $('detail-refund');
    resent.disabled = !canResend(order);
    resent.textContent = order.state==='issued'?'결과지 메일 다시 보내기':canRetryReading(order)?'부족한 부분 보완 후 메일 발송':'결과지 보완 불가';
    refund.disabled = !order.paidAt || !(order.paidAmount>0) || order.state === 'refunded';
    refund.textContent = '원 결제수단으로 전액 환불 처리';
    $('detail').showModal();
  }

  function row(o) {
    const tr = node('tr'), id = node('td'), payment = node('td'), viewed = node('td'), stateCell = node('td'), action = node('td');
    const visit = node('td', displayTime(o.arrivedAt), 'ledger-time'), name = node('td', o.customer, 'ledger-name');
    id.append(node('span', o.orderNo + ' · ' + o.plan));
    payment.append(node('span', o.paidAmount == null ? '미결제' : (o.method || '결제') + ' · ' + money(o.paidAmount)));
    viewed.append(node('span', o.viewedReading ? o.viewedReading + ' · ' + o.viewedTeacher : '아직 열람하지 않음'));
    const state = node('span', states[o.state] || o.state, 'state'); state.dataset.state = o.state; stateCell.append(state);
    const more = node('button', '상세', 'detail-btn'); more.type = 'button'; more.setAttribute('aria-label', o.orderNo + ' 상세 보기'); more.addEventListener('click', () => detail(o)); action.append(more);
    tr.append(visit, name, id, payment, viewed, stateCell, action); return tr;
  }

  function drill(status = 'all', teacher = 'all') {
    changeView('orders');
    $('filter').value = status; $('teacher-filter').value = teacher; render();
    $('list-title').scrollIntoView({ block: 'start' });
    $('list-title').focus({ preventScroll: true });
  }
  function renderQueues(records) {
    const counts = queueStats(records);
    $('queue-cards').replaceChildren(...queues.map(([label, key]) => {
      const b = node('button', null, 'queue-card');
      b.type = 'button'; b.dataset.queue = key; b.append(node('span', label), node('strong', count(counts[key])));
      b.addEventListener('click', () => drill(key)); return b;
    }));
  }
  function renderTeachers(records) {
    $('teacher-rows').replaceChildren(...teacherStats(records).map(x => {
      const tr = node('tr'), action = node('td'), button = node('button', '주문 보기', 'detail-btn');
      button.type = 'button'; button.setAttribute('aria-label', x.teacher + ' 주문 보기');
      button.addEventListener('click', () => drill('all', x.teacher)); action.append(button);
      tr.append(node('th', x.teacher), node('td', count(x.orders)), node('td', count(x.approved)), node('td', money(x.net)), action);
      tr.firstChild.scope = 'row'; return tr;
    }));
  }
  function periodRecords() {
    if (period === 'day') { const k = todayKey(); return orders.filter(o => kstDayKey(o.arrivedAt) === k); }
    const keys = weekKeys();
    return orders.filter(o => keys.includes(kstDayKey(o.arrivedAt)));
  }
  function render() {
    const records = periodRecords();
    const r = rollup(records);
    const now = new Date();
    const parts = Object.fromEntries(kst.formatToParts(now).map(x => [x.type, x.value]));
    $('summary-title').textContent = period === 'day' ? (Number(parts.month) + '월 ' + Number(parts.day) + '일 운영 요약') : '최근 7일 운영 요약';
    $('m-total').textContent = money(r.total); $('m-count').textContent = count(r.orders); $('m-pending').textContent = count(r.pending); $('m-issued').textContent = count(r.issued);
    renderProducts(records); renderQueues(records); renderTeachers(records);
    const result = findOrders(records, $('search').value, $('filter').value, view, $('teacher-filter').value);
    visibleRows = result; $('export').disabled = !result.length;
    $('rows').replaceChildren(...result.map(row)); $('count').textContent = count(result.length); $('empty').hidden = result.length !== 0;
  }
  function changeView(k) {
    view = k; const keys = views[k];
    $('operations').hidden = k === 'finance'; $('finance').hidden = k !== 'finance';
    $('ops-dashboard').hidden = k !== 'overview';
    $('product-title').closest('section').hidden = k !== 'overview';
    $('page-title').textContent = keys[0]; $('page-lead').textContent = keys[1]; $('list-title').textContent = keys[2];
    document.querySelectorAll('[data-view]').forEach(b => b === document.querySelector('[data-view="' + k + '"]') ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    Array.from($('filter').options).forEach(o => o.disabled = k === 'issue' && o.value !== 'all' && !issueStates.includes(o.value));
    $('search').value = ''; $('filter').value = 'all'; $('teacher-filter').value = 'all'; render();
  }

  /* ── 상세 동작: 재발송·환불 ── */
  async function resendSelected() {
    if (!selected || actionBusy) return;
    const current = orders.find(o=>o.orderId===selected.orderId);
    if(!canResend(current)){ $('detail-action-status').textContent='현재 서버에서 보완 또는 재발송 가능 상태가 확인되지 않았습니다.'; $('detail-resend').disabled=true;return; }
    selected=current;
    const status = $('detail-action-status');
    if (!window.confirm(selected.customer + ' 님(' + selected.orderNo + ')에게 결과지 안내 메일을 다시 보낼까요?')) return;
    actionBusy=true;
    $('detail-resend').disabled = true;
    status.textContent = '메일을 다시 보내는 중입니다…';
    let res;
    try { res = await apiPost('admin-resend', { orderId: selected.orderId }); } catch (_) { res={ok:false,status:0,data:null}; }
    actionBusy=false;
    if (!res.ok || !res.data || !res.data.ok) {
      $('detail-resend').disabled = true;
      status.textContent = '재발송하지 못했습니다: ' + ((res.data && (res.data.message || res.data.error)) || (res.status === 0 ? '서버에 연결하지 못했습니다.' : '다시 시도해 주세요.'));
      return;
    }
    status.textContent = '결과지 안내 메일을 ' + (res.data.to || selected.email || '고객 이메일') + '로 다시 보냈습니다.';
    await loadOrders();
  }
  async function refundSelected() {
    if (!selected || actionBusy) return;
    const current=orders.find(o=>o.orderId===selected.orderId);
    const status = $('detail-action-status');
    if(!current || !current.paidAt || !(current.paidAmount>0) || current.state==='refunded'){status.textContent='환불할 수 있는 결제 상태가 확인되지 않았습니다.'; $('detail-refund').disabled=true;return;}
    selected=current;
    if (!window.confirm(selected.customer + ' 님(' + selected.orderNo + ') 원래 결제수단으로 ' + money(selected.paidAmount) + ' 전액을 취소 요청할까요? 실제 KG이니시스 취소 확인 후에만 환불 완료로 기록됩니다.')) return;
    actionBusy=true;
    $('detail-refund').disabled = true;
    status.textContent = '원 결제수단 취소를 확인하는 중입니다…';
    let res;
    const expected=selected.paidAmount;
    try { res=await apiPost('admin-refund', { orderId:selected.orderId, reason:'관리자 화면에서 전액 환불 처리' }); } catch (_) { res={ok:false,status:0,data:null}; }
    actionBusy=false;
    const x=res.data;
    if(res.ok && x?.ok===true && x.pgCancelled===true && x.status==='refunded' && x.already!==true && x.refundAmount===expected){
      status.textContent='KG이니시스 결제 취소 확인 · 전액 환불 완료 ('+money(expected)+')';
    }else if(x?.error==='pg_refund_not_verified'){
      status.textContent='결제대행사 취소 연결이 준비되지 않았습니다. 환불 완료로 표시하지 않습니다. 고객 요청 및 결제 상태를 확인해 주세요.';
    }else{
      status.textContent='결제 취소 확인 대기 · 환불 완료 여부를 확정하지 못했습니다. 중복 취소를 피하려고 새 요청은 잠시 중지합니다. 주문 상태를 다시 확인해 주세요.';
    }
    await loadOrders();
  }

  /* ── 초기화 ── */
  if (typeof document !== 'undefined') {
    $('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const email = $('loginEmail').value.trim();
      const password = $('loginPassword').value;
      if (!email || !password) { $('loginError').textContent = '이메일과 비밀번호를 모두 입력해 주세요.'; $('loginError').hidden = false; return; }
      doLogin(email, password);
    });
    $('logout').addEventListener('click', () => { clearSession(); showLogin(); $('loginPassword').value = ''; });

    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => changeView(b.dataset.view)));
    ['day', 'week'].forEach(id => $(id).addEventListener('click', () => { period = id; ['day', 'week'].forEach(k => $(k).setAttribute('aria-pressed', String(k === id))); render(); }));
    $('teacher-filter').append(...TEACHERS.map(t => { const opt = node('option', t.name); opt.value = t.name; return opt; }));
    $('teacher-filter').addEventListener('change', render);
    $('overview-sales').addEventListener('click', () => { changeView('finance'); $('daily-sales').scrollIntoView({ block: 'start' }); });
    $('export').addEventListener('click', downloadVisible);
    $('search').addEventListener('input', render); $('filter').addEventListener('change', render);
    $('reset').addEventListener('click', () => { $('search').value = ''; $('filter').value = 'all'; $('teacher-filter').value = 'all'; render(); $('search').focus(); });
    $('detail-resend').addEventListener('click', resendSelected);
    $('detail-refund').addEventListener('click', refundSelected);
    $('detail').addEventListener('close', () => { selected = null; });
    if($('urgent-reading-refresh'))$('urgent-reading-refresh').addEventListener('click',()=>{if(session&&!actionBusy)loadOrders();});
    setInterval(()=>{if(session&&!actionBusy&&!document.hidden)loadOrders();},15000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&!actionBusy)loadOrders();});

    const saved = readSession();
    if (saved) {
      session = saved;
      showApp();
      loadOrders();
      if (['#finance', '#daily-sales'].includes(location.hash)) changeView('finance'); else changeView('overview');
    } else {
      showLogin();
    }
  }

  window.AdminApp = { reload: loadOrders, state: () => ({ orders, session: !!session }) };
  if (typeof module !== 'undefined') module.exports = { PRODUCTS, mapOrder, findOrders, groupProducts, displayTime, exportRows, queueStats, teacherStats };
})();
