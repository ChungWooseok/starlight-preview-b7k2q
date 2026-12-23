'use strict';
/* 관리자 > 일별 매출 추이 · 상품별 판매 실적 (2026-12-22 v4 실전 준비본)
 * 서버에서 불러온 실주문(window.ADMIN_DATA.orders)으로 계산합니다. */
(() => {
  const ms = 86400000;
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const toKst = t => Date.parse(t) + 9 * 3600000;
  function dailySeries(orders, anchor, days, previous = false) {
    const end = Date.parse(anchor + 'T00:00:00Z') - (previous ? days * ms : 0);
    const daily = Array.from({ length: days }, (_, i) => ({ date: iso(end - (days - i - 1) * ms), gross: 0, refunds: 0, paidCount: 0 }));
    const byDay = new Map(daily.map(d => [d.date, d]));
    for (const order of orders || []) {
      const pay = toKst(order.paidAt), refund = toKst(order.refundedAt);
      if (Number.isFinite(pay) && order.paidAmount > 0) { const x = byDay.get(iso(pay)); if (x) { x.gross += order.paidAmount; x.paidCount++; } }
      if (Number.isFinite(refund) && order.refundAmount > 0) { const x = byDay.get(iso(refund)); if (x) x.refunds += order.refundAmount; }
    }
    return daily;
  }
  function productSales(orders, catalog, start, end) {
    const groups = new Map(catalog.map(p => [p.sku, { sku: p.sku, label: p.label, paid: 0, gross: 0 }]));
    for (const o of orders || []) {
      const ts = toKst(o.paidAt);
      if (!Number.isFinite(ts) || !(o.paidAmount > 0)) continue;
      const d = iso(ts); if (d < start || d > end) continue;
      const sku = o.sku || o.plan;
      if (!groups.has(sku)) groups.set(sku, { sku, label: o.plan, paid: 0, gross: 0 });
      const g = groups.get(sku); g.paid++; g.gross += o.paidAmount;
    }
    return [...groups.values()].map(g => ({ ...g, average: g.paid ? Math.round(g.gross / g.paid) : null }));
  }
  if (typeof module !== 'undefined') module.exports = { dailySeries, productSales };
  if (typeof document === 'undefined') return;

  const el = id => document.getElementById(id), g = el('sales-graph'), slider = el('sales-date'), fmt = new Intl.NumberFormat('ko-KR'), won = x => fmt.format(x) + '원';
  const W = 720, L = 74, R = 690, T = 16, B = 216;
  let records = [], prev = [], days = 7, marker, cursor, high = 1, prevAvailable = false;
  const x = i => L + (R - L) * i / (days - 1), y = n => B - (B - T) * n / high;
  const short = d => d.slice(5).replace('-', '/');
  const todayKst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  function dataOrders() { return (window.ADMIN_DATA && Array.isArray(window.ADMIN_DATA.orders)) ? window.ADMIN_DATA.orders : []; }
  function catalog() { return (window.ADMIN_DATA && Array.isArray(window.ADMIN_DATA.products)) ? window.ADMIN_DATA.products : [{ sku: 'basic', label: '기본 풀이', price: 10000 }, { sku: 'premium', label: '종합 풀이', price: 30000 }]; }
  function svg(tag, attrs, txt) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (txt !== undefined) n.textContent = txt; g.append(n); return n;
  }
  function pick(i) {
    const index = Math.max(0, Math.min(days - 1, i)); const d = records[index];
    if (!marker || !cursor || !d) return;
    marker.setAttribute('cx', x(index)); marker.setAttribute('cy', y(d.gross));
    cursor.setAttribute('x1', x(index)); cursor.setAttribute('x2', x(index));
    slider.value = index; slider.setAttribute('aria-valuetext', d.date + ' 결제 ' + won(d.gross));
    el('sales-picked-date').textContent = d.date;
    el('sales-picked-gross').textContent = '결제 ' + won(d.gross) + ' · ' + d.paidCount + '건';
    el('sales-picked-refunds').textContent = '환불 ' + won(d.refunds);
    el('sales-picked-net').textContent = '차감 후 ' + won(d.gross - d.refunds);
  }
  const popup = el('sales-tooltip'), plot = el('sales-plot');
  function showPopup(i, m) {
    const selected = Math.max(0, Math.min(days - 1, i)), d = records[selected];
    if (!d) return;
    el('sales-tip-date').textContent = d.date;
    el('sales-tip-value').textContent = won(d.gross);
    el('sales-tip-prev').textContent = prevAvailable ? '이전 같은 위치: ' + won(prev[selected].gross) : '';
    const position = new DOMPoint(x(selected), y(d.gross)).matrixTransform(m), bounds = plot.getBoundingClientRect();
    const rel = position.x - bounds.left;
    popup.hidden = false;
    const w = popup.offsetWidth, h = popup.offsetHeight;
    const left = rel + 14 + w <= bounds.width ? rel + 14 : rel - w - 14;
    popup.style.left = Math.max(4, Math.min(bounds.width - w - 4, left)) + 'px';
    popup.style.top = Math.max(4, Math.min(bounds.height - h - 4, position.y - bounds.top - h / 2)) + 'px';
  }
  function draw() {
    popup.hidden = true;
    const orders = dataOrders();
    const anchor = el('finance-date').value || todayKst();
    records = dailySeries(orders, anchor, days); prev = dailySeries(orders, anchor, days, true);
    prevAvailable = prev.some(x => x.paidCount || x.refunds);
    const groups = productSales(orders, catalog(), records[0].date, records.at(-1).date);
    const combined = groups.reduce((a, g) => ({ paid: a.paid + g.paid, gross: a.gross + g.gross }), { paid: 0, gross: 0 });
    const row = (label, paid, average, gross) => {
      const tr = document.createElement('tr');
      [label, paid + '건', average === null ? '—' : won(average), won(gross)].forEach((value, i) => {
        const td = document.createElement(i ? 'td' : 'th'); if (!i) td.scope = 'row'; td.textContent = value; tr.append(td);
      }); return tr;
    };
    el('sales-by-product').replaceChildren(...groups.map(g => row(g.label, g.paid, g.average, g.gross)));
    el('sales-product-total').replaceChildren(row('합계', combined.paid, combined.paid ? Math.round(combined.gross / combined.paid) : null, combined.gross));
    const values = records.map(x => x.gross), top = Math.max(...values, ...prev.map(x => x.gross));
    const scale = top ? 10 ** Math.max(0, Math.floor(Math.log10(top)) - 1) : 100;
    high = Math.max(scale * 4, Math.ceil(top / (scale * 4)) * scale * 4);
    el('sales-range').textContent = records[0].date + ' ~ ' + records.at(-1).date + ' · 한국시간 기준';
    el('sales-total').textContent = won(values.reduce((x, y) => x + y, 0));
    el('sales-minmax').textContent = won(Math.min(...values)) + ' ~ ' + won(Math.max(...values));
    el('sales-prev-note').textContent = prevAvailable ? '┄ 이전 같은 길이의 기간' : '이전 기간에 결제 기록 없음';
    g.replaceChildren();
    for (let j = 0; j <= 4; j++) {
      const v = j * high / 4; svg('line', { x1: L, y1: y(v), x2: R, y2: y(v), class: 'sales-grid' });
      svg('text', { x: L - 9, y: y(v) + 4, 'text-anchor': 'end', class: 'sales-axis' }, v === 0 ? '0원' : fmt.format(v) + '원');
    }
    for (const i of new Set(Array.from({ length: 6 }, (_, j) => Math.round(j * (days - 1) / 5)))) {
      svg('text', { x: x(i), y: 243, 'text-anchor': 'middle', class: 'sales-axis' }, short(records[i].date));
    }
    const line = (series, cls) => svg('polyline', { points: series.map((d, i) => x(i) + ',' + y(d.gross)).join(' '), class: cls, fill: 'none' });
    if (prevAvailable) line(prev, 'sales-line-previous');
    line(records, 'sales-line-current');
    if (days === 7) records.forEach((d, i) => svg('circle', { cx: x(i), cy: y(d.gross), r: 3.5, class: 'sales-point' }));
    cursor = svg('line', { x1: L, y1: T, x2: L, y2: B, class: 'sales-cursor' });
    marker = svg('circle', { cx: L, cy: B, r: 6, class: 'sales-marker' });
    slider.max = days - 1; pick(days - 1);
  }
  slider.addEventListener('input', () => { popup.hidden = true; pick(Number(slider.value)); });
  const point = e => { const m = g.getScreenCTM(); if (!m) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); const i = Math.round((p.x - L) * (days - 1) / (R - L)); pick(i); showPopup(i, m); };
  g.addEventListener('pointerdown', point); g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') popup.hidden = true; });
  g.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e); });
  document.querySelectorAll('[data-sales-days]').forEach(btn => btn.addEventListener('click', () => {
    days = Number(btn.dataset.salesDays); document.querySelectorAll('[data-sales-days]').forEach(b => b.setAttribute('aria-pressed', String(btn === b))); draw();
  }));
  el('finance-date').addEventListener('change', draw);
  window.addEventListener('admin:data', draw);
  window.AdminSales = { refresh: draw };
  draw();
})();
