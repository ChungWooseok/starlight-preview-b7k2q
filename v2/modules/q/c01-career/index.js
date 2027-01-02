export const ROUTES = Object.freeze([
  { path: "/career/job", title: "나에게 맞는 직업", short: "나에게 맞는 직업" },
  { path: "/career/strengths", title: "나의 재능과 장점", short: "나의 재능과 장점" },
  { path: "/career/mind", title: "직장생활 고민", short: "직장생활 고민" },
]);

const JOB_FIELDS = Object.freeze([
  { id: "content", label: "기획·콘텐츠·디자인" },
  { id: "people", label: "교육·상담·사람을 돕는 일" },
  { id: "technology", label: "기술·데이터·문제 해결" },
  { id: "operations", label: "운영·기획·조직 관리" },
  { id: "hands-on", label: "현장·제작·실무 기술" },
]);

const JOB_CONCERNS = Object.freeze([
  { id: "start", label: "어디서부터 시작할지" },
  { id: "confidence", label: "내 강점을 어떻게 보여 줄지" },
  { id: "change", label: "다른 분야로 옮길 수 있을지" },
  { id: "evidence", label: "경험을 어떻게 쌓을지" },
  { id: "choice", label: "여러 선택지 중 무엇을 고를지" },
]);

const FIELD_GUIDES = Object.freeze({
  content: {
    lens: "무엇을 만들었는지뿐 아니라, 누구의 어떤 필요를 읽고 어떤 선택을 했는지가 중요한 분야예요.",
    experiment: "최근 관심이 간 주제 하나로 1쪽짜리 기획안이나 작은 시안을 만들어 보세요.",
    proof: "목표·내 역할·결과를 한 묶음으로 남기면 작업의 판단 과정까지 설명하기 좋아요.",
  },
  people: {
    lens: "상대의 상황을 듣고, 이해한 내용을 확인하며, 작은 변화를 꾸준히 돕는 힘을 살펴볼 수 있어요.",
    experiment: "도움을 주었던 장면 하나를 떠올려, 상대의 필요와 내가 한 행동을 각각 한 문장으로 적어 보세요.",
    proof: "상대의 개인정보 대신 문제·접근·배운 점을 익명으로 정리하면 경험의 맥락을 보여 줄 수 있어요.",
  },
  technology: {
    lens: "문제를 잘게 나누고, 가설을 시험하고, 결과를 다시 확인하는 과정이 핵심이 될 수 있어요.",
    experiment: "불편했던 작은 문제 하나를 골라 해결 전후를 비교하는 미니 실험을 해 보세요.",
    proof: "사용한 방법과 막힌 지점, 수정한 이유까지 기록하면 결과물의 신뢰도가 높아져요.",
  },
  operations: {
    lens: "사람·일정·정보 사이의 흐름을 정리하고, 일이 안정적으로 이어지게 하는 경험을 살펴보세요.",
    experiment: "반복되는 일 하나를 단계별로 적고, 혼선이 생기는 지점을 한 곳만 개선해 보세요.",
    proof: "전후의 시간·오류·소통 횟수처럼 관찰 가능한 변화를 기록하면 좋아요.",
  },
  "hands-on": {
    lens: "직접 다루는 기술과 안전·품질 기준, 작업을 마무리하는 습관을 함께 살펴볼 수 있어요.",
    experiment: "관심 있는 작업의 입문 과제를 하나 정해, 시작부터 점검까지 과정을 끝까지 기록해 보세요.",
    proof: "완성 결과뿐 아니라 사용한 도구, 점검 기준, 다음에 고칠 점을 함께 남겨 보세요.",
  },
});

const CONCERN_GUIDES = Object.freeze({
  start: {
    step: "직무를 바로 확정하기보다, 관심 분야에서 실제 업무가 드러나는 공고 3개를 읽고 반복되는 일을 표시해 보세요.",
    question: "공고의 업무 중 이번 주 안에 작게 시험해 볼 수 있는 한 가지는 무엇인가요?",
  },
  confidence: {
    step: "최근 해낸 일 하나를 골라 상황·내 행동·결과를 세 줄로 적고, 그 과정에서 반복된 강점을 찾아보세요.",
    question: "성과를 만들 때 내가 맡았던 구체적인 행동은 무엇이었나요?",
  },
  change: {
    step: "이전 경험에서 새 분야에도 옮겨갈 수 있는 능력 2개와 새로 익혀야 할 기술 1개를 나눠 적어 보세요.",
    question: "이미 해 본 일 중 새 분야의 어떤 과제와 닮은 것이 있나요?",
  },
  evidence: {
    step: "관심 직무에서 요구하는 결과물 하나를 정해, 작은 연습본을 만들고 받은 피드백을 한 번 반영해 보세요.",
    question: "연습 결과를 다른 사람이 이해할 수 있게 어떤 근거와 함께 보여 줄 수 있나요?",
  },
  choice: {
    step: "선택지마다 업무 내용·일하는 환경·배울 기회·생활 리듬을 같은 표에 적어 비교해 보세요.",
    question: "지금 포기하기 어려운 조건 하나와, 실험을 통해 확인할 조건 하나는 무엇인가요?",
  },
});

const CATEGORIES = Object.freeze([
  { id: "communication", label: "소통과 이해", strength: "상대의 말을 듣고 핵심을 확인하는 경향", practice: "요청을 들은 뒤 목표와 완료 기준을 한 번 되짚어 보는 연습" },
  { id: "execution", label: "실행과 마무리", strength: "작은 행동으로 옮기고 끝까지 마무리하려는 경향", practice: "큰 일을 20분 안에 시작할 첫 단계로 쪼개는 연습" },
  { id: "organization", label: "정리와 우선순위", strength: "정보를 묶고 순서를 세우려는 경향", practice: "오늘 할 일을 중요도와 마감 순서로 세 칸에 나누는 연습" },
  { id: "learning", label: "학습과 적용", strength: "새로 배운 것을 실제 상황에 적용하려는 경향", practice: "배운 내용을 작은 결과물 하나로 시험하고 피드백을 남기는 연습" },
  { id: "adaptability", label: "조정과 회복", strength: "예상 밖의 변화 뒤에 방식을 조정하려는 경향", practice: "일이 꼬였을 때 바꿀 수 있는 것과 도움을 요청할 것을 구분하는 연습" },
]);

export const STRENGTH_QUESTIONS = Object.freeze([
  { id: "s1", category: "communication", text: "대화를 들은 뒤 상대가 원하는 핵심을 내 말로 확인한다." },
  { id: "s2", category: "communication", text: "의견이 다를 때도 질문으로 서로의 기준을 알아보려 한다." },
  { id: "s3", category: "execution", text: "해야 할 일이 생기면 가장 작은 첫 행동부터 시작한다." },
  { id: "s4", category: "execution", text: "시작한 일의 마감이나 마무리 기준을 정해 끝까지 확인한다." },
  { id: "s5", category: "organization", text: "여러 정보가 섞여 있을 때 중요한 것과 나중에 볼 것을 나눈다." },
  { id: "s6", category: "organization", text: "일이 겹치면 순서를 정하고 필요한 시간을 다시 조정한다." },
  { id: "s7", category: "learning", text: "모르는 내용을 작은 질문으로 나눠 배우고 확인한다." },
  { id: "s8", category: "learning", text: "배운 방법을 실제 과제에 적용해 보고 더 나은 방식을 찾는다." },
  { id: "s9", category: "adaptability", text: "계획이 바뀌면 현재 할 수 있는 선택지를 다시 살펴본다." },
  { id: "s10", category: "adaptability", text: "막히는 일이 생기면 혼자 버티기보다 필요한 도움을 구한다." },
]);

const MIND_AXES = Object.freeze([
  {
    id: "motivation", label: "일할 때 힘을 얻는 쪽", options: [
      { id: "autonomy", label: "내 방식으로 판단하고 해낼 때", note: "목표와 재량 범위가 함께 주어지는 환경에서 동기가 살아날 수 있어요." },
      { id: "impact", label: "누군가에게 도움이 됐다고 느낄 때", note: "내 일이 누구에게 어떤 변화를 주는지 알 수 있는 환경을 살펴보세요." },
      { id: "learning", label: "새로운 것을 배우고 넓혀 갈 때", note: "배움과 실제 적용이 연결되는 과제가 동기를 유지하는 데 도움이 될 수 있어요." },
      { id: "stability", label: "기준이 분명하고 안정적으로 이어질 때", note: "기대 역할과 일정이 또렷한 환경에서 편안함을 느끼는지 살펴보세요." },
    ],
  },
  {
    id: "style", label: "편안하게 일하는 방식", options: [
      { id: "focus", label: "혼자 집중해 결과를 만들기", note: "집중 시간이 확보되는지, 중간 공유가 어느 정도 필요한지 확인해 보세요." },
      { id: "team", label: "사람들과 자주 맞춰 가기", note: "협업의 빈도와 의사결정 방식이 내 리듬에 맞는지 살펴보세요." },
      { id: "structure", label: "절차와 기준을 따라 차근차근 하기", note: "업무 순서와 완료 기준이 명확한 환경에서 안정적으로 움직이는지 확인해 보세요." },
      { id: "flexible", label: "상황에 맞춰 방식을 바꾸기", note: "자율성이 주어질 때 우선순위를 스스로 조정하는 편인지 살펴보세요." },
    ],
  },
  {
    id: "stress", label: "일에서 부담이 커지는 순간", options: [
      { id: "unclear", label: "기대나 우선순위가 자주 바뀔 때", note: "업무 시작 전에 목표·우선순위·완료 기준을 확인하는 방법을 준비해 보세요." },
      { id: "overload", label: "할 일이 한꺼번에 몰릴 때", note: "마감과 영향도를 기준으로 다시 정리하고, 조정이 필요한 일을 일찍 공유해 보세요." },
      { id: "conflict", label: "의견 충돌이나 관계 긴장이 길어질 때", note: "사실·영향·요청을 나눠 말할 수 있는 대화 방식을 미리 생각해 보세요." },
      { id: "routine", label: "같은 일만 반복되어 배움이 멈춘 듯할 때", note: "반복 업무 안에서 개선할 점 하나나 새로 맡아 볼 작은 역할을 찾아보세요." },
    ],
  },
]);

const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

export function normalizeRoute(route) {
  return ROUTES.some((item) => item.path === route) ? route : ROUTES[0].path;
}

export function buildJobAdvice(fieldId, concernId) {
  const field = JOB_FIELDS.find((item) => item.id === fieldId) ?? JOB_FIELDS[0];
  const concern = JOB_CONCERNS.find((item) => item.id === concernId) ?? JOB_CONCERNS[0];
  const guide = FIELD_GUIDES[field.id];
  const concernGuide = CONCERN_GUIDES[concern.id];
  return Object.freeze({
    field: field.label,
    concern: concern.label,
    lens: guide.lens,
    experiment: guide.experiment,
    proof: guide.proof,
    step: concernGuide.step,
    question: concernGuide.question,
  });
}

export function scoreStrengths(answers = {}) {
  const validAnswers = Object.fromEntries(STRENGTH_QUESTIONS
    .map((question) => [question.id, Number(answers[question.id])])
    .filter(([, value]) => Number.isInteger(value) && value >= 1 && value <= 5));
  const answered = Object.keys(validAnswers).length;
  if (answered < STRENGTH_QUESTIONS.length) {
    return Object.freeze({ complete: false, answered, total: STRENGTH_QUESTIONS.length });
  }
  const categories = CATEGORIES.map((category) => {
    const questions = STRENGTH_QUESTIONS.filter((item) => item.category === category.id);
    const average = questions.reduce((sum, item) => sum + validAnswers[item.id], 0) / questions.length;
    return Object.freeze({ ...category, score: Number(average.toFixed(1)) });
  });
  const sorted = [...categories].sort((a, b) => b.score - a.score || CATEGORIES.indexOf(a) - CATEGORIES.indexOf(b));
  const spread = sorted[0].score - sorted.at(-1).score;
  return Object.freeze({
    complete: true,
    answered,
    total: STRENGTH_QUESTIONS.length,
    categories: Object.freeze(categories),
    strengths: Object.freeze(sorted.slice(0, 2)),
    growth: sorted.at(-1),
    balanced: spread < 0.6,
  });
}

export function buildMindSummary(answers = {}) {
  const selected = MIND_AXES.map((axis) => {
    const option = axis.options.find((item) => item.id === answers[axis.id]) ?? axis.options[0];
    return Object.freeze({ axis: axis.label, ...option });
  });
  return Object.freeze({
    selected: Object.freeze(selected),
    reflection: "좋고 나쁜 답은 없어요. 지금의 나를 편하게 하는 조건과 부담을 키우는 조건을 알아차리는 데서 시작해 보세요.",
    nextStep: "관심 있는 일이나 공고 하나를 골라, 이 세 가지 조건이 실제 업무와 어떻게 맞닿는지 확인해 보세요.",
  });
}

function pageLead(number, title, description) {
  return `<div class="c01-page-lead"><span class="c01-eyebrow"><span>${number}</span> 사주도사 · 직업·진로</span><h2>${title}</h2><p>${description}</p></div>`;
}

function fieldOptions(items, selected) {
  return items.map((item) => `<option value="${escapeHTML(item.id)}"${selected === item.id ? " selected" : ""}>${escapeHTML(item.label)}</option>`).join("");
}

function jobResultMarkup(result) {
  if (!result) return "";
  return `<section class="c01-result" aria-live="polite" aria-labelledby="c01-job-result-title">
    <div class="c01-result-top"><span class="c01-stamp" aria-hidden="true">길</span><div><p class="c01-card-kicker">선택을 바탕으로 한 준비 가이드</p><h3 id="c01-job-result-title">${escapeHTML(result.field)} · ${escapeHTML(result.concern)}</h3></div></div>
    <p class="c01-result-intro">${escapeHTML(result.lens)}</p>
    <div class="c01-result-grid"><div><span class="c01-step-number">01 · 작게 시험하기</span><p>${escapeHTML(result.experiment)}</p></div><div><span class="c01-step-number">02 · 경험으로 남기기</span><p>${escapeHTML(result.proof)}</p></div></div>
    <div class="c01-next-action"><strong>이번 주의 한 걸음</strong><p>${escapeHTML(result.step)}</p><span>스스로에게 물어보기 · ${escapeHTML(result.question)}</span></div>
    <p class="c01-result-note">합격 가능성이나 취업 운을 예측하지 않으며, 선택에 도움이 되는 자기 탐색 질문과 준비 아이디어입니다.</p>
    <button type="button" class="c01-text-button" data-action="job-reset">선택 다시 하기</button>
  </section>`;
}

function jobPage(state) {
  return `${pageLead("01", "나에게 맞는 직업", "관심 분야와 지금의 고민을 골라, 이번 주에 해 볼 수 있는 준비를 찾아보세요.")}
    <div class="c01-intro-note"><span class="c01-note-mark" aria-hidden="true">◇</span><p><strong>결과를 맞히기보다, 움직일 수 있는 선택을 찾습니다.</strong><br>실제 운세·합격 예측이 아닌 자기 탐색용 가이드예요.</p></div>
    <section class="c01-card" aria-labelledby="c01-job-form-title"><div class="c01-section-head"><div><p class="c01-card-kicker">먼저 살펴볼 두 가지</p><h3 id="c01-job-form-title">지금 마음에 가까운 쪽을 골라 주세요</h3></div><span class="c01-status">선택형</span></div>
      <form class="c01-form" data-form="job">
        <label class="c01-field"><span>관심 있는 분야</span><select name="field">${fieldOptions(JOB_FIELDS, state.jobField ?? JOB_FIELDS[0].id)}</select></label>
        <label class="c01-field"><span>가장 먼저 풀고 싶은 고민</span><select name="concern">${fieldOptions(JOB_CONCERNS, state.jobConcern ?? JOB_CONCERNS[0].id)}</select></label>
        <button type="submit" class="c01-primary-button">내 준비 가이드 보기 <span aria-hidden="true">→</span></button>
      </form>
    </section>
    ${jobResultMarkup(state.jobResult)}
    <aside class="c01-soft-note"><strong>정답보다 작은 실험이 먼저예요</strong><p>진로를 한 번에 확정하지 않아도 괜찮아요. 실제 업무를 작게 경험하며 내게 맞는 조건을 찾아가세요.</p></aside>`;
}

function strengthResultMarkup(result) {
  if (!result) return "";
  const strengthItems = result.strengths.map((item) => `<li><strong>${escapeHTML(item.label)}</strong><span>${escapeHTML(item.strength)}</span><small>응답 평균 ${item.score.toFixed(1)} / 5</small></li>`).join("");
  const growthMarkup = result.balanced
    ? `<div class="c01-growth"><strong>다음에 살펴볼 점</strong><p>응답이 한 영역에 크게 몰리지 않았어요. 아래 경향 가운데 지금 실제로 연습해 보고 싶은 하나를 직접 골라 보세요.</p><span>${escapeHTML(result.growth.label)} · ${escapeHTML(result.growth.practice)}</span></div>`
    : `<div class="c01-growth"><strong>다음에 연습해 볼 점</strong><p>${escapeHTML(result.growth.label)}에서 부담 없이 시도할 수 있는 작은 연습이에요.</p><span>${escapeHTML(result.growth.practice)}</span></div>`;
  const categoryBars = result.categories.map((item) => `<div class="c01-score-row"><span>${escapeHTML(item.label)}</span><span class="c01-score-track" aria-label="${escapeHTML(item.label)} 응답 평균 ${item.score.toFixed(1)}점"><i style="--score:${item.score / 5 * 100}%"></i></span><strong>${item.score.toFixed(1)}</strong></div>`).join("");
  return `<section class="c01-result" aria-live="polite" aria-labelledby="c01-strength-result-title"><div class="c01-result-top"><span class="c01-stamp" aria-hidden="true">결</span><div><p class="c01-card-kicker">내 응답에서 읽는 경향</p><h3 id="c01-strength-result-title">강점은 고정된 점수가 아니라, 써 볼 수 있는 방식이에요</h3></div></div>
    <ul class="c01-strength-list">${strengthItems}</ul><div class="c01-score-panel"><strong>다섯 영역의 응답 평균</strong>${categoryBars}</div>${growthMarkup}
    <p class="c01-result-note">10개 문항에 대한 자기응답을 정리한 참고 화면입니다. 표준화 검사·전문 진단·채용 적합성 평가가 아니며, 능력이나 가능성을 판정하지 않아요.</p><button type="button" class="c01-text-button" data-action="strength-reset">응답 다시 하기</button>
  </section>`;
}

function strengthsPage(state) {
  const progress = STRENGTH_QUESTIONS.filter((item) => Number.isInteger(Number(state.strengthAnswers[item.id]))).length;
  const questions = STRENGTH_QUESTIONS.map((item, index) => `<fieldset class="c01-question"><legend><span class="c01-question-number">${String(index + 1).padStart(2, "0")}</span>${escapeHTML(item.text)}</legend><div class="c01-scale" role="group" aria-label="문항 ${index + 1} 응답">${[
    [1, "거의 아님"], [2, "드묾"], [3, "가끔"], [4, "종종"], [5, "자주"],
  ].map(([score, label]) => `<button type="button" class="c01-scale-option" data-action="strength-answer" data-question="${item.id}" data-score="${score}" aria-label="${index + 1}번 문항, ${score}점 ${label}" aria-pressed="${Number(state.strengthAnswers[item.id]) === score}"><strong>${score}</strong><span>${label}</span></button>`).join("")}</div></fieldset>`).join("");
  return `${pageLead("02", "나의 재능과 장점", "지난 한 달의 나를 떠올리며 10개 문항에 답해 보세요. 잘 보이려는 답보다 실제 모습에 가까운 선택이 도움이 됩니다.")}
    <div class="c01-intro-note"><span class="c01-note-mark" aria-hidden="true">◇</span><p><strong>10문항 · 약 2분 · 이 화면 안에서만 계산</strong><br>응답은 저장되거나 외부로 전송되지 않아요. 1은 거의 아니다, 5는 자주 그렇다예요.</p></div>
    <section class="c01-card c01-questionnaire" aria-labelledby="c01-strength-form-title"><div class="c01-section-head"><div><p class="c01-card-kicker">자기응답 체크</p><h3 id="c01-strength-form-title">요즘의 나와 얼마나 가까운가요?</h3></div><span class="c01-status">${progress} / 10 완료</span></div>
      <form data-form="strengths"><div class="c01-question-list">${questions}</div><div class="c01-form-foot"><p class="c01-help-text">모든 문항에 답하면 강점 경향과 연습해 볼 점을 볼 수 있어요.</p><button type="submit" class="c01-primary-button"${progress < 10 ? " disabled" : ""}>내 응답 정리하기 <span aria-hidden="true">→</span></button></div></form>
    </section>
    ${state.strengthError ? `<p class="c01-inline-error" role="status">${escapeHTML(state.strengthError)}</p>` : ""}
    ${strengthResultMarkup(state.strengthResult)}
    <aside class="c01-soft-note"><strong>약한 점을 찾는 시험이 아니에요</strong><p>환경과 경험에 따라 드러나는 방식은 달라져요. 결과는 채용이나 진단의 근거가 아니라, 다음 연습을 고르는 참고입니다.</p></aside>`;
}

function mindResultMarkup(result) {
  if (!result) return "";
  const rows = result.selected.map((item) => `<li><span class="c01-mind-label">${escapeHTML(item.axis)}</span><div><strong>${escapeHTML(item.label)}</strong><p>${escapeHTML(item.note)}</p></div></li>`).join("");
  return `<section class="c01-result" aria-live="polite" aria-labelledby="c01-mind-result-title"><div class="c01-result-top"><span class="c01-stamp" aria-hidden="true">心</span><div><p class="c01-card-kicker">선택에서 발견한 업무 조건</p><h3 id="c01-mind-result-title">일하는 마음의 단서</h3></div></div><p class="c01-result-intro">${escapeHTML(result.reflection)}</p><ul class="c01-mind-list">${rows}</ul><div class="c01-next-action"><strong>다음으로 살펴보기</strong><p>${escapeHTML(result.nextStep)}</p></div><p class="c01-result-note">심리 진단이나 성격 판정이 아니에요. 현재의 선호와 부담을 스스로 돌아보는 질문입니다.</p><button type="button" class="c01-text-button" data-action="mind-reset">선택 다시 하기</button></section>`;
}

function mindPage(state) {
  const fields = MIND_AXES.map((axis) => `<label class="c01-field"><span>${escapeHTML(axis.label)}</span><select name="${escapeHTML(axis.id)}">${fieldOptions(axis.options, state.mindAnswers[axis.id] ?? axis.options[0].id)}</select></label>`).join("");
  return `${pageLead("03", "직장생활 고민", "무엇에 힘을 얻고 어떤 상황에서 부담이 커지는지 살펴, 나에게 맞는 일의 조건을 찾아보세요.")}
    <div class="c01-intro-note"><span class="c01-note-mark" aria-hidden="true">◇</span><p><strong>지금의 선호를 알아차리는 자기성찰</strong><br>정답이나 유형을 붙이지 않고, 선택한 조건을 다음 질문으로 연결합니다.</p></div>
    <section class="c01-card" aria-labelledby="c01-mind-form-title"><div class="c01-section-head"><div><p class="c01-card-kicker">세 가지 자기성찰</p><h3 id="c01-mind-form-title">요즘의 나에게 가까운 쪽을 선택해 주세요</h3></div><span class="c01-status">선택형</span></div><form class="c01-form" data-form="mind">${fields}<button type="submit" class="c01-primary-button">내 업무 조건 보기 <span aria-hidden="true">→</span></button></form></section>
    ${mindResultMarkup(state.mindResult)}
    <aside class="c01-soft-note"><strong>상황은 바뀌고, 선호도 움직여요</strong><p>지금의 선택은 지금의 나를 이해하는 단서예요. 경험이 달라지면 답도 자연스럽게 달라질 수 있습니다.</p></aside>`;
}

function pageMarkup(route, state) {
  if (route === "/career/strengths") return strengthsPage(state);
  if (route === "/career/mind") return mindPage(state);
  return jobPage(state);
}

function shellMarkup(route, state) {
  const nav = ROUTES.map((item, index) => `<button type="button" class="c01-nav-item" data-route="${item.path}"${route === item.path ? ' aria-current="page"' : ""}><span class="c01-nav-index">${String(index + 1).padStart(2, "0")}</span><span>${escapeHTML(item.short)}</span></button>`).join("");
  return `<div class="c01">
    <header class="c01-hero"><div class="c01-hero-copy"><p class="c01-brand">사주도사 <span>직업·진로</span></p><p class="c01-overline">자기 이해에서 시작하는 다음 걸음</p><h1>나의 재능과 직업,<br><em>직장생활 고민</em>을 살펴봐요</h1><p class="c01-hero-description">간단한 질문으로 나에게 맞는 일과 장점, 직장생활에서 필요한 힌트를 찾아보세요.</p></div><div class="c01-hero-seal" aria-hidden="true"><span>길</span><i>◇</i></div><div class="c01-hero-rule" aria-hidden="true"></div></header>
    <nav class="c01-nav" aria-label="직업·진로 메뉴">${nav}</nav>
    <div class="c01-disclaimer" role="note"><span aria-hidden="true">※</span><p><strong>자기 탐색용 안내입니다.</strong> 실제 진단이나 채용 적합성 평가가 아니며, 합격·취업 결과를 예측하지 않습니다.</p></div>
    <main class="c01-main" tabindex="-1" aria-label="${escapeHTML(ROUTES.find((item) => item.path === route)?.title ?? ROUTES[0].title)}">${pageMarkup(route, state)}</main>
    <footer class="c01-footer"><span aria-hidden="true">◈</span><span>사주도사 · 지금 할 수 있는 한 걸음부터</span><span aria-hidden="true">◈</span></footer>
  </div>`;
}

export function mount(root, context = {}) {
  if (!root || typeof root !== "object") throw new TypeError("C01 mount에는 루트 요소가 필요합니다.");
  let route = normalizeRoute(context.route);
  const state = {
    jobField: JOB_FIELDS[0].id,
    jobConcern: JOB_CONCERNS[0].id,
    jobResult: null,
    strengthAnswers: {},
    strengthResult: null,
    strengthError: "",
    mindAnswers: Object.fromEntries(MIND_AXES.map((axis) => [axis.id, axis.options[0].id])),
    mindResult: null,
  };
  const render = () => { root.innerHTML = shellMarkup(route, state); };
  const navigate = (nextRoute) => {
    if (!ROUTES.some((item) => item.path === nextRoute)) return;
    if (typeof context.navigate === "function") context.navigate(nextRoute);
    else { route = nextRoute; render(); }
  };
  const onClick = (event) => {
    const button = event.target?.closest?.("button");
    if (!button || !root.contains(button)) return;
    if (button.dataset.route) { event.preventDefault(); navigate(button.dataset.route); return; }
    const action = button.dataset.action;
    if (action === "strength-answer") {
      state.strengthAnswers[button.dataset.question] = Number(button.dataset.score);
      state.strengthResult = null;
      state.strengthError = "";
      render();
      root.querySelector(`[data-action="strength-answer"][data-question="${button.dataset.question}"][data-score="${button.dataset.score}"]`)?.focus();
    } else if (action === "job-reset") { state.jobResult = null; render(); }
    else if (action === "strength-reset") { state.strengthAnswers = {}; state.strengthResult = null; state.strengthError = ""; render(); }
    else if (action === "mind-reset") { state.mindResult = null; render(); }
  };
  const onSubmit = (event) => {
    const form = event.target;
    if (!form?.matches?.("form[data-form]") || !root.contains(form)) return;
    event.preventDefault();
    if (form.dataset.form === "job") {
      state.jobField = form.elements.field.value;
      state.jobConcern = form.elements.concern.value;
      state.jobResult = buildJobAdvice(state.jobField, state.jobConcern);
    } else if (form.dataset.form === "strengths") {
      const result = scoreStrengths(state.strengthAnswers);
      state.strengthResult = result.complete ? result : null;
      state.strengthError = result.complete ? "" : `아직 ${result.total - result.answered}개 문항이 남아 있어요.`;
      if (!result.complete) { render(); return; }
    } else if (form.dataset.form === "mind") {
      state.mindAnswers = Object.fromEntries(MIND_AXES.map((axis) => [axis.id, form.elements[axis.id].value]));
      state.mindResult = buildMindSummary(state.mindAnswers);
    } else return;
    render();
    try { context.emit?.({ type: "result-ready" }); } catch { /* 화면 표시를 우선합니다. */ }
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
