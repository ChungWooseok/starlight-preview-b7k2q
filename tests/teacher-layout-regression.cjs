// Run from repository root: node --test tests/teacher-layout-regression.cjs
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const page = readFileSync('teacher.html', 'utf8');
const home = readFileSync('index.html', 'utf8');
test('six cards use one teacher page with one non-stale release value', () => {
  const links = [...home.matchAll(/href="teacher\.html\?teacher=([a-z]+)&amp;v=([^"]+)"/g)];
  assert.deepEqual(links.map(link => link[1]), ['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi']);
  assert.equal(new Set(links.map(link => link[2])).size, 1);
  assert.match(links[0][2], /^teacher-frame-/);
});
test('teacher page retains the approved lockups and continuous frame', () => {
  assert.match(page, /<header class="site-header">[^\n]*class="brand-domain"/);
  assert.match(page, /class="legal-brand legal-brand--lockup"[^\n]*class="saju-footer-domain"/);
  assert.doesNotMatch(page, /가격 확인 → 결제 → 입력 순서/);
  assert.match(page, /id="teacher-four-sided-frame-1219"[\s\S]*?border:2px solid #d8b66a/);
  assert.match(page, /<\/video><\/div><button id="teacherClipToggle"/);
});
