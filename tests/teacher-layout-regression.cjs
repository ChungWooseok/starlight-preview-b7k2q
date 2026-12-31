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
  const header = page.match(/<header class="site-header">([\s\S]*?)<\/header>/);
  assert.ok(header, 'teacher header exists');
  assert.match(header[1], /<a class="brand-logo-link brand"[^>]*href="index\.html"/);
  assert.match(header[1], /<img class="brand-logo-new"[^>]*alt="사주도사\.com"/);
  const footer = page.match(/<footer class="legal-bar">([\s\S]*?)<\/footer>/);
  assert.ok(footer, 'teacher legal footer exists');
  assert.match(footer[1], /<div class="footer-brand paired-brand">/);
  assert.match(footer[1], /<img class="brand-logo-new"[^>]*alt="사주도사\.com"/);
  assert.doesNotMatch(page, /가격 확인 → 결제 → 입력 순서/);
  assert.match(page, /id="teacher-four-sided-frame-1219"[\s\S]*?border:2px solid #d8b66a/);
  assert.match(page, /<\/video><\/div><button id="teacherClipToggle"/);
});
