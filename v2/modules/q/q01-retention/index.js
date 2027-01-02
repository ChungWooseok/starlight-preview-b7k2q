export const ROUTES = Object.freeze([
  { path: "/benefits/ranking", title: "운세 랭킹", short: "랭킹" },
  { path: "/benefits/attendance", title: "출석·나의 기록", short: "출석·기록" },
  { path: "/benefits/coupons", title: "이용권·쿠폰", short: "이용권·쿠폰" },
  { path: "/benefits/events", title: "이벤트·혜택 안내", short: "이벤트·혜택" },
]);

const PERIODS = Object.freeze([
  { id: "daily", label: "일간" },
  { id: "weekly", label: "주간" },
  { id: "monthly", label: "월간" },
  { id: "cumulative", label: "누적" },
]);

const EVENT_TABS = Object.freeze([
  { id: "active", label: "진행 중" },
  { id: "upcoming", label: "예정" },
  { id: "ended", label: "종료" },
]);

const COUPON_MESSAGES = Object.freeze({
  invalid: "입력한 코드와 일치하는 정보를 찾지 못했어요. 코드 글자를 다시 확인해 주세요.",
  expired: "이 쿠폰은 사용 기간이 지난 상태예요. 이용 가능한 다른 안내를 확인해 주세요.",
  used: "이미 사용한 쿠폰이에요. 이용 기록에서 적용 내역을 확인해 주세요.",
  temporary: "지금은 확인이 잠시 어려워요. 잠시 후 다시 시도해 주세요.",
});

const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

export function normalizeRoute(route) {
  return ROUTES.some((item) => item.path === route) ? route : ROUTES[0].path;
}

export function calendarCells(year, monthIndex, markedDays = []) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const marked = new Set(markedDays);
  const count = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  return Array.from({ length: count }, (_, index) => {
    const day = index - firstDay + 1;
    if (day < 1 || day > daysInMonth) return null;
    return Object.freeze({ day, marked: marked.has(day) });
  });
}

export function couponStatusMessage(status) {
  return COUPON_MESSAGES[status] ?? "안내를 확인할 수 없어요. 입력 내용을 다시 확인해 주세요.";
}

const routeTitle = (path) => ROUTES.find((item) => item.path === path)?.title ?? ROUTES[0].title;
const activeAttr = (selected, value) => selected === value ? ' aria-pressed="true"' : ' aria-pressed="false"';

function pageLead(number, title, description) {
  return `<div class="q01-page-lead"><span class="q01-eyebrow"><span>${number}</span> 사주도사 · 나의 기록</span><h2>${title}</h2><p>${description}</p></div>`;
}

function rankingPage(state) {
  const selected = PERIODS.find((item) => item.id === state.period) ?? PERIODS[0];
  return `${pageLead("01", "운세 랭킹", "순위를 서두르기보다, 오늘 내게 맞는 흐름을 차분히 살펴보세요.")}
    <div class="q01-pill-switch" role="group" aria-label="랭킹 기간">
      ${PERIODS.map((item) => `<button type="button" data-action="period" data-period="${item.id}"${activeAttr(state.period, item.id)}>${item.label}</button>`).join("")}
    </div>
    <section class="q01-card q01-ranking-card" aria-labelledby="q01-ranking-state">
      <div class="q01-card-ornament" aria-hidden="true">운</div>
      <span class="q01-status q01-status-pending">집계 전</span>
      <p class="q01-card-kicker">${selected.label} 흐름</p>
      <h3 id="q01-ranking-state">아직 집계 자료가 없어요</h3>
      <p>실제 참여 자료가 연결되기 전에는 순위나 점수를 만들지 않습니다. 자료가 모이면 산정 기준과 함께 안내할게요.</p>
      <div class="q01-rule-note"><span aria-hidden="true">◈</span> 산정 기준 · 운영 정책 확정 후 공개</div>
    </section>
    <aside class="q01-soft-note"><strong>나의 흐름부터 이어가 볼까요?</strong><p>다른 사람과 비교하는 대신, 오늘 살펴본 운세와 나의 기록을 함께 확인할 수 있어요.</p><button type="button" class="q01-text-button" data-route="/benefits/attendance">출석·나의 기록 보기 <span aria-hidden="true">→</span></button></aside>`;
}

function attendancePage(state) {
  const monthDate = new Date(2027, state.monthOffset, 1);
  const year = monthDate.getFullYear();
  const monthIndex = monthDate.getMonth();
  const monthName = `${year}년 ${monthIndex + 1}월`;
  const marks = monthOffsetMarks(state.monthOffset);
  const cells = calendarCells(year, monthIndex, marks);
  const weekdayLabels = ["일", "월", "화", "수", "목", "금", "토"];
  const calendar = cells.map((cell) => {
    if (!cell) return '<span class="q01-calendar-cell q01-calendar-blank" aria-hidden="true"></span>';
    const marked = cell.marked;
    return `<span class="q01-calendar-cell${marked ? " is-sample-mark" : ""}"${marked ? ` aria-label="${monthName} ${cell.day}일, 예시 출석"` : ` aria-label="${monthName} ${cell.day}일"`}>
      <span>${cell.day}</span>${marked ? '<i aria-hidden="true">•</i>' : ""}
    </span>`;
  }).join("");
  const samples = state.monthOffset === 0 ? [
    { date: "2027.01.02", title: "오늘의 운세", meta: "예시 이용 기록" },
    { date: "2027.01.01", title: "행운 리포트", meta: "예시 이용 기록" },
  ] : [];
  return `${pageLead("02", "출석·나의 기록", "다시 돌아온 날과 살펴본 주제를 한눈에 모아 보는 자리예요.")}
    <div class="q01-demo-banner"><span class="q01-status q01-status-demo">예시 화면</span><p>실제 출석과 이용 기록을 제공하기 전의 예시예요. 출석 처리나 기록 저장은 하지 않습니다.</p></div>
    <section class="q01-card q01-calendar-card" aria-labelledby="q01-calendar-title">
      <div class="q01-calendar-head"><div><p class="q01-card-kicker">나의 달력</p><h3 id="q01-calendar-title">${monthName}</h3></div><div class="q01-month-controls"><button type="button" data-action="month-prev" aria-label="지난달 보기">‹</button><button type="button" data-action="month-next" aria-label="다음 달 보기">›</button></div></div>
      <div class="q01-calendar-grid q01-weekdays" aria-hidden="true">${weekdayLabels.map((day) => `<span>${day}</span>`).join("")}</div>
      <div class="q01-calendar-grid" role="group" aria-label="${monthName} 예시 출석 달력">${calendar}</div>
      <div class="q01-calendar-legend"><span class="q01-mark-dot" aria-hidden="true"></span> 예시 출석 표시</div>
    </section>
    <section class="q01-card q01-history-card" aria-labelledby="q01-history-title"><div class="q01-section-head"><div><p class="q01-card-kicker">최근에 살펴본 내용</p><h3 id="q01-history-title">나의 이용 기록</h3></div><span class="q01-status q01-status-demo">예시</span></div>
      ${samples.length ? `<ul class="q01-record-list">${samples.map((item) => `<li><span class="q01-record-mark" aria-hidden="true">·</span><div><strong>${item.title}</strong><span>${item.meta}</span></div><time>${item.date}</time></li>`).join("")}</ul>` : '<div class="q01-empty"><strong>이 달의 예시 기록이 없어요</strong><p>새로운 기록이 연결되면 이곳에서 확인할 수 있습니다.</p></div>'}
    </section>
    <aside class="q01-soft-note"><strong>오늘의 흐름을 이어서 살펴보세요</strong><p>원하는 기간의 랭킹 현황과 산정 기준 안내를 확인할 수 있어요.</p><button type="button" class="q01-text-button" data-route="/benefits/ranking">운세 랭킹 보기 <span aria-hidden="true">→</span></button></aside>`;
}

function monthOffsetMarks(offset) {
  if (offset === 0) return [1, 2, 7, 12, 23];
  if (offset === -1) return [4, 10, 18];
  if (offset === 1) return [3, 8, 15];
  return [];
}

function couponsPage(state) {
  return `${pageLead("03", "이용권·쿠폰", "보유한 안내를 확인하고, 필요한 혜택을 놓치지 않도록 모아둘 화면이에요.")}
    <div class="q01-demo-banner"><span class="q01-status q01-status-pending">준비 중</span><p>실제 이용권·쿠폰 조회와 사용은 준비 중이에요.</p></div>
    <section class="q01-card q01-wallet-card" aria-labelledby="q01-wallet-title"><div class="q01-wallet-top"><div class="q01-wallet-seal" aria-hidden="true">福</div><div><p class="q01-card-kicker">나의 보유 혜택</p><h3 id="q01-wallet-title">이용권 조회 준비 중</h3></div></div><p>실제 쿠폰이나 이용권을 발급·사용하지 않습니다. 서비스가 준비되면 유효기간과 상태를 확인할 수 있어요.</p><span class="q01-wallet-line">아직 이용권을 발급하거나 사용할 수 없어요.</span></section>
    <section class="q01-card q01-wallet-samples" aria-labelledby="q01-wallet-samples-title"><div class="q01-section-head"><div><p class="q01-card-kicker">보유 목록 화면</p><h3 id="q01-wallet-samples-title">이용권·쿠폰 예시</h3></div><span class="q01-status q01-status-demo">예시</span></div><p>아래는 보유 내역이 아닌 화면 구성 예시예요.</p><ul class="q01-record-list"><li><span class="q01-record-mark" aria-hidden="true">·</span><div><strong>이용권 예시</strong><span>유효기간 예시 · 2027.02.28까지</span></div><span class="q01-status q01-status-demo">사용 전 예시</span></li><li><span class="q01-record-mark" aria-hidden="true">·</span><div><strong>쿠폰 예시</strong><span>유효기간 예시 · 2026.12.31까지</span></div><span class="q01-status q01-status-pending">만료 예시</span></li></ul></section>
    <section class="q01-card q01-code-card" aria-labelledby="q01-code-title"><p class="q01-card-kicker">코드 확인 화면</p><h3 id="q01-code-title">코드 확인 예시</h3><p>아직 실제 쿠폰을 확인하거나 사용할 수 없어요. 실제 쿠폰 대신 예시 코드만 입력해 주세요.</p><form class="q01-code-form" data-form="coupon"><label for="q01-coupon-code">예시 코드</label><div class="q01-code-row"><input id="q01-coupon-code" name="code" autocomplete="off" maxlength="40" placeholder="예: TEST-0000" aria-describedby="q01-coupon-help"><button type="submit">확인</button></div><span id="q01-coupon-help" class="q01-help-text">입력값은 이 화면 안에서만 사용하고 저장·전송하지 않아요.</span></form><p class="q01-live-message" id="q01-coupon-message" role="status" aria-live="polite">${escapeHTML(state.couponMessage)}</p></section>
    <details class="q01-card q01-examples-card"${state.exampleOpen ? " open" : ""}><summary>상태별 안내 문구 예시 보기</summary><p class="q01-help-text">아래는 화면 문구 예시입니다. 쿠폰을 실제로 판정하거나 바꾸지 않아요.</p><div class="q01-example-actions">${[
      ["invalid", "잘못된 코드"], ["expired", "기간 만료"], ["used", "이미 사용"], ["temporary", "일시 확인 실패"],
    ].map(([id, label]) => `<button type="button" data-action="coupon-state" data-state="${id}">${label}</button>`).join("")}</div><p class="q01-live-message" role="status" aria-live="polite">${escapeHTML(state.exampleMessage)}</p></details>
    <aside class="q01-soft-note"><strong>혜택 안내가 궁금하신가요?</strong><p>운영 조건이 확정된 소식만 확인할 수 있도록 준비하고 있어요.</p><button type="button" class="q01-text-button" data-route="/benefits/events">이벤트·혜택 안내 보기 <span aria-hidden="true">→</span></button></aside>`;
}

function eventsPage(state) {
  return `${pageLead("04", "이벤트·혜택 안내", "확인된 내용만 담아, 참여 조건과 다음 동선을 또렷하게 안내할게요.")}
    <div class="q01-pill-switch" role="group" aria-label="이벤트 상태">
      ${EVENT_TABS.map((item) => `<button type="button" data-action="event-tab" data-event-tab="${item.id}"${activeAttr(state.eventTab, item.id)}>${item.label}</button>`).join("")}
    </div>
    <section class="q01-card q01-events-empty" aria-live="polite"><div class="q01-card-ornament" aria-hidden="true">소</div><span class="q01-status q01-status-pending">안내 대기</span><h3>${EVENT_TABS.find((item) => item.id === state.eventTab)?.label ?? "진행 중"} 안내가 아직 없어요</h3><p>혜택·기간·대상은 운영에서 확정한 뒤 표시합니다. 지금은 임의의 일정이나 보상을 안내하지 않아요.</p><button type="button" class="q01-secondary-button" data-action="event-detail">상세 안내 구조 보기 <span aria-hidden="true">＋</span></button>
    ${state.detailOpen ? `<div class="q01-detail-preview"><p class="q01-card-kicker">화면 구조 미리보기 · 운영 안내 미등록</p><dl><div><dt>이용 조건</dt><dd>확정된 안내 연결 후 표시</dd></div><div><dt>기간</dt><dd>확정된 안내 연결 후 표시</dd></div><div><dt>대상</dt><dd>확정된 안내 연결 후 표시</dd></div><div><dt>혜택</dt><dd>확정된 안내 연결 후 표시</dd></div></dl><p class="q01-help-text">등록된 이벤트나 경품이 있다는 뜻은 아닙니다.</p><button type="button" class="q01-primary-button" data-route="/benefits/coupons">이용권·쿠폰 안내 보기</button></div>` : ""}
    </section>
    <aside class="q01-soft-note"><strong>안내가 등록되면 이곳에서 확인해요</strong><p>상세 조건을 읽은 다음 이용권·쿠폰 화면으로 이동할 수 있도록 연결해 두었습니다.</p><button type="button" class="q01-text-button" data-route="/benefits/coupons">이용권·쿠폰 보기 <span aria-hidden="true">→</span></button></aside>`;
}

export function pageMarkup(route, state = {}) {
  const path = normalizeRoute(route);
  if (path === "/benefits/attendance") return attendancePage({ monthOffset: 0, ...state });
  if (path === "/benefits/coupons") return couponsPage({ couponMessage: "", exampleMessage: "", ...state });
  if (path === "/benefits/events") return eventsPage({ eventTab: "active", detailOpen: false, ...state });
  return rankingPage({ period: "daily", ...state });
}

function shellMarkup(route, state) {
  const nav = ROUTES.map((item) => `<button type="button" class="q01-nav-item" data-route="${item.path}"${route === item.path ? ' aria-current="page"' : ""}><span class="q01-nav-index">${String(ROUTES.indexOf(item) + 1).padStart(2, "0")}</span><span>${item.short}</span></button>`).join("");
  return `<div class="q01">
    <header class="q01-header"><button type="button" class="q01-home-link" data-route="/">처음으로 <span aria-hidden="true">↗</span></button><div class="q01-brand-line"><span class="q01-brand-mark" aria-hidden="true">사</span><div><p class="q01-brand-name">사주도사 <span>혜택·재방문</span></p><h1>오늘의 흐름을 이어가요</h1></div></div><p class="q01-header-copy">운세를 살펴보고, 나만의 기록과 안내를 한곳에서 이어 볼 수 있어요.</p></header>
    <nav class="q01-nav" aria-label="혜택과 재방문 메뉴">${nav}</nav>
    <main class="q01-main" tabindex="-1" aria-label="${escapeHTML(routeTitle(route))}">${pageMarkup(route, state)}</main>
    <footer class="q01-footer"><span class="q01-footer-mark" aria-hidden="true">◈</span><span>사주도사 · 확인된 내용만 차분히 안내합니다</span></footer>
  </div>`;
}

export function mount(root, context = {}) {
  if (!root || typeof root !== "object") throw new TypeError("Q01 mount에는 루트 요소가 필요합니다.");
  let route = normalizeRoute(context.route);
  const state = { period: "daily", monthOffset: 0, eventTab: "active", detailOpen: false, couponMessage: "", exampleMessage: "", exampleOpen: false };

  const render = (focusAction = "") => {
    root.innerHTML = shellMarkup(route, state);
    if (focusAction) root.querySelector(`[data-action="${focusAction}"]`)?.focus();
  };
  const navigate = (nextRoute) => {
    if (nextRoute !== "/" && !ROUTES.some((item) => item.path === nextRoute)) return;
    if (typeof context.navigate === "function") context.navigate(nextRoute);
    else {
      route = nextRoute;
      render();
    }
  };
  const onClick = (event) => {
    const button = event.target?.closest?.("button");
    if (!button || !root.contains(button)) return;
    if (button.dataset.route) {
      event.preventDefault();
      navigate(button.dataset.route);
      return;
    }
    const action = button.dataset.action;
    if (action === "period") state.period = button.dataset.period;
    else if (action === "month-prev") state.monthOffset = Math.max(-12, state.monthOffset - 1);
    else if (action === "month-next") state.monthOffset = Math.min(12, state.monthOffset + 1);
    else if (action === "event-tab") { state.eventTab = button.dataset.eventTab; state.detailOpen = false; }
    else if (action === "event-detail") state.detailOpen = !state.detailOpen;
    else if (action === "coupon-state") { state.exampleMessage = couponStatusMessage(button.dataset.state); state.exampleOpen = true; }
    else return;
    render(action);
  };
  const onSubmit = (event) => {
    const form = event.target;
    if (!form?.matches?.('[data-form="coupon"]')) return;
    event.preventDefault();
    const input = form.elements.code;
    state.couponMessage = input?.value?.trim()
      ? "실제 쿠폰은 확인하거나 사용하지 않았어요. 예시 코드의 입력값도 저장·전송하지 않았습니다."
      : "예시 코드를 입력해 주세요. 실제 쿠폰 코드는 확인되지 않습니다.";
    render("coupon-state");
  };

  root.addEventListener("click", onClick);
  root.addEventListener("submit", onSubmit);
  render();
  try { context.emit?.({ type: "module-ready" }); } catch { /* 개발 셸 알림 실패는 화면 동작에 영향을 주지 않습니다. */ }
  return () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("submit", onSubmit);
    root.replaceChildren();
  };
}
