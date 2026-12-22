'use strict';
/* 관리자 > 매출·지출 (2026-12-22 v4 실전 준비본)
 * - 결제·환불 금액은 서버에서 불러온 실주문(window.ADMIN_DATA.orders)으로 계산합니다.
 * - 운영비(지출)는 관리자가 직접 적어 넣는 기록이며 이 브라우저(localStorage)에만 저장됩니다. */
(() => {
  const CATEGORIES = ['AI 구동료', '도메인', '서버·호스팅', '결제 수수료', '기타'];
  const key = 'sajudosa-admin-expenses-v1';
  const dayKey = iso => new Date(Date.parse(iso) + 9 * 3600000).toISOString().slice(0, 10);
  const isoDate = d => d.toISOString().slice(0, 10);
  const todayKst = () => dayKey(new Date().toISOString());
  function windowFor(date, mode) {
    const d = new Date(date + 'T00:00:00Z');
    const s = new Date(d), e = new Date(d);
    if (mode === 'week') { s.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); e.setTime(+s); e.setUTCDate(s.getUTCDate() + 6); }
    if (mode === 'month') { s.setUTCDate(1); e.setUTCMonth(d.getUTCMonth() + 1, 0); }
    return [isoDate(s), isoDate(e)];
  }
  const lineTotal = x => Math.round(x.qty * x.rate);
  function aggregate(orders, expenses, date, mode) {
    const [start, end] = windowFor(date, mode);
    const inRange = x => x >= start && x <= end;
    const inTime = x => x && Number.isFinite(Date.parse(x)) && inRange(dayKey(x));
    orders = Array.isArray(orders) ? orders : [];
    const approved = orders.filter(o => inTime(o.paidAt) && o.paidAmount > 0);
    const gross = approved.reduce((n, o) => n + o.paidAmount, 0);
    const refunds = orders.filter(o => inTime(o.refundedAt) && o.refundAmount > 0).reduce((n, o) => n + o.refundAmount, 0);
    const lines = expenses.filter(x => inRange(x.date)).sort((a, b) => b.date.localeCompare(a.date));
    const cost = lines.reduce((n, x) => n + lineTotal(x), 0), fromPayments = gross - refunds;
    return { start, end, gross, refunds, cost, fromPayments, left: fromPayments - cost, paid: approved.length, average: approved.length ? Math.round(cost / approved.length) : null, lines };
  }
  if (typeof module !== 'undefined') module.exports = { aggregate, windowFor, dayKey, lineTotal };

  if (typeof document === 'undefined') return;
  const el = id => document.getElementById(id), fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }), won = x => fmt.format(x) + '원';
  let mode = 'day', added = [];
  try { const data = JSON.parse(localStorage.getItem(key)); if (Array.isArray(data)) added = data; } catch {}
  const today = todayKst();
  const date = el('finance-date');
  date.value = today; date.max = today;
  el('expense-date').value = today; el('expense-date').max = today;
  function td(value) { const n = document.createElement('td'); n.textContent = value; return n; }
  function currentOrders() { return (window.ADMIN_DATA && Array.isArray(window.ADMIN_DATA.orders)) ? window.ADMIN_DATA.orders : []; }
  function render() {
    const result = aggregate(currentOrders(), added, date.value || today, mode);
    el('finance-range').textContent = result.start === result.end ? result.start : result.start + ' ~ ' + result.end;
    for (const [id, v] of Object.entries({ gross: result.gross, refunds: result.refunds, net: result.fromPayments, cost: result.cost, left: result.left, avg: result.average })) {
      el('finance-' + id).textContent = v === null ? '계산 대상 없음' : won(v);
    }
    el('finance-paid').textContent = '승인 ' + result.paid + '건';
    el('expenses-rows').replaceChildren(...result.lines.map(x => {
      const tr = document.createElement('tr');
      tr.append(td(x.date), td(x.category), td(x.label), td(fmt.format(x.qty) + ' ' + x.unit), td(won(x.rate) + ' / ' + x.unit), td(won(lineTotal(x))));
      if (x.localId) {
        const cell = td(''), button = document.createElement('button');
        button.type = 'button'; button.className = 'detail-btn'; button.textContent = '삭제'; button.setAttribute('aria-label', x.label + ' 지출 삭제');
        button.onclick = () => { added = added.filter(row => row.localId !== x.localId); persist('지출 기록을 삭제했습니다.'); render(); };
        cell.append(button); tr.append(cell);
      } else tr.append(td(''));
      return tr;
    }));
    el('expenses-empty').hidden = result.lines.length > 0;
  }
  function persist(message) {
    try { localStorage.setItem(key, JSON.stringify(added)); el('expense-status').textContent = message + ' 이 브라우저에만 반영됩니다.'; }
    catch { el('expense-status').textContent = message + ' 브라우저 저장이 제한되어 새로고침하면 초기화됩니다.'; }
  }
  document.querySelectorAll('[data-fin-period]').forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.finPeriod;
    document.querySelectorAll('[data-fin-period]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    render();
  }));
  date.addEventListener('change', render);
  el('expense-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = new FormData(e.target), qty = Number(form.get('qty')), rate = Number(form.get('rate'));
    const record = { date: String(form.get('date')), category: String(form.get('category')), label: String(form.get('label')).trim(), qty, unit: String(form.get('unit')), rate, localId: crypto.randomUUID() };
    if (!record.label || !CATEGORIES.includes(record.category) || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(rate) || rate < 0 || !Number.isSafeInteger(lineTotal(record))) return;
    added.push(record); date.value = record.date; persist('지출 기록을 추가했습니다.'); render(); e.target.reset(); el('expense-date').value = record.date;
  });
  window.addEventListener('admin:data', render);
  window.AdminFinance = { refresh: render };
  render();
})();
