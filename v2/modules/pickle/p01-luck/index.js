// =====================================================================
// 사주도사 v2 · 독립 모듈 P01 — 행운 리포트 · 생활 운세 (pickle)
// 버전: 1.0.3 / 계약: 모듈형 통합시안 v1.3 (PM Shell Contract)
// - v1.0.3: 키보드 건너뛰기 접근성을 유지하며 상단 겹침과 SPA 주소 이동 문제를 수정했습니다.
// - v1.0.2: 홈에서 선택한 꿈 검색어를 자동 검색하고, 심리풀이 5개 주제의 개별 질문·결과를 제공합니다.
// - v1.0.1: 음력 생일(profile.calendar=lunar/leap 등)에서 띠·별자리·탄생석·전생을 원시 생일값으로
//   잘못 자동선택하던 문제를 고쳤습니다. PM 엔진이 해석한 context.facts.zodiac/pillars.year 및
//   양력 날짜(facts.solar/solarDate 등)만 사용하고, 해석값이 없으면 자동선택을 하지 않습니다.
// - 22개 공식 P01 경로(/luck/*)와 context.route 초기 진입 라우팅을 지원합니다.
// - 사주 계산·만세력·명식은 직접 계산하지 않고 context.facts 를 읽기만 합니다.
// - context.profile / context.facts / context.route 는 읽기 전용입니다.
// - mount(root, context) 는 정리 함수 cleanup() => void 를 반환합니다.
// - 이벤트는 context.emit({ type: 'module-ready' | 'result-ready' | 'module-error', ... }) 로 보냅니다.
// - 모든 스타일은 style.css 의 .p01-luck 범위 안에서만 동작합니다 (Shadow DOM 안전).
// =====================================================================

const MODULE_ID = 'p01-luck';
const VERSION = '1.0.3';

/* ------------------------------------------------------------------ */
/* 공식 경로 · 메뉴 정의 (PM routes.js 의 P01 22개 경로와 일치)        */
/* ------------------------------------------------------------------ */

const ROUTES = [
  { view: 'report', route: '/luck/report', title: '행운 리포트' },
  { view: 'style', route: '/luck/style', title: '행운의 색·옷차림' },
  { view: 'food', route: '/luck/food', title: '행운의 음식' },
  { view: 'number', route: '/luck/number', title: '행운 번호' },
  { view: 'social', route: '/luck/social', title: '인간관계 팁' },
  { view: 'sports', route: '/luck/sports', title: '야구·골프 운세' },
  { view: 'fortune', route: '/luck/fortune', title: '천생복덕운' },
  { view: 'clearing', route: '/luck/clearing', title: '살풀이' },
  { view: 'move', route: '/luck/move', title: '이사·택일' },
  { view: 'charm', route: '/luck/charm', title: '행운 부적' },
  { view: 'dream', route: '/luck/dream', title: '꿈해몽·태몽' },
  { view: 'psychology', route: '/luck/psychology', title: '심리풀이·능력 평가' },
  { view: 'face', route: '/luck/face', title: '전통 관상' },
  { view: 'zodiac', route: '/luck/zodiac', title: '띠 운세' },
  { view: 'stars', route: '/luck/stars', title: '별자리 운세' },
  { view: 'season', route: '/luck/season', title: '계절운' },
  { view: 'past-life', route: '/luck/past-life', title: '전생운' },
  { view: 'birthstone', route: '/luck/birthstone', title: '탄생석' },
  { view: 'wish', route: '/luck/wish', title: '소원 기록' },
  { view: 'decision', route: '/luck/decision', title: '고민 조언' },
  { view: 'cookie', route: '/luck/cookie', title: '포춘쿠키' },
  { view: 'money', route: '/luck/money', title: '생활 재테크·부동산 참고' },
];

const ROUTE_BY_VIEW = {};
ROUTES.forEach((r) => { ROUTE_BY_VIEW[r.view] = r.route; });

const MENU_GROUPS = ['오늘의 행운', '생활 운세', '띠·별자리·계절', '기록과 조언'];

// 고객 화면에는 자연스러운 안내 문구만 노출합니다. (내부 실제/예시/미구현 구분은 README·tests.md 참고)
const MENU_META = {
  style: { icon: '色', title: '행운의 색·옷차림', short: '오늘의 행운색과 코디 포인트', badge: '참고 정보', badgeType: 'example', group: '오늘의 행운' },
  food: { icon: '味', title: '행운의 음식', short: '오늘의 기운에 맞는 음식과 식탁 팁', badge: '참고 정보', badgeType: 'example', group: '오늘의 행운' },
  number: { icon: '數', title: '행운 번호', short: '1~45 중 6개 번호 뽑기', badge: '오락 정보', badgeType: 'fun', group: '오늘의 행운' },
  social: { icon: '緣', title: '인간관계 팁', short: '오늘의 관계 팁과 상황별 한마디', badge: '참고 정보', badgeType: 'example', group: '오늘의 행운' },
  sports: { icon: '球', title: '야구·골프 운세', short: '야구·골프·러닝·등산·낚시 취미 팁', badge: '오락 정보', badgeType: 'fun', group: '오늘의 행운' },
  fortune: { icon: '福', title: '천생복덕운', short: '타고난 복 유형 안내', badge: '문화 콘텐츠', badgeType: 'example', group: '생활 운세' },
  clearing: { icon: '解', title: '살풀이', short: '부담 없는 마음 정리 안내', badge: '문화 콘텐츠', badgeType: 'example', group: '생활 운세' },
  move: { icon: '移', title: '이사·택일', short: '날짜 선택 · 이사 준비 체크리스트', badge: '참고 정보', badgeType: 'example', group: '생활 운세' },
  charm: { icon: '符', title: '행운 부적', short: '오늘의 다짐 부적 뽑기', badge: '오락 정보', badgeType: 'fun', group: '생활 운세' },
  dream: { icon: '夢', title: '꿈해몽·태몽', short: '꿈 키워드로 찾아보기', badge: '재미로 보는 참고', badgeType: 'example', group: '생활 운세' },
  psychology: { icon: '心', title: '심리풀이·능력 평가', short: '간단 선택형 마음·능력 테스트', badge: '오락 정보', badgeType: 'fun', group: '생활 운세' },
  face: { icon: '相', title: '전통 관상', short: '전해 내려오는 관상 용어 안내', badge: '문화 콘텐츠', badgeType: 'example', group: '생활 운세' },
  zodiac: { icon: '肖', title: '띠 운세', short: '12띠 한 줄 성향 · 오늘 팁', badge: '재미로 보는 참고', badgeType: 'example', group: '띠·별자리·계절' },
  stars: { icon: '星', title: '별자리 운세', short: '12별자리 오늘의 포인트', badge: '재미로 보는 참고', badgeType: 'example', group: '띠·별자리·계절' },
  season: { icon: '季', title: '계절운', short: '봄·여름·가을·겨울 계절의 기운', badge: '문화 콘텐츠', badgeType: 'example', group: '띠·별자리·계절' },
  'past-life': { icon: '前', title: '전생운', short: '전생 유형 이야기', badge: '재미로 보는 참고', badgeType: 'example', group: '띠·별자리·계절' },
  birthstone: { icon: '寶', title: '탄생석', short: '1~12월 보석 · 의미 · 활용 팁', badge: '문화 콘텐츠', badgeType: 'example', group: '띠·별자리·계절' },
  wish: { icon: '願', title: '소원 기록', short: '오늘의 소원 적어 간직하기', badge: '참고 정보', badgeType: 'example', group: '기록과 조언' },
  decision: { icon: '問', title: '고민 조언', short: '고민을 정리하는 참고 조언', badge: '참고 정보', badgeType: 'example', group: '기록과 조언' },
  cookie: { icon: '籤', title: '포춘쿠키', short: '쿠키를 깨고 오늘의 한 마디', badge: '오락 정보', badgeType: 'fun', group: '기록과 조언' },
  money: { icon: '財', title: '생활 재테크·부동산 참고', short: '생활 절약·비상금·계약 체크리스트', badge: '생활 참고 정보', badgeType: 'example', group: '기록과 조언' },
};

/* ------------------------------------------------------------------ */
/* 공통 유틸                                                           */
/* ------------------------------------------------------------------ */

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

function badge(type, text) {
  return `<span class="p01-badge p01-badge--${type}">${esc(text)}</span>`;
}

function checkMark(active) {
  return active ? '<span class="p01-checkmark" aria-hidden="true">✓</span>' : '';
}

function safeNavigate(context, route) {
  try {
    if (context && typeof context.navigate === 'function') context.navigate(route);
  } catch (err) {
    if (typeof console !== 'undefined') console.warn('[p01-luck] context.navigate 호출 실패:', err);
  }
}

function safeEmit(context, event) {
  try {
    if (context && typeof context.emit === 'function') context.emit(event);
  } catch (err) {
    if (typeof console !== 'undefined') console.warn('[p01-luck] context.emit 호출 실패:', err);
  }
}

function getProfile(context) {
  const p = context && context.profile;
  return p && typeof p === 'object' ? p : null;
}

function getFacts(context) {
  const f = context && context.facts;
  return f && typeof f === 'object' ? f : null;
}

function getProfileName(profile) {
  if (!profile || typeof profile !== 'object') return '회원';
  return profile.name || profile.nickname || profile.displayName || '회원';
}

function parseBirthDate(raw) {
  if (raw == null || raw === '') return null;
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return { year: raw.getFullYear(), month: raw.getMonth() + 1, day: raw.getDate() };
  }
  if (typeof raw === 'object') {
    const yRaw = raw.year != null ? raw.year : (raw.y != null ? raw.y : raw.solarYear);
    const mRaw = raw.month != null ? raw.month : (raw.m != null ? raw.m : raw.solarMonth);
    const dRaw = raw.day != null ? raw.day : (raw.d != null ? raw.d : raw.solarDay);
    const y = Number(yRaw); const m = Number(mRaw); const d = Number(dRaw);
    if (yRaw == null || mRaw == null || dRaw == null) return null;
    if (Number.isInteger(y) && Number.isInteger(m) && Number.isInteger(d) && y > 0 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { year: y, month: m, day: d };
    }
    return null;
  }
  const s = String(raw).trim();
  let m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/.exec(s);
  if (m) return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  m = /^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/.exec(s);
  if (m) return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  return null;
}

function getBirthParts(profile) {
  if (!profile || typeof profile !== 'object') return null;
  const raw = profile.birthDate != null ? profile.birthDate
    : profile.birthday != null ? profile.birthday
    : profile.birth != null ? profile.birth
    : profile.dateOfBirth != null ? profile.dateOfBirth : null;
  const parsed = parseBirthDate(raw);
  if (!parsed) return null;
  if (!(parsed.month >= 1 && parsed.month <= 12 && parsed.day >= 1 && parsed.day <= 31 && parsed.year > 0)) return null;
  return parsed;
}

function getBirthTimeText(profile) {
  if (!profile || typeof profile !== 'object') return null;
  const raw = profile.birthTime != null ? profile.birthTime
    : profile.birth_time != null ? profile.birth_time
    : profile.time != null ? profile.time : null;
  if (raw != null && String(raw).trim() !== '') return String(raw).trim();
  const hour = profile.birthHour != null ? profile.birthHour : profile.hour != null ? profile.hour : null;
  if (hour != null && String(hour).trim() !== '') return `${String(hour).trim()}시`;
  return null;
}

function normalizeElement(raw) {
  if (raw == null) return null;
  const s = String(raw).trim().toLowerCase();
  if (!s) return null;
  if (s.includes('목') || s.includes('木') || s.includes('wood')) return '목';
  if (s.includes('화') || s.includes('火') || s.includes('fire')) return '화';
  if (s.includes('토') || s.includes('土') || s.includes('earth')) return '토';
  if (s.includes('금') || s.includes('金') || s.includes('metal') || s.includes('gold')) return '금';
  if (s.includes('수') || s.includes('水') || s.includes('water')) return '수';
  return null;
}

const STEM_TO_ELEMENT = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
  甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수',
};

function elementFromStem(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const direct = normalizeElement(s);
  if (direct) return direct;
  return STEM_TO_ELEMENT[s.charAt(0)] || null;
}

// context.facts 에서 오늘의 중심 오행을 '읽기만' 한다. (사주 계산/명식 생성 아님)
// 1) dayElement 계열 필드 → 2) dayMaster → 3) PM이 제공한 pillars.day 천간 순서로 읽는다.
function getDayElement(context) {
  const facts = getFacts(context);
  if (!facts) return null;
  const direct = facts.dayElement != null ? facts.dayElement
    : facts.day_element != null ? facts.day_element
    : facts.dayOhaeng != null ? facts.dayOhaeng : null;
  const directEl = normalizeElement(direct);
  if (directEl) return directEl;

  if (facts.dayMaster != null) {
    const dm = elementFromStem(facts.dayMaster);
    if (dm) return dm;
  }

  const pillars = facts.pillars;
  if (pillars && typeof pillars === 'object') {
    const day = pillars.day != null ? pillars.day : pillars.dayPillar;
    if (typeof day === 'string') {
      const el = elementFromStem(day);
      if (el) return el;
    } else if (day && typeof day === 'object') {
      const stem = day.stem != null ? day.stem : day.gan != null ? day.gan : day.천간 != null ? day.천간 : null;
      const el = elementFromStem(stem);
      if (el) return el;
    }
  }
  return null;
}

/* ---------- 서울 기준 날짜 유틸 (날짜만 다룰 때는 UTC 자정 기준) ---------- */

function getSeoulToday() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const map = {};
  parts.forEach((p) => { map[p.type] = p.value; });
  const iso = `${map.year}-${map.month}-${map.day}`;
  return { y: Number(map.year), m: Number(map.month), d: Number(map.day), iso };
}

function nowTimeKo() {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date());
}

function parseIsoDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return null;
  const y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function isoFromUtc(d) {
  return d.toISOString().slice(0, 10);
}

function addDaysIso(iso, days) {
  const d = parseIsoDate(iso);
  if (!d) return iso;
  d.setUTCDate(d.getUTCDate() + days);
  return isoFromUtc(d);
}

function diffDays(fromIso, toIso) {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  if (!a || !b) return NaN;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function weekdayKo(iso) {
  const d = parseIsoDate(iso);
  if (!d) return '';
  return new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', weekday: 'long' }).format(d);
}

function formatKoreanDateFromIso(iso) {
  const d = parseIsoDate(iso);
  if (!d) return '';
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${weekdayKo(iso)})`;
}

function upcomingWeekdayIso(fromIso, targetDay, includeToday) {
  const d = parseIsoDate(fromIso);
  if (!d) return fromIso;
  let diff = (targetDay - d.getUTCDay() + 7) % 7;
  if (diff === 0 && !includeToday) diff = 7;
  return addDaysIso(fromIso, diff);
}

/* ---------- 경로 정규화 ---------- */

function normalizeRoute(route) {
  if (typeof route !== 'string') return '';
  let r = route.split('?')[0].split('#')[0].trim();
  if (!r) return '';
  if (r.charAt(0) !== '/') r = `/${r}`;
  if (r.length > 1 && r.charAt(r.length - 1) === '/') r = r.slice(0, -1);
  return r.toLowerCase();
}

function resolveInitialRoute(route) {
  const r = normalizeRoute(route);
  const found = ROUTES.find((x) => x.route === r);
  return found ? found.route : '/luck/report';
}

function viewFromRoute(route) {
  const r = resolveInitialRoute(route);
  const found = ROUTES.find((x) => x.route === r);
  return found ? found.view : 'report';
}

function routeForView(view) {
  return ROUTE_BY_VIEW[view] || '/luck/report';
}

function emitResult(context, state, feature, action) {
  safeEmit(context, {
    type: 'result-ready',
    moduleId: MODULE_ID,
    route: routeForView(state.view),
    feature,
    action: action || 'view',
    dataMode: 'example',
  });
}

/* ------------------------------------------------------------------ */
/* 정적 콘텐츠 (고객 화면에는 참고·오락·문화 콘텐츠로 자연스럽게 표기)  */
/* ------------------------------------------------------------------ */

const ELEMENTS = {
  목: {
    hanja: '木',
    colorName: '연두·청록',
    colorHex: '#2f8a5b',
    colorReason: '오늘의 중심 기운이 목(木)이에요. 새로 자라나는 연두·청록 계열이 기운을 부드럽게 살려 주는 색으로 안내됩니다.',
    outfit: '연두·청록 계열의 니트나 머플러를 한 가지 더해 보세요. 편한 소재가 기분을 가볍게 해 줍니다.',
    food: '나물, 제철 채소, 싱그러운 과일처럼 신선한 재료가 어울려요.',
    number: '3 · 8',
    direction: '동쪽 · 창가나 식물이 있는 자리',
    relation: '먼저 짧게 안부를 건네 보세요. 작은 대화가 관계를 부드럽게 틔워 줍니다.',
    summary: '오늘은 새로 시작하는 작은 일 하나에 힘을 실어 보기 좋은 날이에요.',
  },
  화: {
    hanja: '火',
    colorName: '주홍·붉은색',
    colorHex: '#c5402f',
    colorReason: '오늘의 중심 기운이 화(火)예요. 따뜻한 주홍·붉은색이 활기를 더하고 마음에 온기를 불어넣는 색으로 안내됩니다.',
    outfit: '붉은 계열의 작은 포인트(스카프·양말·소품)를 더해 보세요. 과하게 입지 않아도 좋습니다.',
    food: '따뜻한 국물, 구운 채소, 적은 양의 매콤한 맛이 활기를 돕는 재료로 어울려요.',
    number: '2 · 7',
    direction: '남쪽 · 볕이 잘 드는 자리',
    relation: '표현을 조금 더 솔직하게 해 보세요. 고마움을 한마디로 전하면 분위기가 밝아집니다.',
    summary: '오늘은 미뤄 둔 일에 불을 붙이면 흐름이 잘 이어지는 날이에요.',
  },
  토: {
    hanja: '土',
    colorName: '황토·노란색',
    colorHex: '#c69a3a',
    colorReason: '오늘의 중심 기운이 토(土)예요. 황토·노란색이 중심을 잡아 주고 마음을 안정시키는 색으로 안내됩니다.',
    outfit: '베이지·노란 계열의 편안한 옷을 골라 보세요. 든든한 소재가 안정감을 줍니다.',
    food: '고구마, 단호박, 곡물처럼 속을 든든하게 채워 주는 재료가 어울려요.',
    number: '5 · 0',
    direction: '중앙 · 익숙하고 편안한 자리',
    relation: '가까운 사람의 말을 끝까지 들어 주세요. 신뢰가 한층 두터워집니다.',
    summary: '오늘은 서두르기보다 한 가지를 꾸준히 마무리하면 좋은 날이에요.',
  },
  금: {
    hanja: '金',
    colorName: '백색·금속빛',
    colorHex: '#e4dfd2',
    colorReason: '오늘의 중심 기운이 금(金)이에요. 백색·금속빛이 맑게 정리하는 기운을 살려 주는 색으로 안내됩니다.',
    outfit: '흰색·회색·금속 소품으로 깔끔한 인상을 만들어 보세요. 정돈된 옷차림이 잘 어울립니다.',
    food: '배, 무, 버섯처럼 담백하고 깔끔한 재료가 어울려요.',
    number: '4 · 9',
    direction: '서쪽 · 깔끔하게 정리된 공간',
    relation: '약속과 경계를 분명히 하면 오해가 줄어듭니다. 정중하게 거절해도 괜찮은 날이에요.',
    summary: '오늘은 쌓아 둔 일을 정리하고 필요 없는 것을 덜어 내기 좋은 날이에요.',
  },
  수: {
    hanja: '水',
    colorName: '짙은 청색·먹색',
    colorHex: '#2f5f8f',
    colorReason: '오늘의 중심 기운이 수(水)예요. 짙은 청색·먹색이 생각을 차분하게 가라앉혀 주는 색으로 안내됩니다.',
    outfit: '남색·검은색 계열의 차분한 옷을 골라 보세요. 어두운 색 한 가지면 충분합니다.',
    food: '미역·다시마 같은 해조류, 시원한 국물, 생선 요리가 어울려요.',
    number: '1 · 6',
    direction: '북쪽 · 조용하고 물기가 있는 자리',
    relation: '말하기 전에 한 번 더 생각해 보세요. 차분한 한마디가 깊은 신뢰를 줍니다.',
    summary: '오늘은 흐름에 따라 유연하게 움직이면 막힌 일이 풀리는 날이에요.',
  },
};

const STYLE_SCENES = [
  { id: 'casual', label: '편안한 외출', tip: '가벼운 니트나 셔츠에 편한 바지를 맞춰 보세요. 가방이나 모자에 오늘의 색을 포인트로 더하면 좋아요.' },
  { id: 'formal', label: '단정한 약속', tip: '어두운 상의에 오늘의 색 스카프·넥타이·손수건을 살짝 더해 보세요. 깔끔한 인상이 돋보여요.' },
  { id: 'walk', label: '산책·운동', tip: '움직이기 편한 옷에 오늘의 색 양말이나 모자로 포인트를 주세요. 겨울에는 장갑과 겉옷을 꼭 챙기세요.' },
  { id: 'home', label: '집에서 쉬는 날', tip: '부드러운 소재의 집에서 입는 옷이나 담요에 오늘의 색을 한 가지 더해 보세요. 마음이 한결 편안해져요.' },
];

const FOOD_EXTRA = {
  목: {
    main: '나물·제철 채소', side: '된장국이나 두부', drink: '따뜻한 녹차', tip: '초록 채소를 먼저 한 젓가락 먹어 보세요.',
    combos: ['나물비빔밥 + 된장국', '채소전 + 제철 과일', '시금치 무침 + 현미밥'],
  },
  화: {
    main: '따뜻한 국물 요리', side: '구운 채소·볶음', drink: '생강·대추차', tip: '뜨거운 음료와 함께 천천히 드세요.',
    combos: ['따뜻한 국물 요리', '구운 채소와 고구마', '생강·대추차 한 잔'],
  },
  토: {
    main: '고구마·단호박밥', side: '두부·곡물 요리', drink: '식혜나 보리차', tip: '천천히 꼭꼭 씹어 드세요.',
    combos: ['고구마·단호박밥', '두부와 곡물밥', '견과류와 단호박죽'],
  },
  금: {
    main: '생선·버섯 요리', side: '무·배 샐러드', drink: '배숙이나 우유', tip: '짠맛은 조금 줄여 보세요.',
    combos: ['생선구이와 무국', '버섯밥과 배 샐러드', '담백한 우엉·연근 조림'],
  },
  수: {
    main: '미역국·생선 요리', side: '해조류·오이 무침', drink: '따뜻한 물·보리차', tip: '물을 자주 한 모금씩 드세요.',
    combos: ['미역국과 생선구이', '해조류 샐러드', '따뜻한 보리차와 오이무침'],
  },
};

const SPORTS_TABS = [
  { id: 'baseball', label: '야구', icon: '球', tip: '응원하는 팀의 첫 이닝 집중력을 지켜보세요. 직관 간다면 가벼운 겉옷과 응원 도구를 챙기면 좋아요.', cheer: '오늘의 응원 한마디 — 천천히, 끝까지!' },
  { id: 'golf', label: '골프', icon: '旗', tip: '첫 홀은 욕심내지 말고 그린 방향만 바라보세요. 시작 전 어깨·허리 스트레칭 5분이면 충분해요.', cheer: '오늘의 한마디 — 욕심보다 리듬!' },
  { id: 'running', label: '러닝', icon: '走', tip: '평소 거리의 80%만 가볍게 뛰어 보세요. 코로 들이쉬고 입으로 천천히 내쉬면 호흡이 편해집니다.', cheer: '오늘의 한마디 — 가볍게, 꾸준히!' },
  { id: 'hiking', label: '등산', icon: '山', tip: '오르막은 보폭을 줄이고, 내려올 때 무릎을 조심하세요. 겨울 산행은 장갑·겉옷·물을 꼭 챙기세요.', cheer: '오늘의 한마디 — 안전이 먼저!' },
  { id: 'fishing', label: '낚시', icon: '漁', tip: '바람과 물때를 먼저 살피고 안전한 자리를 고르세요. 오래 앉아 있지 말고 자주 몸을 풀어 주세요.', cheer: '오늘의 한마디 — 여유롭게 기다리기!' },
];

const HOBBY_TABS = SPORTS_TABS.filter((t) => ['golf', 'running', 'hiking', 'fishing'].indexOf(t.id) >= 0);

const SOCIAL_CATS = [
  { id: 'family', label: '가족', icon: '家', tip: '가족에게는 짧게라도 안부 전화를 해 보세요. 사소한 이야기가 오래 남습니다.', say: '요즘 어떻게 지내세요? 밥은 잘 챙겨 드세요.' },
  { id: 'friend', label: '친구', icon: '友', tip: '오랜만에 생각난 친구에게 가볍게 연락해 보세요. 반가운 답장이 올 수 있어요.', say: '오랜만이야, 잘 지내지? 보고 싶어서 연락했어.' },
  { id: 'team', label: '동료', icon: '同', tip: '함께하는 일에는 고마움을 말로 표현해 보세요. 일이 한결 수월해집니다.', say: '지난번에 도와줘서 정말 고마웠어요.' },
  { id: 'neighbor', label: '이웃·지인', icon: '鄰', tip: '마주치면 먼저 웃으며 인사해 보세요. 작은 친절이 오늘을 부드럽게 합니다.', say: '안녕하세요, 날이 추우니 따뜻하게 입으세요.' },
];

const CHEONSAENG_TYPES = [
  {
    id: 'in', hanja: '人', name: '인복형', sub: '사람이 모이는 복', keyword: '인연 · 신뢰',
    desc: '주변에서 먼저 손을 내미는 복이 있다고 보는 유형이에요. 내가 베푼 마음이 사람을 통해 다시 돌아옵니다.',
    habit: '곁에 있는 사람의 작은 변화를 살피고, 받은 도움에는 고마움을 한마디로 표현해 보세요.',
  },
  {
    id: 'jae', hanja: '財', name: '재복형', sub: '쌓고 지키는 복', keyword: '절약 · 꾸준함',
    desc: '꾸준히 모으고 관리하는 데 강한 유형이에요. 한 번에 크게 얻기보다 새지 않게 지키는 힘이 있습니다.',
    habit: '작은 지출을 기록하고, 한 달에 한 번 저축과 고정지출을 점검해 보세요.',
  },
  {
    id: 'su', hanja: '壽', name: '수복형', sub: '건강하게 오래 누리는 복', keyword: '건강 · 생활 리듬',
    desc: '무리하지 않고 꾸준히 챙기는 유형이에요. 생활 리듬을 지키는 것이 가장 큰 복이 된다고 봅니다.',
    habit: '잠들기 전에 다음 날 입을 옷을 준비하고, 걷기나 스트레칭할 시간을 정해 보세요.',
  },
  {
    id: 'ji', hanja: '智', name: '지혜복형', sub: '배우고 깨닫는 복', keyword: '배움 · 기록',
    desc: '새로운 것을 배우고 정리하며 길을 찾는 유형이에요. 늦게 시작해도 오래 이어 가는 힘이 있습니다.',
    habit: '오늘 배운 것 한 가지를 짧게 메모해 보세요. 기록이 쌓이면 큰 재산이 됩니다.',
  },
];

const SALPURI_CHIPS = [
  { id: 'worry', label: '걱정', msg: '걱정은 "오늘 할 수 있는 일"과 "내일로 넘길 일"을 나눠 적는 것만으로도 절반이 가벼워집니다.' },
  { id: 'hurt', label: '서운함', msg: '서운한 마음은 "나는 지금 ○○해서 서운해"처럼 한 문장으로 정리해 보세요. 마음에 이름을 붙이면 조금 진정됩니다.' },
  { id: 'regret', label: '미련', msg: '지나간 일에는 "수고했어"라고 말해 주고, 오늘 할 수 있는 작은 일 하나로 시선을 옮겨 보세요.' },
  { id: 'hurry', label: '조급함', msg: '숨을 길게 세 번 내쉬고, 지금 해야 할 딱 한 가지만 골라 보세요. 나머지는 잠시 내려놓아도 괜찮아요.' },
  { id: 'tired', label: '피로감', msg: '5분이라도 멈춰 앉아 따뜻한 물 한 잔을 마셔 보세요. 몸이 쉬면 마음도 한결 가벼워집니다.' },
];

const SALPURI_STEPS = [
  '한숨을 길게 내쉬며 어깨 힘 빼기',
  '마음에 걸리는 것 한 가지를 떠올려 이름 붙이기',
  '오늘 감사한 일 한 가지 떠올리기',
];

const MOVING_CHECKLIST = [
  '이사 업체·용달 견적 비교하기',
  '전입신고·주소 변경 준비물 챙기기',
  '관리비·공과금 정산일 확인하기',
  '인터넷·TV·정수기 이전 신청하기',
  '우편물 주소 이전 신청하기',
  '안 쓰는 물건 정리·폐기 예약하기',
  '짐 싸기 — 자주 쓰는 물건은 마지막 박스에',
  '새 집 청소·수리 상태 점검하기',
  '열쇠 반납·보증금 정산 확인하기',
];

const CHARM_CARDS = [
  { hanja: '整', name: '정리', message: '오늘은 작은 것 하나를 정리하면 마음이 맑아져요.', tip: '서랍이나 가방 속을 5분만 정리해 보세요.' },
  { hanja: '安', name: '평안', message: '서두르지 않아도 괜찮은 날이에요.', tip: '숨을 길게 세 번 쉬어 보세요.' },
  { hanja: '勇', name: '용기', message: '한 걸음만 내디뎌도 길이 보여요.', tip: '망설였던 말 한마디를 전해 보세요.' },
  { hanja: '健', name: '건강', message: '몸을 따뜻하게 챙기면 기운이 올라와요.', tip: '따뜻한 물 한 잔과 가벼운 스트레칭을 해 보세요.' },
  { hanja: '緣', name: '인연', message: '따뜻한 한마디가 좋은 인연을 불러요.', tip: '오랜만에 생각난 사람에게 안부를 전해 보세요.' },
];

const DREAM_POPULAR = ['강아지', '바다', '돈', '떨어지는 꿈', '물고기', '시험', '불', '꽃', '뱀', '물', '태몽', '임신', '수박', '복숭아', '이 빠지는 꿈'];

const DREAM_ENTRIES = [
  { key: 'dog', title: '강아지가 나오는 꿈', kind: '길몽', aliases: ['강아지', '개', '멍멍이', '반려견', '새끼 강아지'], meaning: '강아지는 친구·동료·충성심을 상징한다고 전해져요. 새끼 강아지가 따라오는 꿈은 반가운 인연이나 도움을 받을 일이 있다는 풀이가 있어요.', advice: '주변 사람에게 먼저 짧게 안부를 건네 보세요.' },
  { key: 'sea', title: '바다가 나오는 꿈', kind: '중립', aliases: ['바다', '바닷물', '해변', '파도', '바다가'], meaning: '잔잔하고 맑은 바다는 마음의 여유와 새로운 기회를, 거친 파도는 감정의 기복이나 변동을 상징한다고 해요.', advice: '오늘은 한 박자 천천히 결정해 보세요.' },
  { key: 'money', title: '돈이 나오는 꿈', kind: '길몽', aliases: ['돈', '지폐', '동전', '돈을', '돈이'], meaning: '돈을 줍거나 받는 꿈은 하는 일에 보람이나 도움을 얻는 흐름으로 풀이되곤 해요. 반대로 돈을 잃어버리는 꿈은 씀씀이를 점검하라는 신호로 봅니다.', advice: '오늘 지출 내역을 한 번 살펴보세요.' },
  { key: 'fall', title: '떨어지는 꿈', kind: '주의', aliases: ['떨어', '추락', '절벽', '낭떠러지', '계단에서'], meaning: '높은 곳에서 떨어지는 꿈은 마음속 불안이나 부담감이 커졌다는 신호로 풀이되곤 해요. 실제 위험과는 무관한 경우가 많습니다.', advice: '잠들기 전 걱정거리를 종이에 적어 내려놓아 보세요.' },
  { key: 'fish', title: '물고기가 나오는 꿈', kind: '길몽', aliases: ['물고기', '물고기가', '잉어', '붕어', '낚시', '고기잡이'], meaning: '물고기를 잡거나 물고기가 뛰노는 꿈은 성과나 기회를 얻는 상징으로 전해져요. 큰 물고기일수록 큰 성취를 뜻한다고 봅니다.', advice: '작은 기회도 기록해 두고 놓치지 마세요.' },
  { key: 'exam', title: '시험 보는 꿈', kind: '중립', aliases: ['시험', '공부', '합격', '불합격', '문제', '답안', '학교'], meaning: '시험을 보거나 답안을 못 쓰는 꿈은 준비에 대한 부담과 책임감을 반영한 풀이예요. 합격하는 꿈은 자신감과 좋은 흐름을 뜻한다고 봅니다.', advice: '해야 할 일을 작게 나눠 하나만 먼저 끝내 보세요.' },
  { key: 'fire', title: '불이 나오는 꿈', kind: '길몽', aliases: ['불', '화재', '불이', '연기', '불꽃'], meaning: '불은 활기·정화·열정을 상징해요. 집이나 물건이 불에 타는 꿈은 답답한 일이 풀리거나 새로운 전환을 뜻한다는 풀이가 있어요.', advice: '미뤄 둔 일 하나에 오늘 열정을 쏟아 보세요.' },
  { key: 'flower', title: '꽃이 나오는 꿈', kind: '길몽', aliases: ['꽃', '꽃밭', '꽃다발', '개화', '꽃이'], meaning: '꽃이 피거나 꽃다발을 받는 꿈은 기쁨·인연·좋은 소식을 상징한다고 전해져요.', advice: '고마운 사람에게 마음을 한마디 표현해 보세요.' },
  { key: 'snake', title: '뱀이 나오는 꿈', kind: '중립', aliases: ['뱀', '구렁이', '독사', '뱀이'], meaning: '뱀은 재물·변화·경계를 함께 상징해요. 뱀이 도망가면 근심이 줄고, 물리면 조심할 일이 있다는 풀이가 있어요.', advice: '새로운 변화를 무리하지 않는 선에서 받아들여 보세요.' },
  { key: 'water', title: '물이 나오는 꿈', kind: '중립', aliases: ['물', '물이', '홍수', '물난리'], meaning: '맑은 물은 기분이 상쾌해지고 일이 순조로워진다는 상징이에요. 흙탕물이나 넘치는 물은 감정 조절이 필요하다는 신호로 풀이되곤 합니다.', advice: '오늘은 물을 자주 마시고 머리를 잠시 식혀 보세요.' },
  { key: 'fly', title: '하늘을 나는 꿈', kind: '길몽', aliases: ['날아', '하늘', '비행', '날고'], meaning: '하늘을 나는 꿈은 자유와 성취에 대한 바람을 나타내요. 바람을 타고 편하게 나는 꿈은 일이 순조롭다는 상징으로 봅니다.', advice: '평소 해 보고 싶던 일을 작게 계획해 보세요.' },
  { key: 'tooth', title: '이가 빠지는 꿈', kind: '주의', aliases: ['이빠', '이가', '이빨', '치아', '이 빠'], meaning: '이가 빠지는 꿈은 건강이나 대인관계에 대한 신경이 예민해졌다는 신호로 풀이되곤 해요. 이가 새로 나는 꿈은 회복을 뜻한다고 봅니다.', advice: '무리한 일정을 줄이고 몸과 마음을 살펴보세요.' },
  { key: 'death', title: '죽는 꿈', kind: '길몽', aliases: ['죽는', '죽었', '죽음', '장례'], meaning: '꿈에서 죽는 것은 실제와 반대로 오히려 재생과 좋은 변화를 뜻한다고 전해져요.', advice: '새로운 마음가짐으로 작은 일 하나를 시작해 보세요.' },
  { key: 'pregnant', title: '임신·출산 꿈', kind: '길몽', aliases: ['임신', '아기', '출산', '아들', '딸'], meaning: '임신·출산 꿈은 새로운 시작과 성과를 상징해요. 오래 준비한 일이 결실을 맺을 수 있다는 풀이입니다.', advice: '준비해 온 일의 마무리 계획을 세워 보세요.' },
  { key: 'taemong', title: '태몽이 궁금할 때', kind: '중립', aliases: ['태몽', '태몽 꿈', '아기 꿈'], meaning: '태몽은 아이가 들어올 때 꾸는 꿈으로, 전해 내려오는 이야기로는 맑고 큰 상징(용·호랑이·돼지·잉어·수박 등)이 좋은 기운을 뜻한다고 해요.', advice: '마음 편히 쉬며 좋은 생각을 많이 해 보세요.' },
  { key: 'watermelon', title: '수박이 나오는 꿈', kind: '길몽', aliases: ['수박'], meaning: '수박은 풍요와 결실, 태몽에서는 건강한 새 생명을 상징한다고 전해져요.', advice: '기대하는 일에 정성을 들여 보세요.' },
  { key: 'peach', title: '복숭아가 나오는 꿈', kind: '길몽', aliases: ['복숭아'], meaning: '복숭아는 장수와 기쁨, 좋은 인연을 상징한다고 해요. 태몽에서는 딸을 뜻한다는 옛이야기도 있어요.', advice: '소중한 사람에게 다정하게 안부를 전해 보세요.' },
  { key: 'rain', title: '비가 오는 꿈', kind: '중립', aliases: ['비가', '비를', '소나기', '장대비'], meaning: '비는 정화와 재물, 기회를 상징해요. 비를 맞는 꿈은 씻기는 기분과 새로운 시작을 뜻한다고 봅니다.', advice: '우산을 챙기고, 미뤄 둔 정리부터 해 보세요.' },
  { key: 'rainbow', title: '무지개가 뜨는 꿈', kind: '길몽', aliases: ['무지개'], meaning: '무지개는 희망과 화해, 좋은 소식을 상징한다고 전해져요. 힘든 일 뒤에 밝은 전환이 온다는 풀이입니다.', advice: '기대하는 마음으로 작은 목표를 세워 보세요.' },
  { key: 'mountain', title: '산에 오르는 꿈', kind: '길몽', aliases: ['산', '등산', '봉우리', '정상'], meaning: '높은 산에 오르는 꿈은 목표를 향해 나아가는 의지를 나타내요. 정상에 서면 성취, 넘어지면 무리한 계획에 대한 주의로 풀이됩니다.', advice: '목표를 작은 단계로 나눠 보세요.' },
  { key: 'house', title: '집이 나오는 꿈', kind: '중립', aliases: ['집', '이사', '새 집'], meaning: '집은 나 자신과 안정을 상징해요. 새 집으로 이사하는 꿈은 환경 변화와 새로운 출발을 뜻한다고 해요.', advice: '지금 살고 있는 공간을 조금 정돈해 보세요.' },
  { key: 'cat', title: '고양이가 나오는 꿈', kind: '중립', aliases: ['고양이', '야옹'], meaning: '고양이는 독립심과 직감을 상징해요. 귀여운 고양이가 다가오면 좋은 인연, 긁히면 오해를 조심하라는 풀이가 있어요.', advice: '직감이 오면 메모해 두고 차분히 확인해 보세요.' },
  { key: 'dragon', title: '용이 나오는 꿈', kind: '길몽', aliases: ['용', '용이', '청룡'], meaning: '용은 큰 성취와 높은 기운을 상징해요. 용을 보거나 타는 꿈은 좋은 기회와 인정을 받을 일을 뜻한다고 전해집니다.', advice: '자신감을 갖고 맡은 일에 정성을 다해 보세요.' },
  { key: 'tiger', title: '호랑이가 나오는 꿈', kind: '길몽', aliases: ['호랑이', '범'], meaning: '호랑이는 용기와 권위의 상징이에요. 호랑이가 지켜보거나 함께하는 꿈은 책임 있는 일에서 인정받을 징조로 풀이됩니다.', advice: '망설였던 일에 용기를 내어 한 발 내디뎌 보세요.' },
  { key: 'pig', title: '돼지가 나오는 꿈', kind: '길몽', aliases: ['돼지', '꿩'], meaning: '돼지는 재물과 복을 상징해요. 돼지를 안거나 따라오는 꿈은 풍요와 좋은 소식을 뜻한다고 봅니다.', advice: '작은 즐거움을 가족·친구와 나누어 보세요.' },
  { key: 'grape', title: '포도가 나오는 꿈', kind: '중립', aliases: ['포도', '포도송이', '포도알'], meaning: '여러 알이 한 송이에 모인 포도는 결실과 관계를 상징하는 소재로 풀이되곤 해요. 떨어지는 포도를 바라보기만 했다면 놓친 기회에 대한 아쉬움이나 선택을 망설이는 마음을 떠올려 볼 수 있어요.', advice: '기회를 기다리기보다 지금 할 수 있는 작은 행동을 정해 보세요.' },
  { key: 'sun-dream', title: '해가 나오는 꿈', kind: '중립', aliases: ['해', '태양', '햇빛', '해를 삼키', '해가 떠', '해가 지'], meaning: '해는 밝은 에너지와 새로 시작하려는 마음의 상징으로 해석되곤 해요. 해를 삼키는 꿈은 큰 목표나 성취를 바라는 마음을 돌아보게 하는 상징으로 볼 수 있어요.', advice: '바라는 목표를 현실적으로 나누어 하나씩 실천해 보세요.' },
  { key: 'poop', title: '똥이 나오는 꿈', kind: '길몽', aliases: ['똥', '대변', '화장실'], meaning: '똥을 밟거나 치우는 꿈은 재물운이 좋아진다는 속설이 있어요. 더러워지는 꿈은 걱정거리가 정리되는 흐름으로 보기도 합니다.', advice: '미뤄 둔 정리·청소를 오늘 해 보세요.' },
];

const PSYCH_QUESTIONS = [
  {
    q: '요즘 마음에 가장 가까운 것은 무엇인가요?',
    options: [
      { label: '하고 싶은 일이 생겼다', type: 'sun' },
      { label: '조용히 쉬고 싶다', type: 'moon' },
      { label: '어디든 떠나고 싶다', type: 'wind' },
      { label: '누군가와 이야기하고 싶다', type: 'spring' },
    ],
  },
  {
    q: '쉬는 날, 가장 먼저 하고 싶은 일은?',
    options: [
      { label: '밖으로 나가 사람을 만난다', type: 'sun' },
      { label: '집에서 좋아하는 것에 푹 빠진다', type: 'moon' },
      { label: '계획 없이 발길 닿는 대로 걷는다', type: 'wind' },
      { label: '따뜻한 차를 마시며 이야기를 나눈다', type: 'spring' },
    ],
  },
  {
    q: '마음이 답답할 때 나에게 가장 잘 듣는 방법은?',
    options: [
      { label: '햇볕을 쬐고 몸을 움직인다', type: 'sun' },
      { label: '조용히 생각을 정리한다', type: 'moon' },
      { label: '새로운 것을 시도해 본다', type: 'wind' },
      { label: '마음을 터놓고 이야기한다', type: 'spring' },
    ],
  },
];

const PSYCH_RESULTS = {
  sun: {
    hanja: '陽', name: '햇살형', tagline: '사람들과 어울리며 기운을 얻는 사람',
    desc: '밝고 따뜻한 에너지로 주변 분위기를 환하게 만드는 유형이에요. 다만 혼자 쉬는 시간도 햇살을 오래 지키는 데 꼭 필요합니다.',
    strengths: ['긍정적인 표현', '분위기 메이커', '추진력'],
    tip: '오늘은 가까운 한 사람에게 먼저 안부를 전해 보세요.',
  },
  moon: {
    hanja: '月', name: '달빛형', tagline: '혼자만의 시간에서 깊이를 찾는 사람',
    desc: '차분하게 관찰하고 생각을 정리하는 힘이 있어요. 좋아하는 것에 몰입할 때 가장 큰 빛을 냅니다.',
    strengths: ['집중력', '섬세한 관찰', '꾸준함'],
    tip: '오늘은 15분만 조용히 좋아하는 일을 해 보세요.',
  },
  wind: {
    hanja: '風', name: '바람형', tagline: '새로운 것에 설레고 자유롭게 움직이는 사람',
    desc: '호기심이 많고 계획에 얽매이지 않는 유연함이 있어요. 작은 시도가 새로운 문을 열어 줍니다.',
    strengths: ['적응력', '호기심', '재치'],
    tip: '평소와 다른 길로 잠깐 걸어 보세요.',
  },
  spring: {
    hanja: '泉', name: '샘물형', tagline: '곁을 맑고 편안하게 하는 따뜻한 사람',
    desc: '이야기를 잘 들어 주고, 사람들에게 편안함을 주는 유형이에요. 나의 감정도 잘 챙겨 주세요.',
    strengths: ['공감력', '경청', '온화함'],
    tip: '오늘은 나를 위해 따뜻한 차 한 잔을 준비해 보세요.',
  },
};

const PSYCH_TOPICS = {
  "love": {
    "title": "짝사랑 마음 돌아보기",
    "questions": [
      [
        "좋아하는 사람이 떠오를 때 가장 먼저 하는 일은?",
        [
          "부담 없는 안부를 건넨다",
          "내 마음을 조용히 정리한다",
          "함께 할 작은 활동을 생각한다",
          "상대의 상황과 편안함을 살핀다"
        ]
      ],
      [
        "상대에게서 답장이 늦을 때 어떻게 하고 싶나요?",
        [
          "한 번 연락하고 기다린다",
          "내 일에 집중하며 기다린다",
          "다른 약속으로 기분을 전환한다",
          "상대의 시간을 존중한다"
        ]
      ],
      [
        "어떤 관계가 나에게 편안할까요?",
        [
          "마음을 솔직히 표현하는 관계",
          "서로 생각할 여유를 주는 관계",
          "함께 추억을 쌓는 관계",
          "서로의 경계를 존중하는 관계"
        ]
      ]
    ],
    "results": [
      [
        "솔직한 마음형",
        "내 감정을 표현하고 싶은 마음이 보여요.",
        "부담 없이 대화할 기회를 만들되 상대방의 반응과 선택을 존중하세요.",
        [
          "표현",
          "용기"
        ],
        "오늘은 가벼운 인사 한마디면 충분해요."
      ],
      [
        "차분한 관찰형",
        "서두르지 않고 상황을 살피고 싶어 해요.",
        "상대 마음을 단정하기보다 나의 마음부터 차분히 확인해 보세요.",
        [
          "신중함",
          "여유"
        ],
        "기대와 걱정을 나누어 적어 보세요."
      ],
      [
        "추억 만들기형",
        "함께 보내는 시간에 의미를 두는 편이에요.",
        "서로 즐기는 작은 활동을 제안해 볼 수 있지만, 거절도 편하게 존중하세요.",
        [
          "교류",
          "호기심"
        ],
        "상대가 원할 때 즐길 가벼운 활동을 떠올려 보세요."
      ],
      [
        "배려와 존중형",
        "편안함과 서로의 경계를 소중히 여기는 답을 골랐어요.",
        "좋은 관계는 한 사람만의 노력으로 정해지지 않아요. 자신의 마음도 챙기세요.",
        [
          "존중",
          "배려"
        ],
        "상대와 나 모두 편한 속도를 찾아 보세요."
      ]
    ]
  },
  "game": {
    "title": "나의 게임 플레이 성향",
    "questions": [
      [
        "새로운 게임을 시작하면 먼저 무엇을 하나요?",
        [
          "목표를 정하고 도전한다",
          "조작법과 규칙부터 익힌다",
          "맵과 세계관을 둘러본다",
          "친구와 함께할 방법을 찾는다"
        ]
      ],
      [
        "아이템을 모을 때 더 즐거운 것은?",
        [
          "목표 아이템 획득",
          "효율적인 루트 완성",
          "새로운 숨은 장소 발견",
          "팀원과 함께 필요한 것을 나누기"
        ]
      ],
      [
        "게임이 잘 안 풀릴 때 무엇을 하나요?",
        [
          "잠깐 쉬고 다시 목표에 도전",
          "기록을 보고 방법을 수정",
          "다른 모드를 즐긴다",
          "팀과 차분히 소통한다"
        ]
      ]
    ],
    "results": [
      [
        "목표 도전형",
        "목표를 달성하는 재미를 선호해요.",
        "작은 목표를 정하고 달성할 때 쉬는 시간을 챙기세요.",
        [
          "목표",
          "도전"
        ],
        "시간 한도를 정해서 즐겨 보세요."
      ],
      [
        "전략 탐구형",
        "규칙과 효율을 이해하는 과정이 즐거워 보여요.",
        "기록이나 가이드로 전략을 돌아보고 지나친 몰입은 피하세요.",
        [
          "계획",
          "관찰"
        ],
        "다음 시도에서 방법 하나만 바꿔 보세요."
      ],
      [
        "탐험 즐김형",
        "새로운 경험이나 발견을 선호해요.",
        "결과보다 탐험을 즐기는 시간을 확보해 보세요.",
        [
          "호기심",
          "변화"
        ],
        "새 모드를 가볍게 체험해 보세요."
      ],
      [
        "협동 소통형",
        "친구와 함께 즐기는 재미를 선호해요.",
        "서로 존중하는 팀에서 편안한 페이스로 즐기세요.",
        [
          "협동",
          "소통"
        ],
        "먼저 도움을 요청하거나 제안해 보세요."
      ]
    ]
  },
  "charm": {
    "title": "오늘의 내 매력 찾기",
    "questions": [
      [
        "처음 만난 사람 앞에서 편한 모습은?",
        [
          "먼저 밝게 인사한다",
          "상대 말을 천천히 듣는다",
          "새로운 화제를 꺼낸다",
          "편안하게 맞춰 준다"
        ]
      ],
      [
        "친구가 나에게 부탁할 때 어떤 모습이 가까운가요?",
        [
          "바로 힘을 보탠다",
          "필요한 것을 꼼꼼히 확인한다",
          "재미있는 방법을 함께 찾는다",
          "마음을 살펴 준다"
        ]
      ],
      [
        "나를 표현하고 싶은 순간은?",
        [
          "활기찬 활동을 할 때",
          "좋아하는 일에 몰입할 때",
          "새로운 곳을 경험할 때",
          "소중한 사람과 이야기를 나눌 때"
        ]
      ]
    ],
    "results": [
      [
        "밝은 에너지",
        "활기찬 소통을 편하게 여기는 답이 많았어요.",
        "먼저 인사하고도 상대가 말할 기회를 마련하면 더 자연스러워요.",
        [
          "활기",
          "친근함"
        ],
        "오늘은 한 사람에게 환하게 인사해 보세요."
      ],
      [
        "조용한 진심",
        "신중하고 차분한 표현을 편하게 여겨요.",
        "천천히 쌓이는 진심도 매력의 한 모습일 수 있어요.",
        [
          "경청",
          "차분함"
        ],
        "작은 약속을 지켜 보세요."
      ],
      [
        "자유로운 호기심",
        "새로운 화제와 경험을 즐기는 답을 골랐어요.",
        "나의 호기심을 함께 나누되 상대의 관심도 살펴보세요.",
        [
          "호기심",
          "유연함"
        ],
        "흥미로운 이야기 하나를 나눠 보세요."
      ],
      [
        "따뜻한 배려",
        "편안하게 소통하는 모습을 소중히 여겨요.",
        "다른 사람뿐 아니라 나의 바람도 말해 보는 게 좋아요.",
        [
          "공감",
          "배려"
        ],
        "오늘 내 기분도 한마디로 표현해 보세요."
      ]
    ]
  },
  "saving": {
    "title": "나만의 저축 습관",
    "questions": [
      [
        "월초에 돈을 관리할 때 더 편한 방법은?",
        [
          "저축 목표 금액을 먼저 정한다",
          "지출을 적어보고 계획한다",
          "매달 상황에 맞춰 조정한다",
          "가족이나 동료와 약속을 나눈다"
        ]
      ],
      [
        "예상치 못한 지출이 생기면?",
        [
          "목표를 잠시 다시 정한다",
          "필수 지출과 선택 지출을 구분한다",
          "다른 지출을 유연하게 조정한다",
          "도움을 구하고 해결책을 의논한다"
        ]
      ],
      [
        "어떤 저축 기록이 편할까요?",
        [
          "목표 달성 그래프",
          "가계부와 지출 정리",
          "가능한 액수를 꾸준히 확인",
          "서로 부담 없이 응원하는 약속"
        ]
      ]
    ],
    "results": [
      [
        "목표 설정형",
        "명확한 목표가 동기 부여에 도움이 되는 답을 골랐어요.",
        "소득과 필수 비용을 고려해 무리 없는 작은 목표부터 세워 보세요.",
        [
          "목표",
          "꾸준함"
        ],
        "이번 달에 가능한 범위를 먼저 적어 보세요."
      ],
      [
        "기록 관리형",
        "지출을 확인하면서 계획하는 편이 편해 보여요.",
        "기록이 부담스럽지 않도록 기본 지출 항목부터 시작해 보세요.",
        [
          "기록",
          "계획"
        ],
        "최근 지출 세 항목을 돌아보세요."
      ],
      [
        "유연한 조정형",
        "상황에 따라 계획을 조정하는 방법을 선호해요.",
        "고정비와 비상 상황을 고려해 실행 가능한 계획을 세워 보세요.",
        [
          "유연함",
          "현실성"
        ],
        "무리 없는 한 가지 지출을 살펴보세요."
      ],
      [
        "소통과 응원형",
        "함께 의논하거나 응원받는 방식이 편해 보여요.",
        "나의 경제 사정에 맞는 목표를 정하고 필요한 경우 신뢰할 수 있는 도움을 찾아보세요.",
        [
          "소통",
          "지속성"
        ],
        "저축의 이유를 한 문장으로 적어 보세요."
      ]
    ]
  },
  "travel": {
    "title": "마음이 쉬는 여행지",
    "questions": [
      [
        "쉬러 떠날 때 기대하는 것은?",
        [
          "활기찬 거리와 맛있는 음식",
          "고요한 숲이나 산책길",
          "새로운 풍경과 작은 모험",
          "소중한 사람과 편안한 시간"
        ]
      ],
      [
        "여행 중 가장 마음이 편해지는 순간은?",
        [
          "기분 좋은 활동을 마쳤을 때",
          "혼자 책을 읽거나 조용히 쉴 때",
          "우연히 멋진 곳을 발견했을 때",
          "함께 식사하고 이야기할 때"
        ]
      ],
      [
        "일정을 짠다면 어떤 방식이 좋나요?",
        [
          "즐거운 활동을 중심으로 정한다",
          "쉬는 시간을 충분히 확보한다",
          "선택지를 열어 두고 움직인다",
          "동행의 페이스도 함께 고려한다"
        ]
      ]
    ],
    "results": [
      [
        "활기 충전 여행",
        "활동 속에서 기분 전환을 기대하는 답이 많았어요.",
        "산책과 문화 체험을 즐길 수 있는 장소를 생각해 보세요.",
        [
          "도시",
          "문화"
        ],
        "가까운 전시나 시장을 가볍게 둘러보세요."
      ],
      [
        "고요한 쉼 여행",
        "한적한 풍경과 혼자 있는 시간을 선호해요.",
        "조용한 숲길이나 바닷가처럼 쉴 수 있는 곳이 후보가 될 수 있어요.",
        [
          "자연",
          "휴식"
        ],
        "가까운 공원을 잠시 걸어 보세요."
      ],
      [
        "자유로운 발견 여행",
        "새로운 풍경을 만나며 기분을 전환하고 싶어 해요.",
        "여유 있는 일정으로 낯선 동네나 골목을 탐색해 보세요.",
        [
          "탐험",
          "발견"
        ],
        "처음 가는 동네의 한 장소를 찾아 보세요."
      ],
      [
        "정다운 동행 여행",
        "동행과 함께 편안한 시간을 보내는 것을 선호해요.",
        "모두가 부담 없는 속도로 즐길 수 있는 장소를 생각해 보세요.",
        [
          "동행",
          "안정"
        ],
        "함께 쉬고 싶은 사람에게 가벼운 산책을 제안해 보세요."
      ]
    ]
  }
};
const PSYCH_TYPES = ['sun','moon','wind','spring'];
const PSYCH_MARKS = ['陽','月','風','泉'];
function psychQuiz(state) {
  const topic = Object.hasOwn(PSYCH_TOPICS,state.psychTopic)?PSYCH_TOPICS[state.psychTopic]:null;
  if(!topic)return {title:'오늘 나의 마음 알아보기',questions:PSYCH_QUESTIONS,results:PSYCH_RESULTS};
  return {title:topic.title,
    questions:topic.questions.map(([q,labels])=>({q,options:labels.map((label,i)=>({label,type:PSYCH_TYPES[i]}))})),
    results:Object.fromEntries(topic.results.map(([name,tagline,desc,strengths,tip],i)=>[PSYCH_TYPES[i],{hanja:PSYCH_MARKS[i],name,tagline,desc,strengths,tip}]))
  };
}
function psychTopicMenu(state) {
  return `<section class="p01-card" aria-label="심리풀이 주제 선택">
    <h3 class="p01-card-title">어떤 주제가 궁금하세요?</h3>
    <div class="p01-chiprow" role="group" aria-label="심리풀이 주제">${[['general','오늘의 마음'],...Object.entries(PSYCH_TOPICS).map(([key,v])=>[key,v.title])].map(([key,title])=>`<button type="button" class="p01-tab ${state.psychTopic===key?'is-active':''}" data-action="psych-topic" data-topic="${esc(key)}" aria-pressed="${state.psychTopic===key}">${esc(title)}</button>`).join('')}</div>
    <p class="p01-fineprint">내가 선택한 답변을 돌아보는 오락 콘텐츠예요. 심리 진단, 상대의 마음이나 확률 예측, 게임 능력 측정, 금융 조언이 아닙니다.</p>
  </section>`;
}

const ZODIAC_DATA = [
  { name: '쥐', hanja: '子', years: '1960 · 1972 · 1984 · 1996 · 2008 · 2020', trait: '눈치가 빠르고 꼼꼼하며, 기회를 놓치지 않는 알뜰함이 있어요.', tip: '작은 준비가 큰 도움이 되는 날이에요. 메모와 확인을 한 번 더 해 보세요.', keyword: '꼼꼼함' },
  { name: '소', hanja: '丑', years: '1961 · 1973 · 1985 · 1997 · 2009 · 2021', trait: '묵묵히 맡은 일을 해내는 우직함과 신뢰가 강점이에요.', tip: '서두르지 말고 하던 일을 끝까지 마무리해 보세요. 꾸준함이 빛납니다.', keyword: '우직함' },
  { name: '호랑이', hanja: '寅', years: '1962 · 1974 · 1986 · 1998 · 2010 · 2022', trait: '추진력과 용기가 넘치고, 앞장서는 기질이 있어요.', tip: '먼저 나서기 전에 주변을 한 번 살피면 일이 더 매끄러워져요.', keyword: '용기' },
  { name: '토끼', hanja: '卯', years: '1963 · 1975 · 1987 · 1999 · 2011 · 2023', trait: '온화하고 섬세하며, 사람들의 마음을 편하게 하는 힘이 있어요.', tip: '차분한 대화가 좋은 소식을 불러요. 무리한 일정은 줄여 보세요.', keyword: '섬세함' },
  { name: '용', hanja: '辰', years: '1964 · 1976 · 1988 · 2000 · 2012 · 2024', trait: '큰 그림을 그리는 스케일과 열정이 있는 유형이에요.', tip: '목표를 작게 쪼개어 오늘 할 일 하나만 정해 보세요.', keyword: '큰 그림' },
  { name: '뱀', hanja: '巳', years: '1965 · 1977 · 1989 · 2001 · 2013 · 2025', trait: '생각이 깊고 직관이 날카로우며, 조용히 실력을 쌓는 힘이 있어요.', tip: '마음에 품고 있던 생각을 한 가지 표현해 보면 흐름이 열립니다.', keyword: '직관' },
  { name: '말', hanja: '午', years: '1966 · 1978 · 1990 · 2002 · 2014 · 2026', trait: '활동적이고 솔직하며, 어디서나 분위기를 밝히는 에너지가 있어요.', tip: '밖으로 나가 몸을 움직이면 기분이 좋아지는 날이에요. 무리한 약속은 줄이세요.', keyword: '활력' },
  { name: '양', hanja: '未', years: '1967 · 1979 · 1991 · 2003 · 2015 · 2027', trait: '배려심이 깊고 꾸준하며, 곁을 따뜻하게 지켜 주는 유형이에요.', tip: '나를 위한 시간을 10분만 남겨 보세요. 돌봄도 균형이 중요합니다.', keyword: '배려' },
  { name: '원숭이', hanja: '申', years: '1968 · 1980 · 1992 · 2004 · 2016 · 2028', trait: '재주가 많고 임기응변이 뛰어나며, 새로운 방법을 잘 찾아요.', tip: '떠오른 아이디어 하나를 바로 적어 두면 좋은 결과로 이어져요.', keyword: '재치' },
  { name: '닭', hanja: '酉', years: '1969 · 1981 · 1993 · 2005 · 2017 · 2029', trait: '부지런하고 정리정돈을 잘하며, 맡은 일에 책임감이 강해요.', tip: '오늘은 미뤄 둔 정리·확인을 해 보세요. 깔끔함이 운을 돕습니다.', keyword: '부지런함' },
  { name: '개', hanja: '戌', years: '1970 · 1982 · 1994 · 2006 · 2018 · 2030', trait: '의리가 있고 솔직하며, 소중한 사람을 끝까지 챙기는 유형이에요.', tip: '가까운 사람에게 고맙다는 말 한마디를 전해 보세요.', keyword: '의리' },
  { name: '돼지', hanja: '亥', years: '1971 · 1983 · 1995 · 2007 · 2019 · 2031', trait: '넉넉하고 정이 많으며, 복을 부르는 여유가 있어요.', tip: '오늘은 편안하게 잘 먹고 잘 쉬는 것이 최고의 운을 돕는 방법이에요.', keyword: '넉넉함' },
];

const CONSTELLATION_DATA = [
  { name: '양자리', period: '3월 21일 ~ 4월 19일', start: [3, 21], end: [4, 19], keyword: '시작', point: '새로운 일에 첫걸음을 떼기 좋은 날이에요. 작은 계획 하나를 세워 보세요.', tip: '서두르다 실수하지 않도록 한 번 더 확인하세요.' },
  { name: '황소자리', period: '4월 20일 ~ 5월 20일', start: [4, 20], end: [5, 20], keyword: '안정', point: '서두르지 않아도 차분하게 성과가 쌓이는 날이에요. 익숙한 루틴을 지켜 보세요.', tip: '지출은 한 번 더 확인해 보세요.' },
  { name: '쌍둥이자리', period: '5월 21일 ~ 6월 21일', start: [5, 21], end: [6, 21], keyword: '소통', point: '누군가와의 대화에서 반가운 힌트를 얻을 수 있어요. 먼저 연락해 보세요.', tip: '말은 조금만 천천히 하면 오해가 줄어요.' },
  { name: '게자리', period: '6월 22일 ~ 7월 22일', start: [6, 22], end: [7, 22], keyword: '다정', point: '가족과 가까운 사람이 힘이 되는 날이에요. 집 안을 편안하게 정돈해 보세요.', tip: '기분이 오르내리면 따뜻한 차 한 잔을 마셔 보세요.' },
  { name: '사자자리', period: '7월 23일 ~ 8월 22일', start: [7, 23], end: [8, 22], keyword: '당당', point: '자신감을 갖고 앞장서면 주변의 신뢰를 얻는 날이에요. 칭찬에는 솔직히 감사해 보세요.', tip: '과한 욕심은 잠시 내려놓아도 괜찮아요.' },
  { name: '처녀자리', period: '8월 23일 ~ 9월 22일', start: [8, 23], end: [9, 22], keyword: '정돈', point: '세부적인 것을 점검하면 실수가 줄어드는 날이에요. 미뤄 둔 정리를 해 보세요.', tip: '완벽보다는 마무리에 초점을 맞추세요.' },
  { name: '천칭자리', period: '9월 23일 ~ 10월 22일', start: [9, 23], end: [10, 22], keyword: '균형', point: '관계와 일 사이의 균형을 잡기 좋은 날이에요. 예의 바른 한마디가 통합니다.', tip: '큰 결정은 서두르지 말고 하루 더 생각해 보세요.' },
  { name: '전갈자리', period: '10월 23일 ~ 11월 22일', start: [10, 23], end: [11, 22], keyword: '집중', point: '하나에 깊이 몰입하면 좋은 결과가 나오는 날이에요. 중요한 이야기는 믿을 수 있는 사람에게만 나누세요.', tip: '쉬는 시간을 미리 정해 두면 더 오래 집중할 수 있어요.' },
  { name: '사수자리', period: '11월 23일 ~ 12월 21일', start: [11, 23], end: [12, 21], keyword: '탐험', point: '새로운 곳이나 새로운 배움이 즐거움을 주는 날이에요. 짧게라도 바람을 쐬어 보세요.', tip: '지갑은 조금 아껴 쓰는 편이 좋아요.' },
  { name: '염소자리', period: '12월 22일 ~ 1월 19일', start: [12, 22], end: [1, 19], keyword: '책임', point: '맡은 일을 차근차근 해내면 인정을 받는 날이에요. 목표를 하나만 정해 보세요.', tip: '쉬는 것도 일의 일부예요.' },
  { name: '물병자리', period: '1월 20일 ~ 2월 18일', start: [1, 20], end: [2, 18], keyword: '발상', point: '남과 다른 아이디어가 빛을 보는 날이에요. 떠오른 생각을 메모해 보세요.', tip: '주변의 조언에도 귀를 기울여 보세요.' },
  { name: '물고기자리', period: '2월 19일 ~ 3월 20일', start: [2, 19], end: [3, 20], keyword: '공감', point: '마음이 따뜻해지고 감수성이 풍부해지는 날이에요. 음악이나 산책이 기분을 북돋아요.', tip: '남의 기분에 너무 휩쓸리지 않도록 나를 챙겨 주세요.' },
];

const SEASON_DATA = [
  { id: 'spring', name: '봄', hanja: '春', keyword: '새싹', message: '봄은 새로운 시작과 싹트는 기운의 계절이에요. 미뤄 둔 작은 계획을 하나 꺼내 보기 좋아요.', activity: '가벼운 산책, 화분 돌보기, 새로 배우기', care: '환절기에는 겉옷을 챙기고 일찍 잠들어 보세요.', tip: '작은 시작 하나를 오늘 해 보세요.' },
  { id: 'summer', name: '여름', hanja: '夏', keyword: '활기', message: '여름은 활기와 나눔의 기운이 넘치는 계절이에요. 사람들과 어울리며 기운을 나눠 보세요.', activity: '물가 산책, 가벼운 운동, 좋은 사람과 모임', care: '더위에 지치지 않게 물을 자주 마시고 한낮에는 그늘에서 쉬어 주세요.', tip: '수분을 충분히 챙기고 한낮 활동은 조금 줄여 보세요.' },
  { id: 'autumn', name: '가을', hanja: '秋', keyword: '결실', message: '가을은 결실과 정리의 계절이에요. 그동안 해 온 일을 돌아보고 마무리하기 좋아요.', activity: '독서, 정리정돈, 오랜 친구 만나기', care: '아침저녁 기온 차에 겉옷을 챙기세요.', tip: '미뤄 둔 일 하나를 마무리해 보세요.' },
  { id: 'winter', name: '겨울', hanja: '冬', keyword: '고요', message: '겨울은 고요함과 내실의 계절이에요. 몸과 마음을 따뜻하게 돌보며 다음 해를 준비하기 좋아요.', activity: '따뜻한 차 마시기, 실내 취미, 건강 챙기기', care: '장갑·겉옷을 챙기고 따뜻한 물을 자주 마셔요.', tip: '오늘은 조금 일찍 쉬어 보세요.' },
];

const PAST_LIFE_DATA = [
  { hanja: '記', name: '고요한 기록자', style: '조용히 관찰하고 기록하며 사람들을 도운 유형', story: '옛이야기 속 기록자는 마을의 이야기와 지혜를 모아 후대에 전했다고 해요. 오늘의 당신에게는 차분히 정리하는 힘이 잘 어울려요.', message: '오늘은 떠오른 생각을 한 줄이라도 적어 보세요. 기록이 길을 밝혀 줍니다.' },
  { hanja: '慈', name: '따뜻한 치유자', style: '곁에 있는 사람을 따뜻하게 보살핀 유형', story: '옛이야기 속 치유자는 다친 마음을 달래고 따뜻한 차를 건네는 사람으로 그려져요. 오늘의 당신에게는 공감하는 마음이 잘 어울려요.', message: '오늘은 가까운 사람에게 따뜻한 한마디를 건네 보세요.' },
  { hanja: '航', name: '자유로운 항해자', style: '낯선 길을 두려워하지 않고 새로운 것을 찾은 유형', story: '옛이야기 속 항해자는 넓은 바다를 건너 새로운 땅을 찾았다고 해요. 오늘의 당신에게는 호기심과 적응력이 잘 어울려요.', message: '평소와 다른 길이나 새로운 것을 하나 시도해 보세요.' },
  { hanja: '守', name: '든든한 지기', style: '맡은 자리를 묵묵히 지키며 사람들을 이끈 유형', story: '옛이야기 속 지기는 마을의 문을 지키며 모두가 안심하고 잠들 수 있게 했다고 해요. 오늘의 당신에게는 책임감과 꾸준함이 잘 어울려요.', message: '하던 일 하나를 끝까지 마무리해 보세요. 신뢰가 쌓입니다.' },
];

const BIRTHSTONE_DATA = [
  { month: 1, name: '가넷', colorHex: '#9b2335', meaning: '우정 · 성실 · 출발', tip: '붉은 계열 소품으로 포인트를 주면 좋아요.' },
  { month: 2, name: '자수정', colorHex: '#7d5ba6', meaning: '평온 · 지혜 · 마음의 안정', tip: '책상 위에 보라색 소품을 두면 차분해집니다.' },
  { month: 3, name: '아쿠아마린', colorHex: '#5fb0c4', meaning: '용기 · 평화 · 맑은 마음', tip: '물빛 파란 계열이 기분을 맑게 해 줍니다.' },
  { month: 4, name: '다이아몬드', colorHex: '#d9e2ec', meaning: '순수 · 불굴 · 약속', tip: '은은하게 반짝이는 금속 소품이 잘 어울려요.' },
  { month: 5, name: '에메랄드', colorHex: '#2f8a5b', meaning: '행운 · 희망 · 회복', tip: '초록 계열 한 가지로 기운을 더해 보세요.' },
  { month: 6, name: '진주', colorHex: '#efe6da', meaning: '우아함 · 건강 · 마음의 평화', tip: '부드러운 진주빛이 얼굴을 화사하게 보여요.' },
  { month: 7, name: '루비', colorHex: '#c0392b', meaning: '열정 · 보호 · 생명력', tip: '붉은 포인트로 활기를 더해 보세요.' },
  { month: 8, name: '페리도트', colorHex: '#8fae3a', meaning: '기쁨 · 화목 · 재물운', tip: '연두빛 소품이 기분을 밝혀 줍니다.' },
  { month: 9, name: '사파이어', colorHex: '#2a4d8f', meaning: '지혜 · 성실 · 신뢰', tip: '짙은 파란색이 차분한 인상을 줍니다.' },
  { month: 10, name: '오팔', colorHex: '#e0a6b8', meaning: '희망 · 창의 · 사랑', tip: '분홍빛 포인트가 사람을 부드럽게 보여요.' },
  { month: 11, name: '토파즈', colorHex: '#d9a441', meaning: '우정 · 풍요 · 긍정', tip: '노란 계열이 밝은 기분을 도와줍니다.' },
  { month: 12, name: '터키석', colorHex: '#3fa8a1', meaning: '행운 · 성공 · 평안', tip: '청록빛 소품이 상쾌한 기분을 줍니다.' },
];

const WISH_CATS = ['건강', '가족', '일', '여행', '배움', '마음의 평화'];
const WISH_REPLIES = {
  '건강': '건강 소원을 마음에 담았어요. 오늘 물 한 잔과 가벼운 스트레칭으로 몸을 챙겨 보세요.',
  '가족': '가족 소원을 마음에 담았어요. 오늘 가족에게 짧은 안부 한마디를 전해 보세요.',
  '일': '일 소원을 마음에 담았어요. 오늘 해낼 수 있는 작은 일 하나만 정해 보세요.',
  '여행': '여행 소원을 마음에 담았어요. 가 보고 싶은 곳 하나를 메모해 두면 마음이 설레어요.',
  '배움': '배움 소원을 마음에 담았어요. 오늘 10분만 배우고 싶은 것에 시간을 내 보세요.',
  '마음의 평화': '마음의 평화 소원을 마음에 담았어요. 오늘 잠깐이라도 조용히 숨을 고르는 시간을 가져 보세요.',
};

const DECISION_CATS = [
  { id: 'relation', label: '관계', advices: ['상대의 입장을 한 번 더 적어 보면 답이 보일 수 있어요.', '바라는 마음과 기대하는 행동을 나눠서 적어 보세요.', '지금 바로 결론을 내리기보다 한 번 더 대화해 보세요.'] },
  { id: 'work', label: '일·진로', advices: ['가장 작은 다음 행동 하나를 정해 오늘 안에 해 보세요.', '잘하고 싶은 마음과 꼭 해야 할 일을 나눠 적어 보세요.', '주변에 한 번 물어보면 놓친 길이 보일 수 있어요.'] },
  { id: 'money', label: '돈', advices: ['이번 주 꼭 필요한 지출과 미룰 수 있는 지출을 나눠 적어 보세요.', '한 달 고정지출을 먼저 확인하면 결정이 쉬워져요.', '큰 지출은 하루 뒤에 다시 확인해 보세요.'] },
  { id: 'health', label: '건강', advices: ['잠과 식사 리듬부터 한 가지씩 돌아보세요.', '불편한 증상이 이어지면 병원에서 상담해 보세요.', '오늘은 무리한 일정을 하나 줄여 보세요.'] },
  { id: 'daily', label: '일상', advices: ['지금 가장 신경 쓰이는 일 하나만 골라 보세요.', '할 일을 세 가지 이하로 줄여 적어 보세요.', '10분만 비우는 시간을 정해 보세요.'] },
];
const DECISION_QUESTIONS = [
  '지금 가장 바라는 결과는 무엇인가요?',
  '오늘 바로 할 수 있는 작은 행동 하나는 무엇인가요?',
  '조금 더 생각해도 괜찮은 부분은 무엇인가요?',
];

const COOKIE_FORTUNES = [
  { message: '작은 시작이 좋은 소식을 불러옵니다.', keyword: '첫걸음' },
  { message: '오늘 건넨 한마디가 오래 남습니다.', keyword: '친절' },
  { message: '서두르지 않으면 필요한 것이 제때 옵니다.', keyword: '여유' },
  { message: '정리한 자리에 기회가 들어옵니다.', keyword: '정돈' },
  { message: '오랜만에 연락해 보면 반가운 소식이 따라옵니다.', keyword: '안부' },
  { message: '작은 지출을 아끼면 큰 보람이 됩니다.', keyword: '절약' },
  { message: '웃는 얼굴에는 좋은 인연이 찾아옵니다.', keyword: '미소' },
  { message: '오늘의 수고는 내일의 든든함이 됩니다.', keyword: '꾸준함' },
  { message: '쉬어 가는 걸음이 더 멀리 갑니다.', keyword: '휴식' },
  { message: '준비한 사람에게 행운의 문이 열립니다.', keyword: '준비' },
  { message: '따뜻한 말 한마디가 관계를 살립니다.', keyword: '다정함' },
  { message: '건강한 습관 하나가 복을 부릅니다.', keyword: '습관' },
];

const MUK_DATA = [
  {
    id: 'forehead', label: '이마', term: '이마 · 천정(天庭)',
    meaning: '이마는 생각과 앞일을 내다보는 기운을 상징한다고 전해져요. 넓고 맑게 드러난 이마는 마음이 열려 있다는 상징으로 소개됩니다.',
    modern: '현대적으로는 이마를 드러내는 밝은 표정이 인상을 좋게 만든다고 이야기해요.',
  },
  {
    id: 'brow', label: '눈썹', term: '눈썹 · 보호와 기세',
    meaning: '눈썹은 나를 지키는 기세를 상징해요. 짙고 가지런한 눈썹은 우직함과 결단력을 뜻한다고 전해집니다.',
    modern: '표정을 편안하게 펴면 눈썹 사이의 긴장도 함께 풀립니다.',
  },
  {
    id: 'eye', label: '눈', term: '눈 · 마음의 창',
    meaning: '눈은 마음의 창이라 하여 정직함과 총명함을 상징해요. 또렷한 눈빛은 집중력과 생기를 뜻한다고 봅니다.',
    modern: '눈을 마주하며 이야기하면 상대에게 신뢰감을 주기 쉽습니다.',
  },
  {
    id: 'nose', label: '코', term: '코 · 재물과 중심',
    meaning: '코는 재물과 중심을 상징해요. 반듯하고 넉넉한 코는 꾸준히 모으는 복을 뜻한다고 전해집니다.',
    modern: '고개를 곧게 세우고 깊게 숨을 쉬면 자신감 있는 인상이 됩니다.',
  },
  {
    id: 'mouth', label: '입', term: '입 · 소통과 신뢰',
    meaning: '입은 소통과 신뢰를 상징해요. 입꼬리가 올라간 인상은 말과 관계가 부드럽다는 상징으로 봅니다.',
    modern: '웃으며 말하는 습관 하나가 대인관계를 밝게 만듭니다.',
  },
  {
    id: 'ear', label: '귀', term: '귀 · 복과 지혜',
    meaning: '귀는 복과 지혜를 상징해요. 두툼한 귀는 건강과 총명함을 뜻한다고 전해집니다.',
    modern: '상대의 말을 끝까지 듣는 태도가 가장 좋은 귀를 만듭니다.',
  },
];

const MONEY_TOPICS = [
  { id: 'save', label: '생활 절약', icon: '節', items: ['장보기 전에 꼭 살 목록 적어 두기', '단위 가격(100g당 가격) 비교하기', '한 달 지출을 항목별로 기록하기', '정기구독·자동이체 목록 점검하기', '한 주에 하루는 외식 대신 집밥 해 보기'] },
  { id: 'fixed', label: '고정지출 점검', icon: '計', items: ['통신·인터넷 요금제 비교해 보기', '자동이체 내역을 거래처별로 확인하기', '연간 결제·멤버십 만료일 달력에 적기', '관리비·공과금 고지서 꼼꼼히 확인하기'] },
  { id: 'reserve', label: '저축·비상금', icon: '蓄', items: ['비상금은 생활비 3개월 치를 목표로 정하기', '월급일 다음 날 자동이체 저축 설정하기', '비상금과 생활비 통장 나눠 두기', '작은 목표 금액부터 채워 보기', '예금·적금 약정 조건 확인하기'] },
  { id: 'housing', label: '부동산·집 계약 참고', icon: '家', items: ['계약 전 등기부등본·물건 상태 확인하기', '임대인·중개사가 신뢰할 수 있는지 확인하기', '보증금·월세·관리비 총액 계산하기', '계약서 특약 사항 꼼꼼히 확인하기', '전입신고·확정일자(해당 시) 일정 메모하기'] },
];

/* ------------------------------------------------------------------ */
/* 상태 초기화 및 계산 도우미                                          */
/* ------------------------------------------------------------------ */

function createMoneyChecks() {
  const out = {};
  MONEY_TOPICS.forEach((t) => { out[t.id] = new Array(t.items.length).fill(false); });
  return out;
}

function createInitialState(view) {
  return {
    view: view || 'report',
    hobby: 'golf',
    styleScene: 'casual',
    foodIdx: 0,
    numberNumbers: [],
    socialCat: 'family',
    sportsTab: 'baseball',
    fortuneType: null,
    clearingChip: null,
    clearingChecks: [false, false, false],
    moveDate: '',
    moveSubmitted: false,
    moveChecks: new Array(MOVING_CHECKLIST.length).fill(false),
    moveError: '',
    charmIndex: -1,
    charmLast: -1,
    dreamQuery: '',
    dreamSearched: false,
    dreamSearchedQuery: '',
    dreamResultKey: null,
    dreamError: '',
    psychTopic: 'general',
    psychStep: 0,
    psychAnswers: [],
    psychResult: null,
    facePart: 'forehead',
    zodiac: null,
    stars: null,
    season: null,
    pastLife: null,
    birthstone: null,
    wishText: '',
    wishCategory: '건강',
    wishError: '',
    wishes: [],
    wishReply: '',
    decisionText: '',
    decisionCategory: 'relation',
    decisionError: '',
    decisionQuery: '',
    decisionShown: false,
    decisionAdviceIdx: 0,
    cookieState: 'closed',
    cookieIndex: -1,
    cookieLast: -1,
    moneyTopic: 'save',
    moneyChecks: createMoneyChecks(),
  };
}

function drawLuckyNumbers() {
  const pool = Array.from({ length: 45 }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 6).sort((a, b) => a - b);
}

function zodiacIndexFromYear(year) {
  if (!(year >= 1900 && year <= 2100)) return null;
  return (((year - 1900) % 12) + 12) % 12;
}

function constellationIndexFromDate(month, day) {
  const md = month * 100 + day;
  for (let i = 0; i < CONSTELLATION_DATA.length; i += 1) {
    const c = CONSTELLATION_DATA[i];
    const s = c.start[0] * 100 + c.start[1];
    const e = c.end[0] * 100 + c.end[1];
    if (s <= e) {
      if (md >= s && md <= e) return i;
    } else if (md >= s || md <= e) {
      return i;
    }
  }
  return null;
}

function seasonIndexFromMonth(month) {
  if (month >= 3 && month <= 5) return 0;
  if (month >= 6 && month <= 8) return 1;
  if (month >= 9 && month <= 11) return 2;
  return 3;
}

function pastLifeIndexFromBirth(bd) {
  if (!bd) return null;
  return ((bd.year + bd.month + bd.day) % PAST_LIFE_DATA.length + PAST_LIFE_DATA.length) % PAST_LIFE_DATA.length;
}

/* ------------------------------------------------------------------ */
/* 생일 달력 유형·해석값 보조 (음력→양력/사주 계산은 PM 엔진 담당)        */
/* ------------------------------------------------------------------ */

const ZODIAC_BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const ZODIAC_BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

function toPositiveInt(raw) {
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const i = Math.trunc(n);
  return i > 0 ? i : null;
}

function parseSolarParts(raw) {
  if (raw == null || raw === '') return null;
  if (raw instanceof Date) {
    const p = parseBirthDate(raw);
    return p ? { year: p.year, month: p.month, day: p.day } : null;
  }
  if (typeof raw === 'object') {
    const yRaw = raw.y != null ? raw.y : (raw.year != null ? raw.year : (raw.solarYear != null ? raw.solarYear : raw.solar_year));
    const mRaw = raw.m != null ? raw.m : (raw.month != null ? raw.month : (raw.solarMonth != null ? raw.solarMonth : raw.solar_month));
    const dRaw = raw.d != null ? raw.d : (raw.day != null ? raw.day : (raw.solarDay != null ? raw.solarDay : raw.solar_day));
    const y = toPositiveInt(yRaw);
    const m = toPositiveInt(mRaw);
    const d = toPositiveInt(dRaw);
    if (m != null && m >= 1 && m <= 12) {
      if (d == null) return { year: (y != null && y >= 1900 && y <= 2100) ? y : null, month: m, day: null };
      if (d >= 1 && d <= 31) return { year: (y != null && y >= 1900 && y <= 2100) ? y : null, month: m, day: d };
    }
    return null;
  }
  const p = parseBirthDate(raw);
  return p ? { year: p.year, month: p.month, day: p.day } : null;
}

function detectProfileCalendar(profile) {
  if (!profile || typeof profile !== 'object') return 'unknown';
  const list = [profile.calendar, profile.calendarType, profile.calendar_type, profile.calType, profile.birthCalendar, profile.birth_calendar];
  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    if (raw == null || raw === '') continue;
    const s = String(raw).trim().toLowerCase();
    if (!s) continue;
    if (s.indexOf('lunar') >= 0 || s.indexOf('음력') >= 0 || s.indexOf('윤달') >= 0 || s.indexOf('leap') >= 0) return 'lunar';
    if (s.indexOf('solar') >= 0 || s.indexOf('양력') >= 0) return 'solar';
  }
  const flags = [profile.isLunar, profile.is_lunar, profile.lunar];
  for (let i = 0; i < flags.length; i += 1) {
    const f = flags[i];
    if (f === true || f === 'true' || f === 'Y' || f === 'y' || f === 1) return 'lunar';
  }
  if (profile.isLunar === false || profile.is_lunar === false || profile.lunar === false || profile.lunar === 'false') return 'solar';
  return 'unknown';
}

function isLunarContext(context, profile) {
  const pc = detectProfileCalendar(profile);
  if (pc === 'lunar') return true;
  if (pc === 'solar') return false;
  const facts = getFacts(context);
  if (facts) {
    const list = [facts.cal, facts.calendar, facts.calendarType];
    for (let i = 0; i < list.length; i += 1) {
      const raw = list[i];
      if (raw == null || raw === '') continue;
      const s = String(raw).trim().toLowerCase();
      if (s.indexOf('lunar') >= 0 || s.indexOf('음력') >= 0 || s.indexOf('윤달') >= 0 || s.indexOf('leap') >= 0) return true;
      if (s.indexOf('solar') >= 0 || s.indexOf('양력') >= 0) return false;
    }
  }
  return false;
}

function zodiacIndexFromRaw(raw) {
  if (raw == null || raw === '') return null;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const n = Math.trunc(raw);
    if (n >= 0 && n < ZODIAC_DATA.length) return n;
    if (n >= 1900 && n <= 2100) return zodiacIndexFromYear(n);
    return null;
  }
  if (typeof raw === 'object') return null;
  const s = String(raw).trim();
  if (!s) return null;
  for (let i = 0; i < ZODIAC_DATA.length; i += 1) {
    if (s === ZODIAC_DATA[i].name || s === `${ZODIAC_DATA[i].name}띠` || s === ZODIAC_DATA[i].hanja) return i;
  }
  // '을사'·'을사년'·'乙巳'처럼 연주(간지)가 오면 끝글자(지지)부터 찾는다.
  // ('신유'의 첫 글자 '신'은 천간이면서 지지 글자와 겹치므로 끝에서부터 검사한다.)
  for (let i = s.length - 1; i >= 0; i -= 1) {
    const ch = s.charAt(i);
    let idx = ZODIAC_BRANCHES.indexOf(ch);
    if (idx < 0) idx = ZODIAC_BRANCHES_HANJA.indexOf(ch);
    if (idx >= 0) return idx;
  }
  for (let i = 0; i < ZODIAC_DATA.length; i += 1) {
    if (s.indexOf(ZODIAC_DATA[i].name) >= 0) return i;
  }
  return null;
}

function getFactsZodiacIndex(facts) {
  if (!facts || typeof facts !== 'object') return null;
  const list = [
    facts.zodiac,
    facts.zodiacName,
    facts.zodiacIndex,
    facts.pillars ? facts.pillars.year : null,
    facts.pillars ? facts.pillars.yearBranch : null,
    facts.pillars ? facts.pillars.year_branch : null,
    facts.P ? facts.P.year : null,
    facts.yearPillar,
  ];
  for (let i = 0; i < list.length; i += 1) {
    const idx = zodiacIndexFromRaw(list[i]);
    if (idx != null) return idx;
  }
  return null;
}

function getResolvedSolarParts(context) {
  const facts = getFacts(context);
  const profile = getProfile(context);
  const sources = [];
  if (facts) {
    if (facts.solar != null) sources.push(facts.solar);
    ['solarDate', 'solar_date', 'solarBirthDate', 'solarBirthday', 'solarBirth', 'resolvedSolarDate'].forEach((k) => {
      if (facts[k] != null) sources.push(facts[k]);
    });
    if (facts.solarY != null || facts.solarYear != null || facts.solarM != null || facts.solarMonth != null || facts.solarD != null || facts.solarDay != null) {
      sources.push({
        y: facts.solarY != null ? facts.solarY : facts.solarYear,
        m: facts.solarM != null ? facts.solarM : facts.solarMonth,
        d: facts.solarD != null ? facts.solarD : facts.solarDay,
      });
    }
  }
  if (profile) {
    if (profile.solar != null) sources.push(profile.solar);
    ['solarDate', 'solar_date', 'solarBirthDate', 'solarBirthday', 'solarBirth', 'resolvedSolarDate'].forEach((k) => {
      if (profile[k] != null) sources.push(profile[k]);
    });
    if (profile.solarY != null || profile.solarYear != null || profile.solarM != null || profile.solarMonth != null || profile.solarD != null || profile.solarDay != null) {
      sources.push({
        y: profile.solarY != null ? profile.solarY : profile.solarYear,
        m: profile.solarM != null ? profile.solarM : profile.solarMonth,
        d: profile.solarD != null ? profile.solarD : profile.solarDay,
      });
    }
  }
  for (let i = 0; i < sources.length; i += 1) {
    const parsed = parseSolarParts(sources[i]);
    if (parsed) return parsed;
  }
  return null;
}

function getAutoPickInfo(context) {
  const profile = getProfile(context);
  const facts = getFacts(context);
  const birth = getBirthParts(profile);
  const lunar = isLunarContext(context, profile);
  const resolvedSolar = getResolvedSolarParts(context);
  const factsZodiac = getFactsZodiacIndex(facts);
  let zodiac = factsZodiac;
  if (zodiac == null && !lunar && birth) zodiac = zodiacIndexFromYear(birth.year);
  const solarPick = resolvedSolar || (!lunar ? birth : null);
  const hasSolarMonth = !!(solarPick && solarPick.month >= 1 && solarPick.month <= 12);
  const hasSolarDay = !!(hasSolarMonth && solarPick.day != null && solarPick.day >= 1 && solarPick.day <= 31);
  const hasSolarFull = !!(hasSolarDay && solarPick.year != null);
  const stars = hasSolarDay ? constellationIndexFromDate(solarPick.month, solarPick.day) : null;
  const birthstone = hasSolarMonth ? solarPick.month - 1 : null;
  const pastLife = hasSolarFull ? pastLifeIndexFromBirth({ year: solarPick.year, month: solarPick.month, day: solarPick.day }) : null;
  return {
    lunar: lunar,
    zodiac: zodiac,
    stars: stars,
    birthstone: birthstone,
    pastLife: pastLife,
    zodiacNeedsManual: lunar && factsZodiac == null,
    starsNeedsManual: lunar && !hasSolarDay,
    birthstoneNeedsManual: lunar && !hasSolarMonth,
    pastLifeNeedsManual: lunar && !hasSolarFull,
  };
}

function findDream(query) {
  const q = String(query || '').replace(/\s+/g, '').toLowerCase();
  if (!q) return null;
  let best = null;
  let bestLen = 0;
  DREAM_ENTRIES.forEach((entry) => {
    const candidates = [entry.title].concat(entry.aliases);
    candidates.forEach((alias) => {
      const a = String(alias).replace(/\s+/g, '').toLowerCase();
      if (!a) return;
      if (entry.key === 'sun-dream' && a === '해' && q !== '해') return;
      const matched = q.includes(a) || (a.length >= 2 && q.length >= 2 && a.includes(q));
      if (matched && a.length > bestLen) {
        best = entry;
        bestLen = a.length;
      }
    });
  });
  return best;
}

function runDreamSearch(state, rawQuery) {
  const q = String(rawQuery != null ? rawQuery : state.dreamQuery || '').trim();
  if (!q) {
    state.dreamError = '꿈에서 본 것을 한 단어로 입력해 주세요.';
    state.dreamSearched = false;
    state.dreamSearchedQuery = '';
    state.dreamResultKey = null;
    return;
  }
  state.dreamError = '';
  state.dreamSearched = true;
  state.dreamSearchedQuery = q;
  const found = findDream(q);
  state.dreamResultKey = found ? found.key : null;
}

function computePsychResult(answers) {
  const counts = { sun: 0, moon: 0, wind: 0, spring: 0 };
  (answers || []).forEach((t) => { if (counts[t] != null) counts[t] += 1; });
  let best = 'sun';
  ['sun', 'moon', 'wind', 'spring'].forEach((k) => {
    if (counts[k] > counts[best]) best = k;
  });
  return best;
}

function submitMoving(state) {
  const today = getSeoulToday();
  const val = String(state.moveDate || '').trim();
  if (!val) {
    state.moveError = '이사 예정일을 먼저 선택해 주세요.';
    state.moveSubmitted = false;
    return false;
  }
  const parsed = parseIsoDate(val);
  if (!parsed) {
    state.moveError = '날짜 형식을 확인해 주세요. (예: 2027-01-16)';
    state.moveSubmitted = false;
    return false;
  }
  if (diffDays(today.iso, val) < 0) {
    state.moveError = '지난 날짜예요. 오늘 이후 날짜를 선택해 주세요.';
    state.moveSubmitted = false;
    return false;
  }
  state.moveError = '';
  state.moveSubmitted = true;
  if (!Array.isArray(state.moveChecks) || state.moveChecks.length !== MOVING_CHECKLIST.length) {
    state.moveChecks = new Array(MOVING_CHECKLIST.length).fill(false);
  }
  return true;
}

function openCookie(state) {
  let idx = Math.floor(Math.random() * COOKIE_FORTUNES.length);
  if (COOKIE_FORTUNES.length > 1 && idx === state.cookieLast) {
    idx = (idx + 1 + Math.floor(Math.random() * (COOKIE_FORTUNES.length - 1))) % COOKIE_FORTUNES.length;
  }
  state.cookieIndex = idx;
  state.cookieLast = idx;
  state.cookieState = 'open';
}

function openCharm(state) {
  let idx = Math.floor(Math.random() * CHARM_CARDS.length);
  if (CHARM_CARDS.length > 1 && idx === state.charmLast) {
    idx = (idx + 1 + Math.floor(Math.random() * (CHARM_CARDS.length - 1))) % CHARM_CARDS.length;
  }
  state.charmIndex = idx;
  state.charmLast = idx;
}

/* ------------------------------------------------------------------ */
/* 렌더링: 홈 (/luck/report)                                           */
/* ------------------------------------------------------------------ */

function renderProfileBar(profile, dayElement) {
  if (!profile) {
    return `
      <div class="p01-profilebar" role="region" aria-label="내 정보 상태">
        <div class="p01-profilebar-main">
          <span class="p01-profile-name">사주 프로필 없음</span>
          <span class="p01-profile-meta">생년월일과 태어난 시간을 입력하면 내 기운에 맞춘 리포트가 열려요.</span>
        </div>
        <button type="button" class="p01-mini-btn p01-mini-btn--gold" data-action="profile-setup" data-missing="profile">프로필 만들기</button>
      </div>`;
  }
  const name = getProfileName(profile);
  const birth = getBirthParts(profile);
  const isLunarProfile = detectProfileCalendar(profile) === 'lunar';
  const birthText = birth ? `${isLunarProfile ? '음력 ' : ''}${birth.year}년 ${birth.month}월 ${birth.day}일` : '생년월일 미입력';
  const time = getBirthTimeText(profile);
  const timeChip = time
    ? `<span class="p01-chip p01-chip--ok">출생시간 ${esc(time)}</span>`
    : '<span class="p01-chip p01-chip--warn">출생시간 미상</span>';
  const elementChip = dayElement
    ? `<span class="p01-chip p01-chip--ok">오늘의 기운 · ${dayElement}(${ELEMENTS[dayElement].hanja})</span>`
    : '<span class="p01-chip p01-chip--warn">오늘의 기운 준비 중</span>';
  return `
    <div class="p01-profilebar" role="region" aria-label="내 정보 상태">
      <div class="p01-profilebar-main">
        <span class="p01-profile-name">${esc(name)} 님</span>
        <span class="p01-profile-meta">${esc(birthText)}</span>
        ${timeChip}
        ${elementChip}
      </div>
      <button type="button" class="p01-mini-btn" data-action="profile-open">프로필 정보</button>
    </div>`;
}

function renderReportBody(report) {
  return `
    <div class="p01-color-spot">
      <span class="p01-swatch" style="--sw:${report.colorHex}" role="img" aria-label="행운색 ${esc(report.colorName)}"></span>
      <div class="p01-color-copy">
        <p class="p01-color-kicker">오늘의 행운색</p>
        <p class="p01-color-name">${esc(report.colorName)}</p>
        <p class="p01-color-reason">${esc(report.colorReason)}</p>
      </div>
    </div>
    <dl class="p01-fact-grid">
      <div class="p01-fact"><dt>옷차림</dt><dd>${esc(report.outfit)}</dd></div>
      <div class="p01-fact"><dt>음식</dt><dd>${esc(report.food)}</dd></div>
      <div class="p01-fact"><dt>행운 숫자</dt><dd class="p01-fact-strong">${esc(report.number)}</dd></div>
      <div class="p01-fact"><dt>방향·공간</dt><dd>${esc(report.direction)}</dd></div>
      <div class="p01-fact p01-fact--wide"><dt>관계 팁</dt><dd>${esc(report.relation)}</dd></div>
    </dl>
    <p class="p01-summary">“${esc(report.summary)}”</p>`;
}

function renderHobbySection(state) {
  const current = HOBBY_TABS.find((t) => t.id === state.hobby) || HOBBY_TABS[0];
  return `
    <section class="p01-card p01-hobby" aria-labelledby="p01-hobby-title">
      <div class="p01-section-head">
        <h2 class="p01-section-title" id="p01-hobby-title">선택형 취미 운세</h2>
        ${badge('fun', '오락 정보')}
      </div>
      <p class="p01-section-desc">좋아하는 취미를 골라 오늘의 재미있는 팁을 확인해 보세요.</p>
      <div class="p01-chiprow" role="group" aria-label="취미 선택">
        ${HOBBY_TABS.map((t) => {
          const active = state.hobby === t.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="hobby" data-hobby="${t.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span aria-hidden="true">${t.icon}</span> ${esc(t.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-tip-panel" aria-live="polite">
        <span class="p01-tip-icon" aria-hidden="true">${current.icon}</span>
        <div>
          <p class="p01-tip-title">${esc(current.label)} 오늘의 팁 <span class="p01-tip-tag">오락 정보</span></p>
          <p class="p01-tip-text">${esc(current.tip)}</p>
        </div>
      </div>
      <p class="p01-fineprint">재미로 보는 오락 정보이며 실제 경기력·수확과는 무관합니다.</p>
    </section>`;
}

function renderMenuSection() {
  return `
    <section class="p01-menu-section" aria-labelledby="p01-menu-title">
      <div class="p01-section-head">
        <h2 class="p01-section-title p01-section-title--light" id="p01-menu-title">생활 운세</h2>
        <span class="p01-section-count">21가지</span>
      </div>
      <p class="p01-menu-lead">매일 가볍게 눌러 보는 생활 속 운세와 참고 콘텐츠예요.</p>
      ${MENU_GROUPS.map((group) => `
        <div class="p01-menu-group">
          <h3 class="p01-menu-group-title">${esc(group)}</h3>
          <ul class="p01-menu-grid">
            ${Object.keys(MENU_META).filter((id) => MENU_META[id].group === group).map((id) => {
              const m = MENU_META[id];
              return `<li>
                <button type="button" class="p01-menu-card" data-action="open" data-menu="${id}" aria-label="${esc(m.title)} — ${esc(m.short)} (${esc(m.badge)})">
                  <span class="p01-menu-icon" aria-hidden="true">${m.icon}</span>
                  <span class="p01-menu-body">
                    <span class="p01-menu-title">${esc(m.title)}</span>
                    <span class="p01-menu-desc">${esc(m.short)}</span>
                    <span class="p01-badges">${badge(m.badgeType, m.badge)}</span>
                  </span>
                  <span class="p01-menu-arrow" aria-hidden="true">›</span>
                </button>
              </li>`;
            }).join('')}
          </ul>
        </div>`).join('')}
    </section>`;
}

function renderFooter() {
  return `
    <footer class="p01-footer">
      <button type="button" class="p01-cta p01-cta--traditional" data-action="traditional">
        <span class="p01-cta-kicker">사주도사 정통사주</span>
        <span class="p01-cta-main">정통사주에서 자세히 보기 →</span>
      </button>
      <p class="p01-disclaimer">생활 운세는 재미로 보는 참고 정보예요. 의료·법률·투자 등 중요한 결정은 전문가와 상담해 주세요.</p>
      <p class="p01-module-meta">사주도사 · 오늘의 행운</p>
    </footer>`;
}

function renderElementGuide(profile, headingTag) {
  const hasProfile = !!profile;
  const missing = hasProfile ? 'facts' : 'profile';
  const tag = headingTag === 'h3' ? 'h3' : 'h2';
  return `
    <section class="p01-guide" aria-labelledby="p01-guide-title">
      <div class="p01-guide-seal" aria-hidden="true">命</div>
      <${tag} class="p01-guide-title" id="p01-guide-title">${hasProfile ? '오늘의 행운 정보를 준비하고 있어요' : '내 사주 정보를 연결하면 오늘의 행운이 열려요'}</${tag}>
      <p class="p01-guide-text">${hasProfile
        ? '프로필은 확인되었어요. 사주 정보를 한 번 더 확인하면 오늘의 기운에 맞춘 안내가 열려요.'
        : '생년월일과 태어난 시간(선택)을 입력하면 오늘의 기운에 맞춘 행운색·옷차림·음식·숫자·관계 팁을 보여 드려요.'}</p>
      <button type="button" class="p01-cta" data-action="profile-setup" data-missing="${missing}">${hasProfile ? '프로필 확인하기' : '프로필 입력하고 내 행운 보기'}</button>
      <p class="p01-guide-note">프로필 화면으로 이동해요.</p>
    </section>`;
}

function renderHome(context, state) {
  const profile = getProfile(context);
  const dayElement = getDayElement(context);
  const today = getSeoulToday();
  const dateStr = `${today.y}년 ${today.m}월 ${today.d}일 ${weekdayKo(today.iso)}`;
  const hasFacts = !!dayElement;
  const reportEl = hasFacts ? ELEMENTS[dayElement] : ELEMENTS['목'];

  const guideHtml = hasFacts ? '' : renderElementGuide(profile, 'h2');

  const reportCard = hasFacts
    ? `
      <section class="p01-card p01-card--framed p01-report-card" aria-labelledby="p01-report-title">
        <div class="p01-report-head">
          <div class="p01-seal" aria-hidden="true">運</div>
          <div class="p01-report-headtext">
            <h2 class="p01-report-title" id="p01-report-title">오늘의 행운 리포트</h2>
            <p class="p01-report-date">${esc(dateStr)}</p>
          </div>
          <div class="p01-badges p01-report-badges">
            ${badge('fact', `오늘의 기운 · ${dayElement}(${reportEl.hanja})`)}
            ${badge('example', '참고 정보')}
          </div>
        </div>
        <p class="p01-report-sub">오늘의 중심 기운 <strong>${dayElement}(${reportEl.hanja})</strong>에 맞춘 행운 안내예요.</p>
        ${renderReportBody(reportEl)}
      </section>`
    : `
      <section class="p01-card p01-card--framed p01-report-card p01-report-card--sample" aria-labelledby="p01-report-title">
        <div class="p01-report-head">
          <div class="p01-seal" aria-hidden="true">運</div>
          <div class="p01-report-headtext">
            <h2 class="p01-report-title" id="p01-report-title">오늘의 행운 리포트</h2>
            <p class="p01-report-date">${esc(dateStr)}</p>
          </div>
          <div class="p01-badges p01-report-badges">
            ${badge('example', '샘플 리포트')}
          </div>
        </div>
        <p class="p01-sample-note">지금은 샘플 리포트예요. 프로필을 연결하면 내 기운에 맞춘 행운색·옷차림·음식·숫자·관계 팁이 표시됩니다.</p>
        ${renderReportBody(reportEl)}
      </section>`;

  return `
    <button type="button" class="p01-skip" data-action="skip-content">본문으로 건너뛰기</button>
    <header class="p01-header">
      <p class="p01-brand"><span class="p01-brand-seal" aria-hidden="true">運</span><span>사주도사 <span class="p01-brand-sub">· 오늘의 행운</span></span></p>
      <h1 class="p01-title" id="p01-home-title" tabindex="-1">오늘의 행운 리포트</h1>
      <p class="p01-date">${esc(dateStr)}</p>
    </header>
    ${renderProfileBar(profile, dayElement)}
    <div id="p01-main-content" class="p01-main" tabindex="-1">
      ${guideHtml}
      ${reportCard}
      ${renderHobbySection(state)}
      ${renderMenuSection()}
    </div>
    ${renderFooter()}`;
}

/* ------------------------------------------------------------------ */
/* 렌더링: 21개 하위 뷰                                                 */
/* ------------------------------------------------------------------ */

function renderStyle(state, profile, dayElement) {
  const hasFacts = !!dayElement;
  const el = hasFacts ? dayElement : '목';
  const info = ELEMENTS[el];
  const scene = STYLE_SCENES.find((s) => s.id === state.styleScene) || STYLE_SCENES[0];
  return `
    ${hasFacts ? '' : renderElementGuide(profile, 'h3')}
    <section class="p01-card p01-card--framed" aria-labelledby="p01-style-title">
      <div class="p01-section-head">
        <h3 class="p01-card-title" id="p01-style-title">오늘의 행운색과 옷차림</h3>
        <div class="p01-badges">${hasFacts ? badge('fact', `오늘의 기운 · ${el}(${info.hanja})`) : badge('example', '샘플 리포트')}${badge('example', '참고 정보')}</div>
      </div>
      ${hasFacts ? '' : '<p class="p01-sample-note">프로필을 연결하면 내 기운에 맞춘 색과 옷차림이 표시돼요. 지금은 샘플이에요.</p>'}
      <div class="p01-color-spot">
        <span class="p01-swatch" style="--sw:${info.colorHex}" role="img" aria-label="행운색 ${esc(info.colorName)}"></span>
        <div class="p01-color-copy">
          <p class="p01-color-kicker">오늘의 행운색</p>
          <p class="p01-color-name">${esc(info.colorName)}</p>
          <p class="p01-color-reason">${esc(info.colorReason)}</p>
        </div>
      </div>
      <div class="p01-tip-panel">
        <span class="p01-tip-icon" aria-hidden="true">衣</span>
        <div>
          <p class="p01-tip-title">옷차림 팁</p>
          <p class="p01-tip-text">${esc(info.outfit)}</p>
        </div>
      </div>
      <h4 class="p01-subtitle">오늘의 외출 스타일</h4>
      <div class="p01-chiprow" role="group" aria-label="외출 스타일 선택">
        ${STYLE_SCENES.map((s) => {
          const active = scene.id === s.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="style-scene" data-scene="${s.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}${esc(s.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-tip-panel" aria-live="polite">
        <div>
          <p class="p01-tip-title">${esc(scene.label)} 코디 포인트</p>
          <p class="p01-tip-text">${esc(scene.tip)} ${esc(info.colorName)} 계열을 한 가지 소품으로 더해 보세요.</p>
        </div>
      </div>
      <p class="p01-fineprint">재미로 보는 참고 정보예요.</p>
    </section>`;
}

function renderFood(state, profile, dayElement) {
  const hasFacts = !!dayElement;
  const el = hasFacts ? dayElement : '목';
  const info = ELEMENTS[el];
  const extra = FOOD_EXTRA[el];
  const idx = ((state.foodIdx % extra.combos.length) + extra.combos.length) % extra.combos.length;
  const combo = extra.combos[idx];
  return `
    ${hasFacts ? '' : renderElementGuide(profile, 'h3')}
    <section class="p01-card p01-card--framed" aria-labelledby="p01-food-title">
      <div class="p01-section-head">
        <h3 class="p01-card-title" id="p01-food-title">오늘의 행운 음식</h3>
        <div class="p01-badges">${hasFacts ? badge('fact', `오늘의 기운 · ${el}(${info.hanja})`) : badge('example', '샘플 리포트')}${badge('example', '참고 정보')}</div>
      </div>
      ${hasFacts ? '' : '<p class="p01-sample-note">프로필을 연결하면 내 기운에 맞춘 음식이 표시돼요. 지금은 샘플이에요.</p>'}
      <div class="p01-feature-line">
        <span class="p01-tip-icon" aria-hidden="true">味</span>
        <p class="p01-feature-text">${esc(info.food)}</p>
      </div>
      <div class="p01-result" aria-live="polite">
        <p class="p01-result-meta">오늘의 추천 메뉴</p>
        <p class="p01-result-title" id="p01-food-combo">${esc(combo)}</p>
      </div>
      <button type="button" class="p01-btn p01-btn--outline" data-action="food-next">다른 추천 메뉴 보기</button>
      <dl class="p01-fact-grid">
        <div class="p01-fact"><dt>대표 재료</dt><dd>${esc(extra.main)}</dd></div>
        <div class="p01-fact"><dt>곁들임</dt><dd>${esc(extra.side)}</dd></div>
        <div class="p01-fact"><dt>음료·간식</dt><dd>${esc(extra.drink)}</dd></div>
        <div class="p01-fact p01-fact--wide"><dt>식탁 팁</dt><dd>${esc(extra.tip)}</dd></div>
      </dl>
      <p class="p01-fineprint">재미로 보는 참고 정보예요. 식이 제한이나 건강 상태가 있다면 전문가와 상의해 주세요.</p>
    </section>`;
}

function renderNumber(state) {
  const nums = state.numberNumbers && state.numberNumbers.length === 6 ? state.numberNumbers : drawLuckyNumbers();
  return `
    <section class="p01-card p01-card--framed" aria-labelledby="p01-ln-title">
      <h3 class="p01-card-title" id="p01-ln-title">오늘의 행운 번호 6개</h3>
      <p class="p01-card-desc">1부터 45까지의 숫자 중 6개를 무작위로 뽑았어요. 버튼을 누르면 새로 뽑혀요.</p>
      <div class="p01-balls" role="list" aria-label="뽑힌 번호 6개" aria-live="polite">
        ${nums.map((n, i) => `<span class="p01-ball" role="listitem" style="--d:${i * 60}ms">${n}</span>`).join('')}
      </div>
      <button type="button" class="p01-cta" data-action="number-redraw">번호 다시 뽑기</button>
      <p class="p01-fineprint">오락 정보 · 재미로 보는 참고예요. 실제 복권 당첨 번호나 당첨 가능성과는 무관합니다.</p>
    </section>`;
}

function renderSocial(state, profile, dayElement) {
  const hasFacts = !!dayElement;
  const el = hasFacts ? dayElement : '목';
  const info = ELEMENTS[el];
  const cat = SOCIAL_CATS.find((c) => c.id === state.socialCat) || SOCIAL_CATS[0];
  return `
    ${hasFacts ? '' : renderElementGuide(profile, 'h3')}
    <section class="p01-card" aria-labelledby="p01-social-title">
      <div class="p01-section-head">
        <h3 class="p01-card-title" id="p01-social-title">오늘의 인간관계 팁</h3>
        <div class="p01-badges">${hasFacts ? badge('fact', `오늘의 기운 · ${el}(${info.hanja})`) : badge('example', '샘플 리포트')}${badge('example', '참고 정보')}</div>
      </div>
      <div class="p01-tip-panel">
        <span class="p01-tip-icon" aria-hidden="true">緣</span>
        <div>
          <p class="p01-tip-title">오늘의 관계 팁</p>
          <p class="p01-tip-text">${esc(info.relation)}</p>
        </div>
      </div>
      <h4 class="p01-subtitle">누구에게 마음을 전해 볼까요?</h4>
      <div class="p01-chiprow" role="group" aria-label="관계 대상 선택">
        ${SOCIAL_CATS.map((c) => {
          const active = cat.id === c.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="social-cat" data-cat="${c.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span aria-hidden="true">${c.icon}</span> ${esc(c.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        <div class="p01-result-head">
          <span class="p01-result-seal" aria-hidden="true">${cat.icon}</span>
          <div class="p01-result-headtext">
            <h4 class="p01-result-title" id="p01-social-result">${esc(cat.label)}에게 건네는 한마디</h4>
            <div class="p01-badges">${badge('example', '참고 정보')}</div>
          </div>
        </div>
        <p class="p01-result-tip"><strong>오늘의 팁</strong> ${esc(cat.tip)}</p>
        <p class="p01-quote-line">“${esc(cat.say)}”</p>
      </div>
      <p class="p01-fineprint">재미로 보는 참고 정보예요.</p>
    </section>`;
}

function renderSports(state) {
  const tab = SPORTS_TABS.find((t) => t.id === state.sportsTab) || SPORTS_TABS[0];
  return `
    <section class="p01-card" aria-labelledby="p01-sports-title">
      <div class="p01-section-head">
        <h3 class="p01-card-title" id="p01-sports-title">야구·골프 운세</h3>
        ${badge('fun', '오락 정보')}
      </div>
      <p class="p01-card-desc">좋아하는 취미를 골라 오늘의 재미있는 팁을 확인해 보세요.</p>
      <div class="p01-chiprow" role="group" aria-label="취미 선택">
        ${SPORTS_TABS.map((t) => {
          const active = tab.id === t.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="sports-tab" data-tab="${t.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span aria-hidden="true">${t.icon}</span> ${esc(t.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-tip-panel" aria-live="polite">
        <span class="p01-tip-icon" aria-hidden="true">${tab.icon}</span>
        <div>
          <p class="p01-tip-title">${esc(tab.label)} 오늘의 팁 <span class="p01-tip-tag">오락 정보</span></p>
          <p class="p01-tip-text">${esc(tab.tip)}</p>
          <p class="p01-quote-line">“${esc(tab.cheer)}”</p>
        </div>
      </div>
      <p class="p01-fineprint">재미로 보는 오락 정보이며 실제 경기 결과·경기력·수확과는 무관합니다.</p>
    </section>`;
}

function renderFortune(state) {
  const selected = CHEONSAENG_TYPES.find((t) => t.id === state.fortuneType) || null;
  return `
    <section class="p01-card" aria-labelledby="p01-csb-title">
      <h3 class="p01-card-title" id="p01-csb-title">천생복덕운</h3>
      <p class="p01-card-desc">네 가지 복 유형 중 궁금한 유형을 골라 이야기를 확인해 보세요.</p>
      <div class="p01-option-grid p01-option-grid--2" role="group" aria-label="복 유형 선택">
        ${CHEONSAENG_TYPES.map((t) => {
          const active = !!selected && selected.id === t.id;
          return `
            <button type="button" class="p01-opt p01-opt--tile ${active ? 'is-active' : ''}" data-action="fortune-select" data-type="${t.id}" aria-pressed="${active ? 'true' : 'false'}">
              ${checkMark(active)}
              <span class="p01-opt-hanja" aria-hidden="true">${t.hanja}</span>
              <span class="p01-opt-label">${esc(t.name)}</span>
              <span class="p01-opt-sub">${esc(t.sub)}</span>
            </button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        ${selected ? `
          <div class="p01-result-head">
            <span class="p01-result-seal" aria-hidden="true">${selected.hanja}</span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-fortune-result">${esc(selected.name)} · ${esc(selected.sub)}</h4>
              <div class="p01-badges">${badge('example', '문화 콘텐츠')}${badge('neutral', `키워드 ${selected.keyword}`)}</div>
            </div>
          </div>
          <p class="p01-result-text">${esc(selected.desc)}</p>
          <p class="p01-result-tip"><strong>복을 키우는 작은 습관</strong> ${esc(selected.habit)}</p>
        ` : '<p class="p01-placeholder">위에서 복 유형을 하나 골라 보세요.</p>'}
      </div>
      <p class="p01-fineprint">전해 내려오는 복 이야기를 재미로 풀어낸 문화 콘텐츠예요.</p>
    </section>`;
}

function renderClearing(state) {
  const chip = SALPURI_CHIPS.find((c) => c.id === state.clearingChip) || null;
  const done = state.clearingChecks.filter(Boolean).length;
  const total = SALPURI_STEPS.length;
  return `
    <section class="p01-card" aria-labelledby="p01-salpuri-title">
      <h3 class="p01-card-title" id="p01-salpuri-title">부담 없는 마음 정리</h3>
      <div class="p01-caution p01-caution--soft" role="note">
        <p class="p01-caution-title">전통 살풀이 문화를 현대적으로 풀어낸 마음 정리 안내</p>
        <p>편안한 마음으로 읽어 보세요. 전문 상담이나 치료를 대신하지는 않아요.</p>
      </div>
      <h4 class="p01-subtitle">1. 오늘 내려놓을 마음 하나</h4>
      <div class="p01-chiprow" role="group" aria-label="내려놓을 마음 선택">
        ${SALPURI_CHIPS.map((c) => {
          const active = !!chip && chip.id === c.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="clearing-chip" data-chip="${c.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}${esc(c.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-tip-panel" aria-live="polite">
        <div>
          <p class="p01-tip-title">${chip ? `${esc(chip.label)} — 이렇게 해 보세요` : '마음 하나를 골라 보세요'}</p>
          <p class="p01-tip-text">${chip ? esc(chip.msg) : '걱정·서운함·미련·조급함·피로감 중 지금 마음에 가장 가까운 것을 골라 보세요.'}</p>
        </div>
      </div>
      <h4 class="p01-subtitle">2. 오늘의 마음 정리 3단계</h4>
      <ul class="p01-check-list">
        ${SALPURI_STEPS.map((s, i) => `
          <li><label class="p01-check ${state.clearingChecks[i] ? 'is-done' : ''}">
            <input type="checkbox" data-action="clearing-check" data-index="${i}" ${state.clearingChecks[i] ? 'checked' : ''}>
            <span>${esc(s)}</span>
          </label></li>`).join('')}
      </ul>
      <div class="p01-progress-wrap">
        <p class="p01-progress-label" data-clearing-progress aria-live="polite">${done} / ${total} 완료</p>
        <div class="p01-progress"><div class="p01-progress-bar" data-clearing-bar style="width:${(done / total) * 100}%"></div></div>
      </div>
      <p class="p01-complete-msg" data-clearing-complete ${done === total ? '' : 'hidden'}>오늘의 마음 정리를 마쳤어요. 수고하셨어요.</p>
      <p class="p01-fineprint">문화 콘텐츠 · 참고 정보예요.</p>
    </section>`;
}

function renderMove(state) {
  const today = getSeoulToday();
  const hasResult = state.moveSubmitted && !state.moveError && !!state.moveDate;
  const total = MOVING_CHECKLIST.length;
  const done = state.moveChecks.filter(Boolean).length;
  let resultHtml = '';
  if (hasResult) {
    const diff = diffDays(today.iso, state.moveDate);
    const dday = diff === 0 ? 'D-DAY · 오늘' : diff > 0 ? `D-${diff}` : '지난 날짜';
    resultHtml = `
      <div class="p01-result" id="p01-move-result" tabindex="-1" aria-live="polite">
        <div class="p01-result-head">
          <span class="p01-result-seal" aria-hidden="true">移</span>
          <div class="p01-result-headtext">
            <h4 class="p01-result-title">${esc(formatKoreanDateFromIso(state.moveDate))}</h4>
            <div class="p01-badges">${badge('fact', dday)}${badge('example', '참고 정보')}</div>
          </div>
        </div>
        <p class="p01-result-text">선택한 날짜는 준비용 기준일이에요. 아래는 이사 준비를 돕는 참고 체크리스트예요.</p>
        <ul class="p01-check-list">
          ${MOVING_CHECKLIST.map((s, i) => `
            <li><label class="p01-check ${state.moveChecks[i] ? 'is-done' : ''}">
              <input type="checkbox" data-action="move-check" data-index="${i}" ${state.moveChecks[i] ? 'checked' : ''}>
              <span>${esc(s)}</span>
            </label></li>`).join('')}
        </ul>
        <div class="p01-progress-wrap">
          <p class="p01-progress-label" data-move-progress aria-live="polite">${done} / ${total} 완료</p>
          <div class="p01-progress"><div class="p01-progress-bar" data-move-bar style="width:${(done / total) * 100}%"></div></div>
        </div>
        <p class="p01-complete-msg" data-move-complete ${done === total ? '' : 'hidden'}>체크리스트를 모두 확인했어요. 이사 준비가 차분히 잘 되길 바랄게요.</p>
      </div>`;
  } else {
    resultHtml = `
      <div class="p01-result p01-result--empty" id="p01-move-result" tabindex="-1" aria-live="polite">
        <p class="p01-placeholder">이사 예정일을 선택한 뒤 ‘준비 체크리스트 보기’를 눌러 주세요.</p>
      </div>`;
  }

  return `
    <section class="p01-card" aria-labelledby="p01-move-title">
      <h3 class="p01-card-title" id="p01-move-title">이사 날짜와 준비 체크리스트</h3>
      <p class="p01-card-desc">이사 예정일을 고르면 D-day와 준비 체크리스트를 보여 드려요.</p>
      <div class="p01-caution p01-caution--soft" role="note">
        <p class="p01-caution-title">이사 준비 참고 체크리스트</p>
        <p>날짜별 길흉(택일) 풀이는 아직 제공되지 않아요. 아래 체크리스트를 이사 준비에 활용해 보세요.</p>
      </div>
      <form class="p01-form" data-form="move" novalidate>
        <label class="p01-label" for="p01-move-date-input">이사 예정일</label>
        <input class="p01-input" id="p01-move-date-input" type="date" data-input="move-date" value="${esc(state.moveDate)}" min="${today.iso}">
        <div class="p01-chiprow" role="group" aria-label="날짜 빠른 선택">
          <button type="button" class="p01-tab" data-action="move-preset" data-preset="this-sat">이번 주 토요일</button>
          <button type="button" class="p01-tab" data-action="move-preset" data-preset="next-sat">다음 주 토요일</button>
          <button type="button" class="p01-tab" data-action="move-preset" data-preset="month">한 달 뒤</button>
        </div>
        ${state.moveError ? `<p class="p01-error" role="alert">${esc(state.moveError)}</p>` : ''}
        <button type="submit" class="p01-cta">준비 체크리스트 보기</button>
      </form>
      ${resultHtml}
    </section>`;
}

function renderCharm(state) {
  const card = state.charmIndex >= 0 ? CHARM_CARDS[state.charmIndex] : null;
  return `
    <section class="p01-card p01-card--framed" aria-labelledby="p01-charm-title">
      <h3 class="p01-card-title" id="p01-charm-title">오늘의 행운 부적</h3>
      <p class="p01-card-desc">버튼을 누르면 오늘 마음에 담아 둘 다짐 부적 한 장을 뽑아 드려요.</p>
      <div class="p01-charm-wrap">
        ${card ? `
          <div class="p01-charm-card" aria-hidden="true">
            <span class="p01-charm-hanja">${card.hanja}</span>
            <span class="p01-charm-name">${esc(card.name)}</span>
          </div>
          <div class="p01-result" aria-live="polite">
            <div class="p01-badges p01-cookie-badges">${badge('fun', '오락 정보')}<span class="p01-chip p01-chip--light">${esc(card.name)}</span></div>
            <p class="p01-cookie-msg" id="p01-charm-msg" tabindex="-1">“${esc(card.message)}”</p>
            <p class="p01-result-tip"><strong>작은 실천</strong> ${esc(card.tip)}</p>
          </div>
        ` : `
          <div class="p01-charm-card p01-charm-card--empty" aria-hidden="true">
            <span class="p01-charm-hanja">符</span>
            <span class="p01-charm-name">행운 부적</span>
          </div>
          <div class="p01-result p01-result--empty" aria-live="polite">
            <p class="p01-placeholder" id="p01-charm-msg" tabindex="-1">아래 버튼을 눌러 오늘의 부적을 뽑아 보세요.</p>
          </div>
        `}
        <button type="button" class="p01-cta" data-action="charm-draw">${card ? '부적 다시 뽑기' : '오늘의 부적 뽑기'}</button>
      </div>
      <p class="p01-fineprint">오락 정보 · 재미로 보는 문화 콘텐츠예요.</p>
    </section>`;
}

function dreamKindType(kind) {
  if (kind === '길몽') return 'fact';
  if (kind === '주의') return 'warn';
  return 'fun';
}

function renderDream(state) {
  const query = state.dreamQuery || '';
  const entry = state.dreamResultKey ? DREAM_ENTRIES.find((e) => e.key === state.dreamResultKey) : null;
  let resultHtml;
  if (!state.dreamSearched) {
    resultHtml = `
      <div class="p01-result p01-result--empty" aria-live="polite">
        <p class="p01-placeholder" id="p01-dream-result-title" tabindex="-1">꿈에서 가장 기억에 남는 단어를 입력하거나 인기 키워드를 눌러 보세요.</p>
      </div>`;
  } else if (entry) {
    resultHtml = `
      <div class="p01-result" aria-live="polite">
        <div class="p01-result-head">
          <span class="p01-result-seal" aria-hidden="true">夢</span>
          <div class="p01-result-headtext">
            <h4 class="p01-result-title" id="p01-dream-result-title" tabindex="-1">${esc(entry.title)}</h4>
            <div class="p01-badges">${badge(dreamKindType(entry.kind), entry.kind)}${badge('example', '재미로 보는 참고')}</div>
          </div>
        </div>
        <p class="p01-result-text">${esc(entry.meaning)}</p>
        <p class="p01-result-tip"><strong>오늘의 조언</strong> ${esc(entry.advice)}</p>
      </div>`;
  } else {
    resultHtml = `
      <div class="p01-result" aria-live="polite">
        <h4 class="p01-result-title" id="p01-dream-result-title" tabindex="-1">‘${esc(state.dreamSearchedQuery || query)}’에 맞는 풀이를 찾지 못했어요</h4>
        <p class="p01-result-text">꿈에서 본 사물이나 상황을 한 단어로 다시 입력하거나, 위의 인기 키워드를 눌러 보세요.</p>
      </div>`;
  }
  return `
    <section class="p01-card" aria-labelledby="p01-dream-title">
      <h3 class="p01-card-title" id="p01-dream-title">꿈해몽·태몽</h3>
      <p class="p01-card-desc">꿈에서 본 것을 한 단어로 검색하거나 인기 키워드를 눌러 보세요.</p>
      <form class="p01-form" data-form="dream" novalidate>
        <label class="p01-label" for="p01-dream-input">꿈에서 본 것 검색</label>
        <div class="p01-search-row">
          <input class="p01-input" id="p01-dream-input" type="search" data-input="dream-query" placeholder="예: 강아지, 바다, 태몽" value="${esc(query)}" autocomplete="off" enterkeyhint="search">
          <button type="submit" class="p01-cta p01-cta--inline">꿈 풀이 보기</button>
        </div>
      </form>
      ${state.dreamError ? `<p class="p01-error" role="alert">${esc(state.dreamError)}</p>` : ''}
      <p class="p01-chips-label">인기 키워드</p>
      <div class="p01-chiprow" role="group" aria-label="인기 꿈 키워드">
        ${DREAM_POPULAR.map((k) => {
          const active = query === k;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="dream-chip" data-keyword="${esc(k)}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}${esc(k)}</button>`;
        }).join('')}
      </div>
      ${resultHtml}
      <p class="p01-fineprint">전통 상징을 바탕으로 한 재미로 보는 참고 풀이예요. 사람마다 해석이 다를 수 있어요.</p>
    </section>`;
}

function renderPsychology(state) {
  const quiz = psychQuiz(state), total = quiz.questions.length;
  const menu = psychTopicMenu(state);
  if (state.psychResult) {
    const r = quiz.results[state.psychResult] || quiz.results.sun;
    return menu + `
      <section class="p01-card p01-card--framed" aria-labelledby="p01-psych-result-title"><p class="p01-card-desc">${esc(quiz.title)} · 선택형 참고 결과</p>
        <div class="p01-result-head">
          <span class="p01-result-seal p01-result-seal--lg" aria-hidden="true">${r.hanja}</span>
          <div class="p01-result-headtext">
            <h3 class="p01-result-title p01-result-title--lg" id="p01-psych-result-title" tabindex="-1">${esc(r.name)}</h3>
            <p class="p01-result-lead">${esc(r.tagline)}</p>
            <div class="p01-badges">${badge('fun', '오락 정보')}</div>
          </div>
        </div>
        <p class="p01-result-text">${esc(r.desc)}</p>
        <p class="p01-result-tip"><strong>선택 키워드</strong> ${r.strengths.map((s) => `<span class="p01-chip p01-chip--light">${esc(s)}</span>`).join(' ')}</p>
        <p class="p01-result-tip"><strong>오늘의 한마디</strong> ${esc(r.tip)}</p>
        <button type="button" class="p01-cta" data-action="psych-restart">다시 해 보기</button>
        <p class="p01-fineprint">재미로 보는 참고 콘텐츠이며 심리 검사나 진단이 아니에요.</p>
      </section>`;
  }
  const step = Math.max(0, Math.min(state.psychStep || 0, total - 1));
  const q = quiz.questions[step];
  const letters = ['1', '2', '3', '4'];
  const pct = Math.round((step / total) * 100);
  return menu + `
    <section class="p01-card" aria-labelledby="p01-psych-q-title">
      <h3 class="p01-card-title">${esc(quiz.title)}</h3>
      <div class="p01-quiz-meta">
        <span>질문 ${step + 1} / ${total}</span>
        ${badge('fun', '오락 정보')}
      </div>
      <div class="p01-progress"><div class="p01-progress-bar" style="width:${pct}%"></div></div>
      <h3 class="p01-quiz-q" id="p01-psych-q-title" tabindex="-1">${esc(q.q)}</h3>
      <div class="p01-quiz-opts" role="group" aria-label="답변 선택">
        ${q.options.map((o, i) => `<button type="button" class="p01-quiz-opt" data-action="psych-answer" data-opt="${o.type}"><span class="p01-opt-letter" aria-hidden="true">${letters[i]}</span><span>${esc(o.label)}</span></button>`).join('')}
      </div>
      ${step > 0 ? '<button type="button" class="p01-textbtn" data-action="psych-restart">처음부터 다시 하기</button>' : ''}
      <p class="p01-fineprint">간단한 선택형 질문이에요. 3문항을 고르면 답변 경향을 돌아보는 결과가 나타나요.</p>
    </section>`;
}

function renderFace(state) {
  const selected = MUK_DATA.find((m) => m.id === state.facePart) || MUK_DATA[0];
  return `
    <section class="p01-card" aria-labelledby="p01-muk-title">
      <div class="p01-caution p01-caution--strong" role="note">
        <p class="p01-caution-title">전통 관상 용어를 소개하는 문화 콘텐츠예요</p>
        <p>사진을 올려 얼굴을 분석하거나 성격·운명을 진단하는 기능은 없어요. 전해 내려오는 관상 용어를 재미로 읽어 보세요.</p>
      </div>
      <h3 class="p01-card-title" id="p01-muk-title">전통 관상 용어 안내</h3>
      <p class="p01-card-desc">부위 이름을 눌러 전해 내려오는 상징을 읽어 보세요.</p>
      <div class="p01-option-grid p01-option-grid--3" role="group" aria-label="관상 부위 선택">
        ${MUK_DATA.map((m) => {
          const active = selected.id === m.id;
          return `<button type="button" class="p01-opt ${active ? 'is-active' : ''}" data-action="face-part" data-part="${m.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span>${esc(m.label)}</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        <div class="p01-result-head">
          <span class="p01-result-seal" aria-hidden="true">相</span>
          <div class="p01-result-headtext">
            <h4 class="p01-result-title" id="p01-muk-result">${esc(selected.term)}</h4>
            <div class="p01-badges">${badge('example', '문화 콘텐츠')}</div>
          </div>
        </div>
        <p class="p01-result-text">${esc(selected.meaning)}</p>
        <p class="p01-result-tip"><strong>현대적 관점</strong> ${esc(selected.modern)}</p>
      </div>
      <p class="p01-fineprint">사람의 인상은 표정과 마음가짐에 따라 언제든 달라져요.</p>
    </section>`;
}

function renderZodiac(state, profile, dayElement, context) {
  const auto = getAutoPickInfo(context);
  const selectedIdx = state.zodiac != null && ZODIAC_DATA[state.zodiac] ? state.zodiac : null;
  const selected = selectedIdx != null ? ZODIAC_DATA[selectedIdx] : null;
  const showLunarNote = auto.zodiacNeedsManual && selectedIdx == null;
  return `
    <section class="p01-card" aria-labelledby="p01-zodiac-title">
      <h3 class="p01-card-title" id="p01-zodiac-title">12띠 운세</h3>
      <p class="p01-card-desc">띠를 하나 골라 한 줄 성향과 오늘의 팁을 확인해 보세요.</p>
      ${showLunarNote ? '<p class="p01-auto-note" id="p01-zodiac-manual-note" role="status">음력 생일이에요. 아래에서 내 띠를 직접 골라 주세요.</p>' : ''}
      <div class="p01-option-grid p01-option-grid--3" role="group" aria-label="띠 선택">
        ${ZODIAC_DATA.map((z, i) => {
          const active = selectedIdx === i;
          return `<button type="button" class="p01-opt ${active ? 'is-active' : ''}" data-action="zodiac" data-index="${i}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span>${esc(z.name)}띠</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        ${selected ? `
          <div class="p01-result-head">
            <span class="p01-result-seal" aria-hidden="true">${selected.hanja}</span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-zodiac-result">${esc(selected.name)}띠</h4>
              <div class="p01-badges">${badge('example', '재미로 보는 참고')}${badge('neutral', `키워드 ${selected.keyword}`)}</div>
            </div>
          </div>
          <p class="p01-result-text"><strong>한 줄 성향</strong> ${esc(selected.trait)}</p>
          <p class="p01-result-tip"><strong>오늘의 팁</strong> ${esc(selected.tip)}</p>
          <p class="p01-result-meta">출생연도 예시: ${esc(selected.years)}</p>
        ` : '<p class="p01-placeholder">위에서 띠를 하나 골라 보세요.</p>'}
      </div>
      <p class="p01-fineprint">재미로 보는 참고 정보예요. 띠는 음력 설을 기준으로 해가 바뀌는 시기에 따라 달라질 수 있어요.${auto.zodiac != null ? ' 프로필 출생 정보를 참고해 초기 선택을 맞췄어요.' : ''}</p>
    </section>`;
}

function renderStars(state, profile, dayElement, context) {
  const auto = getAutoPickInfo(context);
  const selectedIdx = state.stars != null && CONSTELLATION_DATA[state.stars] ? state.stars : null;
  const selected = selectedIdx != null ? CONSTELLATION_DATA[selectedIdx] : null;
  const showLunarNote = auto.starsNeedsManual && selectedIdx == null;
  return `
    <section class="p01-card" aria-labelledby="p01-cons-title">
      <h3 class="p01-card-title" id="p01-cons-title">별자리 운세</h3>
      <p class="p01-card-desc">별자리를 하나 골라 오늘의 포인트를 확인해 보세요.</p>
      ${showLunarNote ? '<p class="p01-auto-note" id="p01-stars-manual-note" role="status">음력 생일이에요. 아래에서 내 별자리를 직접 골라 주세요.</p>' : ''}
      <div class="p01-option-grid p01-option-grid--2" role="group" aria-label="별자리 선택">
        ${CONSTELLATION_DATA.map((c, i) => {
          const active = selectedIdx === i;
          return `<button type="button" class="p01-opt ${active ? 'is-active' : ''}" data-action="stars" data-index="${i}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span>${esc(c.name)}</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        ${selected ? `
          <div class="p01-result-head">
            <span class="p01-result-seal" aria-hidden="true">星</span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-cons-result">${esc(selected.name)}</h4>
              <div class="p01-badges">${badge('example', '재미로 보는 참고')}${badge('neutral', `키워드 ${selected.keyword}`)}</div>
            </div>
          </div>
          <p class="p01-result-meta">${esc(selected.period)} (양력 생일 기준)</p>
          <p class="p01-result-text"><strong>오늘의 포인트</strong> ${esc(selected.point)}</p>
          <p class="p01-result-tip"><strong>한마디</strong> ${esc(selected.tip)}</p>
        ` : '<p class="p01-placeholder">위에서 별자리를 하나 골라 보세요.</p>'}
      </div>
      <p class="p01-fineprint">재미로 보는 참고 정보예요. 별자리는 양력 생일을 기준으로 한 안내예요.${auto.stars != null ? ' 프로필 생일을 참고해 초기 선택을 맞췄어요.' : ''}</p>
    </section>`;
}

function renderSeason(state) {
  const idx = state.season != null && SEASON_DATA[state.season] ? state.season : seasonIndexFromMonth(getSeoulToday().m);
  const s = SEASON_DATA[idx];
  return `
    <section class="p01-card" aria-labelledby="p01-season-title">
      <h3 class="p01-card-title" id="p01-season-title">계절운</h3>
      <p class="p01-card-desc">계절을 골라 지금 계절의 기운과 잘 맞는 활동을 확인해 보세요.</p>
      <div class="p01-option-grid p01-option-grid--4" role="group" aria-label="계절 선택">
        ${SEASON_DATA.map((item, i) => {
          const active = idx === i;
          return `<button type="button" class="p01-opt ${active ? 'is-active' : ''}" data-action="season-select" data-index="${i}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span>${esc(item.name)}</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        <div class="p01-result-head">
          <span class="p01-result-seal" aria-hidden="true">${s.hanja}</span>
          <div class="p01-result-headtext">
            <h4 class="p01-result-title" id="p01-season-result">${esc(s.name)} · ${esc(s.keyword)}의 기운</h4>
            <div class="p01-badges">${badge('example', '문화 콘텐츠')}</div>
          </div>
        </div>
        <p class="p01-result-text">${esc(s.message)}</p>
        <p class="p01-result-tip"><strong>잘 맞는 활동</strong> ${esc(s.activity)}</p>
        <p class="p01-result-tip"><strong>건강 돌봄</strong> ${esc(s.care)}</p>
        <p class="p01-quote-line">“${esc(s.tip)}”</p>
      </div>
      <p class="p01-fineprint">문화 콘텐츠 · 재미로 보는 참고 정보예요.</p>
    </section>`;
}

function renderPastLife(state, profile, dayElement, context) {
  const auto = getAutoPickInfo(context);
  const selectedIdx = state.pastLife != null && PAST_LIFE_DATA[state.pastLife] ? state.pastLife : null;
  const selected = selectedIdx != null ? PAST_LIFE_DATA[selectedIdx] : null;
  const showLunarNote = auto.pastLifeNeedsManual && selectedIdx == null;
  return `
    <section class="p01-card" aria-labelledby="p01-past-title">
      <h3 class="p01-card-title" id="p01-past-title">전생운</h3>
      <p class="p01-card-desc">네 가지 전생 이야기 중 궁금한 유형을 골라 확인해 보세요.</p>
      ${showLunarNote ? '<p class="p01-auto-note" id="p01-pastlife-manual-note" role="status">음력 생일이에요. 아래에서 궁금한 유형을 직접 골라 주세요.</p>' : ''}
      <div class="p01-option-grid p01-option-grid--2" role="group" aria-label="전생 유형 선택">
        ${PAST_LIFE_DATA.map((p, i) => {
          const active = selectedIdx === i;
          return `<button type="button" class="p01-opt p01-opt--tile ${active ? 'is-active' : ''}" data-action="past-life" data-index="${i}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span class="p01-opt-hanja" aria-hidden="true">${p.hanja}</span><span class="p01-opt-label">${esc(p.name)}</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        ${selected ? `
          <div class="p01-result-head">
            <span class="p01-result-seal" aria-hidden="true">${selected.hanja}</span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-past-result">${esc(selected.name)}</h4>
              <div class="p01-badges">${badge('example', '재미로 보는 참고')}</div>
            </div>
          </div>
          <p class="p01-result-meta">${esc(selected.style)}</p>
          <p class="p01-result-text">${esc(selected.story)}</p>
          <p class="p01-quote-line">“${esc(selected.message)}”</p>
        ` : '<p class="p01-placeholder">위에서 전생 유형을 하나 골라 보세요.</p>'}
      </div>
      <p class="p01-fineprint">전생 이야기는 옛이야기와 상상력을 바탕으로 한 재미로 보는 문화 콘텐츠예요.${auto.pastLife != null ? ' 프로필 생일을 참고해 초기 선택을 맞췄어요.' : ''}</p>
    </section>`;
}

function renderBirthstone(state, profile, dayElement, context) {
  const auto = getAutoPickInfo(context);
  const selectedIdx = state.birthstone != null && BIRTHSTONE_DATA[state.birthstone] ? state.birthstone : null;
  const selected = selectedIdx != null ? BIRTHSTONE_DATA[selectedIdx] : null;
  const showLunarNote = auto.birthstoneNeedsManual && selectedIdx == null;
  return `
    <section class="p01-card" aria-labelledby="p01-bs-title">
      <h3 class="p01-card-title" id="p01-bs-title">탄생석 안내</h3>
      <p class="p01-card-desc">태어난 달을 골라 탄생석과 의미, 활용 팁을 확인해 보세요.</p>
      ${showLunarNote ? '<p class="p01-auto-note" id="p01-birthstone-manual-note" role="status">음력 생일이에요. 태어난 양력 달을 아래에서 직접 골라 주세요.</p>' : ''}
      <div class="p01-option-grid p01-option-grid--4" role="group" aria-label="출생월 선택">
        ${BIRTHSTONE_DATA.map((b, i) => {
          const active = selectedIdx === i;
          return `<button type="button" class="p01-opt ${active ? 'is-active' : ''}" data-action="birthstone" data-index="${i}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span>${b.month}월</span></button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        ${selected ? `
          <div class="p01-result-head">
            <span class="p01-gem" style="--gem:${selected.colorHex}" role="img" aria-label="${esc(selected.name)} 색상"></span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-bs-result">${selected.month}월 · ${esc(selected.name)}</h4>
              <div class="p01-badges">${badge('example', '문화 콘텐츠')}${badge('neutral', `의미 ${selected.meaning}`)}</div>
            </div>
          </div>
          <p class="p01-result-text"><strong>상징</strong> ${esc(selected.meaning)}</p>
          <p class="p01-result-tip"><strong>활용 팁</strong> ${esc(selected.tip)}</p>
        ` : '<p class="p01-placeholder">위에서 태어난 달을 골라 보세요.</p>'}
      </div>
      <p class="p01-fineprint">서양 전통의 달별 상징을 소개하는 문화 콘텐츠예요.${auto.birthstone != null ? ' 프로필 생일을 참고해 초기 선택을 맞췄어요.' : ''}</p>
    </section>`;
}

function renderWish(state) {
  const cat = WISH_CATS.indexOf(state.wishCategory) >= 0 ? state.wishCategory : WISH_CATS[0];
  return `
    <section class="p01-card" aria-labelledby="p01-wish-title">
      <h3 class="p01-card-title" id="p01-wish-title">소원 기록</h3>
      <p class="p01-card-desc">오늘 마음에 담고 싶은 소원을 한 줄로 적어 보세요.</p>
      <form class="p01-form" data-form="wish" novalidate>
        <label class="p01-label" for="p01-wish-input">나의 소원</label>
        <input class="p01-input" id="p01-wish-input" type="text" data-input="wish-text" maxlength="80" placeholder="예: 올 한 해 가족 모두 건강했으면 좋겠어요" value="${esc(state.wishText)}" autocomplete="off">
        <p class="p01-chips-label">소원 갈래</p>
        <div class="p01-chiprow" role="group" aria-label="소원 갈래 선택">
          ${WISH_CATS.map((c) => {
            const active = cat === c;
            return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="wish-cat" data-cat="${esc(c)}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}${esc(c)}</button>`;
          }).join('')}
        </div>
        ${state.wishError ? `<p class="p01-error" role="alert">${esc(state.wishError)}</p>` : ''}
        <button type="submit" class="p01-cta">소원 담기</button>
      </form>
      ${state.wishReply ? `<div class="p01-tip-panel" aria-live="polite"><div><p class="p01-tip-title">마음에 담았어요</p><p class="p01-tip-text" id="p01-wish-reply" tabindex="-1">${esc(state.wishReply)}</p></div></div>` : ''}
      <h4 class="p01-subtitle">오늘 적어 둔 소원 <span class="p01-count">${state.wishes.length}개</span></h4>
      ${state.wishes.length ? `
        <ul class="p01-wish-list">
          ${state.wishes.map((w, i) => `
            <li class="p01-wish-item">
              <div class="p01-wish-copy">
                <span class="p01-badge p01-badge--neutral">${esc(w.cat)}</span>
                <p class="p01-wish-text">${esc(w.text)}</p>
                <span class="p01-wish-time">${esc(w.time)}</span>
              </div>
              <button type="button" class="p01-icon-btn" data-action="wish-remove" data-index="${i}" aria-label="${esc(w.text)} 소원 지우기">지우기</button>
            </li>`).join('')}
        </ul>
      ` : '<div class="p01-result p01-result--empty"><p class="p01-placeholder">아직 적어 둔 소원이 없어요. 오늘 마음에 담고 싶은 소원을 한 줄로 적어 보세요.</p></div>'}
      <p class="p01-fineprint">소원은 지금 이 화면에서만 간직돼요. 화면을 새로 열면 처음 상태로 돌아가요.</p>
    </section>`;
}

function renderDecision(state) {
  const cat = DECISION_CATS.find((c) => c.id === state.decisionCategory) || DECISION_CATS[0];
  const showResult = state.decisionShown && !!state.decisionQuery;
  const advice = cat.advices[((state.decisionAdviceIdx % cat.advices.length) + cat.advices.length) % cat.advices.length];
  return `
    <section class="p01-card" aria-labelledby="p01-decision-title">
      <h3 class="p01-card-title" id="p01-decision-title">고민 조언</h3>
      <p class="p01-card-desc">지금 고민을 한 줄로 적으면, 스스로 정리해 볼 수 있는 참고 조언을 드려요.</p>
      <form class="p01-form" data-form="decision" novalidate>
        <label class="p01-label" for="p01-decision-input">지금 고민</label>
        <input class="p01-input" id="p01-decision-input" type="text" data-input="decision-text" maxlength="120" placeholder="예: 이 일을 계속해야 할지 고민이에요" value="${esc(state.decisionText)}" autocomplete="off">
        <p class="p01-chips-label">고민 갈래</p>
        <div class="p01-chiprow" role="group" aria-label="고민 갈래 선택">
          ${DECISION_CATS.map((c) => {
            const active = cat.id === c.id;
            return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="decision-cat" data-cat="${c.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}${esc(c.label)}</button>`;
          }).join('')}
        </div>
        ${state.decisionError ? `<p class="p01-error" role="alert">${esc(state.decisionError)}</p>` : ''}
        <button type="submit" class="p01-cta">조언 카드 받기</button>
      </form>
      ${showResult ? `
        <div class="p01-result" aria-live="polite">
          <div class="p01-result-head">
            <span class="p01-result-seal" aria-hidden="true">問</span>
            <div class="p01-result-headtext">
              <h4 class="p01-result-title" id="p01-decision-result-title" tabindex="-1">‘${esc(state.decisionQuery)}’에 대한 참고 조언</h4>
              <div class="p01-badges">${badge('example', '참고 정보')}<span class="p01-chip p01-chip--light">${esc(cat.label)}</span></div>
            </div>
          </div>
          <p class="p01-result-tip"><strong>오늘의 조언</strong> ${esc(advice)}</p>
          <p class="p01-result-meta">스스로 정리해 보는 세 가지 질문</p>
          <ol class="p01-question-list">
            ${DECISION_QUESTIONS.map((q) => `<li>${esc(q)}</li>`).join('')}
          </ol>
          <button type="button" class="p01-btn p01-btn--outline" data-action="decision-next">다른 조언 보기</button>
        </div>
      ` : ''}
      <p class="p01-fineprint">재미로 보는 참고 정보예요. 큰 결정은 충분히 생각하고 필요하면 전문가와 상담해 주세요.</p>
    </section>`;
}

function renderCookie(state) {
  const open = state.cookieState === 'open' && state.cookieIndex >= 0 && !!COOKIE_FORTUNES[state.cookieIndex];
  const f = open ? COOKIE_FORTUNES[state.cookieIndex] : null;
  return `
    <section class="p01-card p01-card--framed p01-cookie-card" aria-labelledby="p01-cookie-title">
      <h3 class="p01-card-title" id="p01-cookie-title">오늘의 포춘쿠키</h3>
      <p class="p01-card-desc">쿠키를 누르면 오늘의 한 마디가 나와요.</p>
      <div class="p01-cookie-wrap">
        ${open
          ? '<div class="p01-cookie-visual is-open" aria-hidden="true"><span class="p01-cookie-char">福</span></div>'
          : '<button type="button" class="p01-cookie-btn" data-action="cookie-crack" aria-label="포춘쿠키를 깨고 오늘의 한 마디 보기"><span class="p01-cookie-char" aria-hidden="true">福</span></button>'}
        <div class="p01-result p01-cookie-result ${open ? '' : 'p01-result--empty'}" aria-live="polite">
          ${open ? `
            <div class="p01-badges p01-cookie-badges">${badge('fun', '오락 정보')}<span class="p01-chip p01-chip--light">키워드 ${esc(f.keyword)}</span></div>
            <p class="p01-cookie-msg" id="p01-cookie-msg" tabindex="-1">“${esc(f.message)}”</p>
          ` : '<p class="p01-placeholder" id="p01-cookie-msg" tabindex="-1">쿠키를 눌러 오늘의 한 마디를 확인해 보세요.</p>'}
        </div>
        ${open
          ? '<button type="button" class="p01-cta" data-action="cookie-new">다른 쿠키 열기</button>'
          : '<button type="button" class="p01-cta" data-action="cookie-crack">쿠키 깨고 오늘의 한 마디 보기</button>'}
      </div>
      <p class="p01-fineprint">오락 정보 · 재미로 보는 오늘의 한마디예요.</p>
    </section>`;
}

function renderMoney(state) {
  const topic = MONEY_TOPICS.find((t) => t.id === state.moneyTopic) || MONEY_TOPICS[0];
  const checks = state.moneyChecks[topic.id] || new Array(topic.items.length).fill(false);
  const done = checks.filter(Boolean).length;
  const total = topic.items.length;
  return `
    <section class="p01-card" aria-labelledby="p01-money-title">
      <div class="p01-section-head">
        <h3 class="p01-card-title" id="p01-money-title">생활 재테크·부동산 참고</h3>
        ${badge('example', '생활 참고 정보')}
      </div>
      <div class="p01-caution p01-caution--soft" role="note">
        <p class="p01-caution-title">생활 속 참고 정보예요</p>
        <p>투자 권유나 수익을 보장하는 정보가 아니에요. 계약·투자는 충분히 확인하고 본인이 결정해 주세요.</p>
      </div>
      <div class="p01-chiprow" role="group" aria-label="주제 선택">
        ${MONEY_TOPICS.map((t) => {
          const active = t.id === topic.id;
          return `<button type="button" class="p01-tab ${active ? 'is-active' : ''}" data-action="money-topic" data-topic="${t.id}" aria-pressed="${active ? 'true' : 'false'}">${checkMark(active)}<span aria-hidden="true">${t.icon}</span> ${esc(t.label)}</button>`;
        }).join('')}
      </div>
      <div class="p01-result" aria-live="polite">
        <h4 class="p01-result-title" id="p01-money-result">${esc(topic.label)} 체크리스트</h4>
        <ul class="p01-check-list">
          ${topic.items.map((item, i) => `
            <li><label class="p01-check ${checks[i] ? 'is-done' : ''}">
              <input type="checkbox" data-action="money-check" data-index="${i}" ${checks[i] ? 'checked' : ''}>
              <span>${esc(item)}</span>
            </label></li>`).join('')}
        </ul>
        <div class="p01-progress-wrap">
          <p class="p01-progress-label" data-money-progress aria-live="polite">${done} / ${total} 완료</p>
          <div class="p01-progress"><div class="p01-progress-bar" data-money-bar style="width:${(done / total) * 100}%"></div></div>
        </div>
        <p class="p01-complete-msg" data-money-complete ${done === total ? '' : 'hidden'}>이 주제의 체크리스트를 모두 확인했어요.</p>
      </div>
      <p class="p01-fineprint">생활 참고 정보예요. 부동산 계약은 등기부등본 등 공식 서류를 꼭 확인해 주세요.</p>
    </section>`;
}

const SUBVIEW_RENDERERS = {
  style: renderStyle,
  food: renderFood,
  number: renderNumber,
  social: renderSocial,
  sports: renderSports,
  fortune: renderFortune,
  clearing: renderClearing,
  move: renderMove,
  charm: renderCharm,
  dream: renderDream,
  psychology: renderPsychology,
  face: renderFace,
  zodiac: renderZodiac,
  stars: renderStars,
  season: renderSeason,
  'past-life': renderPastLife,
  birthstone: renderBirthstone,
  wish: renderWish,
  decision: renderDecision,
  cookie: renderCookie,
  money: renderMoney,
};

function renderSubview(viewId, state, context, dayElement) {
  const profile = getProfile(context);
  const menu = MENU_META[viewId];
  const renderer = SUBVIEW_RENDERERS[viewId];
  if (!menu || !renderer) return renderHome({ profile, facts: null }, state);
  const content = renderer(state, profile, dayElement, context);
  return `
    <div class="p01-subview" data-view="${viewId}">
      <div class="p01-subhead">
        <button type="button" class="p01-back" data-action="home" aria-label="행운 리포트로 돌아가기">← 행운 리포트</button>
      </div>
      <header class="p01-viewhead">
        <div class="p01-viewhead-top">
          <span class="p01-menu-icon p01-menu-icon--sm" aria-hidden="true">${menu.icon}</span>
          <div>
            <h2 class="p01-view-title" id="p01-view-title" tabindex="-1">${esc(menu.title)}</h2>
            <p class="p01-view-sub">${esc(menu.short)}</p>
          </div>
        </div>
        <div class="p01-badges">${badge(menu.badgeType, menu.badge)}</div>
      </header>
      ${renderProfileBar(profile, dayElement)}
      <div class="p01-viewbody">${content}</div>
      <div class="p01-subfoot">
        <button type="button" class="p01-btn p01-btn--ghost" data-action="home">← 행운 리포트로 돌아가기</button>
      </div>
    </div>
    ${renderFooter()}`;
}

/* ------------------------------------------------------------------ */
/* 메인 렌더                                                           */
/* ------------------------------------------------------------------ */

function render(root, context, state, focusSelector) {
  const view = state.view || 'report';
  let html;
  if (view === 'report') {
    html = renderHome(context, state);
  } else {
    html = renderSubview(view, state, context, getDayElement(context));
  }
  root.innerHTML = `<div class="p01-shell">${html}</div>`;

  if (focusSelector) {
    const target = root.querySelector(focusSelector);
    if (target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: false }); } catch (err) { target.focus(); }
    }
  }
}

/* ------------------------------------------------------------------ */
/* 진행률 직접 갱신 (체크박스 포커스 유지)                              */
/* ------------------------------------------------------------------ */

function updateProgress(root, prefix, checks, total) {
  const done = checks.filter(Boolean).length;
  const label = root.querySelector(`[data-${prefix}-progress]`);
  if (label) label.textContent = `${done} / ${total} 완료`;
  const bar = root.querySelector(`[data-${prefix}-bar]`);
  if (bar) bar.style.width = `${(done / total) * 100}%`;
  const msg = root.querySelector(`[data-${prefix}-complete]`);
  if (msg) msg.hidden = done !== total;
  return done;
}

/* ------------------------------------------------------------------ */
/* 상태 초기화 (경로 진입 시)                                          */
/* ------------------------------------------------------------------ */

function initViewState(view, context, state) {
  if (view === 'number') {
    state.numberNumbers = drawLuckyNumbers();
  } else if (view === 'zodiac') {
    state.zodiac = getAutoPickInfo(context).zodiac;
  } else if (view === 'stars') {
    state.stars = getAutoPickInfo(context).stars;
  } else if (view === 'birthstone') {
    state.birthstone = getAutoPickInfo(context).birthstone;
  } else if (view === 'past-life') {
    state.pastLife = getAutoPickInfo(context).pastLife;
  } else if (view === 'season') {
    if (state.season == null) state.season = seasonIndexFromMonth(getSeoulToday().m);
  } else if (view === 'dream') {
    state.dreamSearched = false;
    state.dreamSearchedQuery = '';
    state.dreamResultKey = null;
    state.dreamError = '';
    const keyword = typeof context?.params?.dreamKeyword === 'string' ? context.params.dreamKeyword.trim().slice(0, 100) : '';
    if (keyword) {
      state.dreamQuery = keyword;
      runDreamSearch(state, keyword);
    }
  } else if (view === 'psychology') {
    const topic = context?.params?.psychTopic;
    state.psychTopic = typeof topic === 'string' && Object.hasOwn(PSYCH_TOPICS,topic) ? topic : 'general';
    state.psychStep = 0;
    state.psychAnswers = [];
    state.psychResult = null;
  } else if (view === 'cookie') {
    state.cookieState = 'closed';
  } else if (view === 'move') {
    state.moveError = '';
  } else if (view === 'fortune') {
    state.fortuneType = null;
  } else if (view === 'clearing') {
    state.clearingChip = null;
  } else if (view === 'charm') {
    state.charmIndex = -1;
  } else if (view === 'decision') {
    state.decisionShown = false;
    state.decisionError = '';
  } else if (view === 'wish') {
    state.wishError = '';
  } else if (view === 'money') {
    state.moneyTopic = state.moneyTopic || 'save';
  }
}

/* ------------------------------------------------------------------ */
/* 이벤트 처리                                                         */
/* ------------------------------------------------------------------ */

function openView(viewId, root, context, state, opts) {
  if (!viewId || !ROUTE_BY_VIEW[viewId]) return;
  const options = opts || {};
  state.view = viewId;
  initViewState(viewId, context, state);
  render(root, context, state, options.focus || '#p01-view-title');
  emitResult(context, state, viewId, 'open');
  if (options.navigate !== false) safeNavigate(context, routeForView(viewId));
}

function goReport(root, context, state) {
  state.view = 'report';
  render(root, context, state, '#p01-home-title');
  safeNavigate(context, '/luck/report');
}

function handleClick(event, root, context, state) {
  const targetEl = event.target && event.target.nodeType === 1 ? event.target : (event.target && event.target.parentElement ? event.target.parentElement : null);
  const actionEl = targetEl && typeof targetEl.closest === 'function' ? targetEl.closest('[data-action]') : null;
  if (!actionEl || !root.contains(actionEl)) return;
  const action = actionEl.getAttribute('data-action');

  switch (action) {
    case 'skip-content': {
      const main = root.querySelector('#p01-main-content');
      if (main) { main.focus({preventScroll:true}); main.scrollIntoView({block:'start'}); }
      break;
    }
    case 'open': {
      openView(actionEl.getAttribute('data-menu'), root, context, state);
      break;
    }
    case 'home': {
      goReport(root, context, state);
      break;
    }
    case 'traditional': {
      safeNavigate(context, '/saju/traditional');
      break;
    }
    case 'profile-open': {
      safeNavigate(context, '/profile');
      break;
    }
    case 'profile-setup': {
      safeNavigate(context, '/profile');
      break;
    }
    case 'hobby': {
      const id = actionEl.getAttribute('data-hobby');
      if (HOBBY_TABS.some((t) => t.id === id)) {
        state.hobby = id;
        render(root, context, state, `[data-action="hobby"][data-hobby="${id}"]`);
        emitResult(context, state, 'report', 'hobby');
      }
      break;
    }
    case 'style-scene': {
      const id = actionEl.getAttribute('data-scene');
      if (STYLE_SCENES.some((s) => s.id === id)) {
        state.styleScene = id;
        render(root, context, state, `[data-action="style-scene"][data-scene="${id}"]`);
        emitResult(context, state, 'style', 'scene');
      }
      break;
    }
    case 'food-next': {
      state.foodIdx = (state.foodIdx + 1) % 3;
      render(root, context, state, '[data-action="food-next"]');
      emitResult(context, state, 'food', 'next-menu');
      break;
    }
    case 'number-redraw': {
      state.numberNumbers = drawLuckyNumbers();
      render(root, context, state, '[data-action="number-redraw"]');
      emitResult(context, state, 'number', 'draw');
      break;
    }
    case 'social-cat': {
      const id = actionEl.getAttribute('data-cat');
      if (SOCIAL_CATS.some((c) => c.id === id)) {
        state.socialCat = id;
        render(root, context, state, `[data-action="social-cat"][data-cat="${id}"]`);
        emitResult(context, state, 'social', 'category');
      }
      break;
    }
    case 'sports-tab': {
      const id = actionEl.getAttribute('data-tab');
      if (SPORTS_TABS.some((t) => t.id === id)) {
        state.sportsTab = id;
        render(root, context, state, `[data-action="sports-tab"][data-tab="${id}"]`);
        emitResult(context, state, 'sports', 'tab');
      }
      break;
    }
    case 'fortune-select': {
      const type = actionEl.getAttribute('data-type');
      if (CHEONSAENG_TYPES.some((t) => t.id === type)) {
        state.fortuneType = type;
        render(root, context, state, `[data-action="fortune-select"][data-type="${type}"]`);
        emitResult(context, state, 'fortune', 'select');
      }
      break;
    }
    case 'clearing-chip': {
      const chip = actionEl.getAttribute('data-chip');
      if (SALPURI_CHIPS.some((c) => c.id === chip)) {
        state.clearingChip = chip;
        render(root, context, state, `[data-action="clearing-chip"][data-chip="${chip}"]`);
        emitResult(context, state, 'clearing', 'select');
      }
      break;
    }
    case 'move-preset': {
      const preset = actionEl.getAttribute('data-preset');
      const today = getSeoulToday();
      const thisSat = upcomingWeekdayIso(today.iso, 6, true);
      let iso;
      if (preset === 'this-sat') iso = thisSat;
      else if (preset === 'next-sat') iso = addDaysIso(thisSat, 7);
      else iso = addDaysIso(today.iso, 30);
      state.moveDate = iso;
      state.moveChecks = new Array(MOVING_CHECKLIST.length).fill(false);
      state.moveError = '';
      state.moveSubmitted = true;
      render(root, context, state, '#p01-move-result');
      emitResult(context, state, 'move', 'checklist');
      break;
    }
    case 'charm-draw': {
      openCharm(state);
      render(root, context, state, '#p01-charm-msg');
      emitResult(context, state, 'charm', 'draw');
      break;
    }
    case 'dream-chip': {
      const keyword = actionEl.getAttribute('data-keyword') || '';
      state.dreamQuery = keyword;
      runDreamSearch(state, keyword);
      render(root, context, state, '#p01-dream-result-title');
      emitResult(context, state, 'dream', 'search');
      break;
    }
    case 'psych-topic': {
      const topic = actionEl.getAttribute('data-topic');
      if(topic !== 'general' && !Object.hasOwn(PSYCH_TOPICS,topic))break;
      state.psychTopic = topic;
      state.psychStep = 0;
      state.psychAnswers = [];
      state.psychResult = null;
      render(root, context, state, '#p01-psych-q-title');
      break;
    }
    case 'psych-answer': {
      const opt = actionEl.getAttribute('data-opt');
      const quiz = psychQuiz(state);
      if (!Object.hasOwn(quiz.results,opt)) break;
      state.psychAnswers.push(opt);
      state.psychStep += 1;
      if (state.psychStep >= quiz.questions.length) {
        state.psychResult = computePsychResult(state.psychAnswers);
        render(root, context, state, '#p01-psych-result-title');
        emitResult(context, state, 'psychology', 'result');
      } else {
        render(root, context, state, '#p01-psych-q-title');
      }
      break;
    }
    case 'psych-restart': {
      state.psychStep = 0;
      state.psychAnswers = [];
      state.psychResult = null;
      render(root, context, state, '#p01-psych-q-title');
      break;
    }
    case 'face-part': {
      const part = actionEl.getAttribute('data-part');
      if (MUK_DATA.some((m) => m.id === part)) {
        state.facePart = part;
        render(root, context, state, `[data-action="face-part"][data-part="${part}"]`);
        emitResult(context, state, 'face', 'select');
      }
      break;
    }
    case 'zodiac': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && ZODIAC_DATA[idx]) {
        state.zodiac = idx;
        render(root, context, state, `[data-action="zodiac"][data-index="${idx}"]`);
        emitResult(context, state, 'zodiac', 'select');
      }
      break;
    }
    case 'stars': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && CONSTELLATION_DATA[idx]) {
        state.stars = idx;
        render(root, context, state, `[data-action="stars"][data-index="${idx}"]`);
        emitResult(context, state, 'stars', 'select');
      }
      break;
    }
    case 'season-select': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && SEASON_DATA[idx]) {
        state.season = idx;
        render(root, context, state, `[data-action="season-select"][data-index="${idx}"]`);
        emitResult(context, state, 'season', 'select');
      }
      break;
    }
    case 'past-life': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && PAST_LIFE_DATA[idx]) {
        state.pastLife = idx;
        render(root, context, state, `[data-action="past-life"][data-index="${idx}"]`);
        emitResult(context, state, 'past-life', 'select');
      }
      break;
    }
    case 'birthstone': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && BIRTHSTONE_DATA[idx]) {
        state.birthstone = idx;
        render(root, context, state, `[data-action="birthstone"][data-index="${idx}"]`);
        emitResult(context, state, 'birthstone', 'select');
      }
      break;
    }
    case 'wish-cat': {
      const cat = actionEl.getAttribute('data-cat');
      if (WISH_CATS.indexOf(cat) >= 0) {
        state.wishCategory = cat;
        render(root, context, state, `[data-action="wish-cat"][data-cat="${cat}"]`);
      }
      break;
    }
    case 'wish-remove': {
      const idx = Number(actionEl.getAttribute('data-index'));
      if (Number.isInteger(idx) && idx >= 0 && idx < state.wishes.length) {
        state.wishes.splice(idx, 1);
        render(root, context, state, '[data-input="wish-text"]');
      }
      break;
    }
    case 'decision-cat': {
      const id = actionEl.getAttribute('data-cat');
      if (DECISION_CATS.some((c) => c.id === id)) {
        state.decisionCategory = id;
        state.decisionAdviceIdx = 0;
        const focus = state.decisionShown ? '#p01-decision-result-title' : `[data-action="decision-cat"][data-cat="${id}"]`;
        render(root, context, state, focus);
        if (state.decisionShown) emitResult(context, state, 'decision', 'advice');
      }
      break;
    }
    case 'decision-next': {
      state.decisionAdviceIdx += 1;
      render(root, context, state, '#p01-decision-result-title');
      emitResult(context, state, 'decision', 'advice');
      break;
    }
    case 'cookie-crack': {
      if (state.cookieState !== 'open') {
        openCookie(state);
        render(root, context, state, '#p01-cookie-msg');
        emitResult(context, state, 'cookie', 'open');
      }
      break;
    }
    case 'cookie-new': {
      openCookie(state);
      render(root, context, state, '#p01-cookie-msg');
      emitResult(context, state, 'cookie', 'open');
      break;
    }
    case 'money-topic': {
      const id = actionEl.getAttribute('data-topic');
      if (MONEY_TOPICS.some((t) => t.id === id)) {
        state.moneyTopic = id;
        render(root, context, state, `[data-action="money-topic"][data-topic="${id}"]`);
        emitResult(context, state, 'money', 'topic');
      }
      break;
    }
    default:
      break;
  }
}

function handleSubmit(event, root, context, state) {
  const form = event.target && typeof event.target.closest === 'function' ? event.target.closest('form[data-form]') : null;
  if (!form || !root.contains(form)) return;
  event.preventDefault();
  const kind = form.getAttribute('data-form');

  if (kind === 'dream') {
    const input = form.querySelector('[data-input="dream-query"]');
    if (input) state.dreamQuery = input.value;
    runDreamSearch(state);
    render(root, context, state, '#p01-dream-result-title');
    if (state.dreamSearched) emitResult(context, state, 'dream', 'search');
  } else if (kind === 'move') {
    const input = form.querySelector('[data-input="move-date"]');
    if (input) state.moveDate = input.value;
    submitMoving(state);
    render(root, context, state, state.moveError ? '[data-input="move-date"]' : '#p01-move-result');
    if (state.moveSubmitted) emitResult(context, state, 'move', 'checklist');
  } else if (kind === 'wish') {
    const input = form.querySelector('[data-input="wish-text"]');
    if (input) state.wishText = input.value;
    const text = String(state.wishText || '').trim();
    if (!text) {
      state.wishError = '소원을 한 줄로 적어 주세요.';
      render(root, context, state, '[data-input="wish-text"]');
      return;
    }
    const cat = WISH_CATS.indexOf(state.wishCategory) >= 0 ? state.wishCategory : WISH_CATS[0];
    state.wishes.push({ text: text.slice(0, 80), cat, time: nowTimeKo() });
    state.wishText = '';
    state.wishError = '';
    state.wishReply = WISH_REPLIES[cat] || '소원을 마음에 담았어요.';
    render(root, context, state, '#p01-wish-reply');
    emitResult(context, state, 'wish', 'add');
  } else if (kind === 'decision') {
    const input = form.querySelector('[data-input="decision-text"]');
    if (input) state.decisionText = input.value;
    const text = String(state.decisionText || '').trim();
    if (!text) {
      state.decisionError = '고민을 한 줄로 먼저 적어 주세요.';
      render(root, context, state, '[data-input="decision-text"]');
      return;
    }
    state.decisionQuery = text.slice(0, 120);
    state.decisionError = '';
    state.decisionShown = true;
    state.decisionAdviceIdx = 0;
    render(root, context, state, '#p01-decision-result-title');
    emitResult(context, state, 'decision', 'advice');
  }
}

function handleInput(event, state) {
  const t = event.target;
  if (!t || typeof t.matches !== 'function') return;
  if (t.matches('[data-input="dream-query"]')) state.dreamQuery = t.value;
  else if (t.matches('[data-input="wish-text"]')) state.wishText = t.value;
  else if (t.matches('[data-input="decision-text"]')) state.decisionText = t.value;
}

function handleChange(event, root, context, state) {
  const t = event.target;
  if (!t || typeof t.matches !== 'function') return;

  if (t.matches('[data-input="move-date"]')) {
    state.moveDate = t.value || '';
    state.moveError = '';
    state.moveChecks = new Array(MOVING_CHECKLIST.length).fill(false);
    if (state.moveSubmitted) {
      submitMoving(state);
      render(root, context, state, state.moveError ? '[data-input="move-date"]' : '#p01-move-result');
      if (state.moveSubmitted) emitResult(context, state, 'move', 'checklist');
    }
  } else if (t.matches('[data-action="move-check"]')) {
    const i = Number(t.getAttribute('data-index'));
    if (Number.isInteger(i) && i >= 0 && i < MOVING_CHECKLIST.length) {
      state.moveChecks[i] = !!t.checked;
      const row = t.closest ? t.closest('.p01-check') : null;
      if (row) row.classList.toggle('is-done', !!t.checked);
      const done = updateProgress(root, 'move', state.moveChecks, MOVING_CHECKLIST.length);
      if (done === MOVING_CHECKLIST.length && t.checked) emitResult(context, state, 'move', 'complete');
    }
  } else if (t.matches('[data-action="clearing-check"]')) {
    const i = Number(t.getAttribute('data-index'));
    if (Number.isInteger(i) && i >= 0 && i < SALPURI_STEPS.length) {
      state.clearingChecks[i] = !!t.checked;
      const row = t.closest ? t.closest('.p01-check') : null;
      if (row) row.classList.toggle('is-done', !!t.checked);
      const done = updateProgress(root, 'clearing', state.clearingChecks, SALPURI_STEPS.length);
      if (done === SALPURI_STEPS.length && t.checked) emitResult(context, state, 'clearing', 'complete');
    }
  } else if (t.matches('[data-action="money-check"]')) {
    const topic = MONEY_TOPICS.find((x) => x.id === state.moneyTopic) || MONEY_TOPICS[0];
    const i = Number(t.getAttribute('data-index'));
    if (!state.moneyChecks[topic.id] || state.moneyChecks[topic.id].length !== topic.items.length) {
      state.moneyChecks[topic.id] = new Array(topic.items.length).fill(false);
    }
    if (Number.isInteger(i) && i >= 0 && i < topic.items.length) {
      state.moneyChecks[topic.id][i] = !!t.checked;
      const row = t.closest ? t.closest('.p01-check') : null;
      if (row) row.classList.toggle('is-done', !!t.checked);
      const done = updateProgress(root, 'money', state.moneyChecks[topic.id], topic.items.length);
      if (done === topic.items.length && t.checked) emitResult(context, state, 'money', 'complete');
    }
  }
}

function reportModuleError(context, state, err) {
  const message = err && err.message ? err.message : String(err);
  if (typeof console !== 'undefined') console.error('[p01-luck]', err);
  safeEmit(context, {
    type: 'module-error',
    moduleId: MODULE_ID,
    route: routeForView(state && state.view ? state.view : 'report'),
    message,
  });
}

/* ------------------------------------------------------------------ */
/* 공개 API: mount(root, context) => cleanup                           */
/* ------------------------------------------------------------------ */

export function mount(root, context) {
  if (!root || root.nodeType !== 1) {
    throw new TypeError('[p01-luck] mount(root, context): root must be a DOM Element');
  }
  const ctx = context && typeof context === 'object' ? context : {};
  const initialRoute = resolveInitialRoute(ctx.route);
  const initialView = viewFromRoute(ctx.route);
  const state = createInitialState(initialView);
  initViewState(initialView, ctx, state);

  const controller = new AbortController();
  const listenerOptions = { signal: controller.signal };

  root.classList.add('p01-luck');
  root.setAttribute('data-p01-module', `${MODULE_ID}@${VERSION}`);

  const guard = (fn) => (event) => {
    try {
      fn(event);
    } catch (err) {
      reportModuleError(ctx, state, err);
    }
  };

  root.addEventListener('click', guard((event) => handleClick(event, root, ctx, state)), listenerOptions);
  root.addEventListener('submit', guard((event) => handleSubmit(event, root, ctx, state)), listenerOptions);
  root.addEventListener('input', guard((event) => handleInput(event, state)), listenerOptions);
  root.addEventListener('change', guard((event) => handleChange(event, root, ctx, state)), listenerOptions);

  try {
    render(root, ctx, state, null);
  } catch (err) {
    reportModuleError(ctx, state, err);
    root.innerHTML = `<div class="p01-shell"><div class="p01-card"><h2 class="p01-card-title">화면을 불러오지 못했어요</h2><p class="p01-card-desc">잠시 후 다시 시도해 주세요.</p></div></div>`;
  }

  safeEmit(ctx, { type: 'module-ready', moduleId: MODULE_ID, route: initialRoute, version: VERSION });
  if (initialView !== 'report') {
    safeEmit(ctx, { type: 'result-ready', moduleId: MODULE_ID, route: initialRoute, feature: initialView, action: 'open', dataMode: 'example' });
  }

  let cleaned = false;
  return function cleanup() {
    if (cleaned) return;
    cleaned = true;
    controller.abort();
    root.innerHTML = '';
    root.classList.remove('p01-luck');
    root.removeAttribute('data-p01-module');
  };
}

export default { id: MODULE_ID, version: VERSION, routes: ROUTES.map((r) => r.route), mount };
