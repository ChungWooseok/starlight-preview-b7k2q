// 공통 HTTP 도우미 — CORS, JSON 응답, 요청 본문 읽기
// 2026-12-22 사주도사 v4 실전 준비본

const DEFAULT_ORIGINS = [
  'https://xn--hq1bt8vba426f.com',
  'https://사주도사.com',
  'https://www.xn--hq1bt8vba426f.com',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || '';
  const envOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowed = envOrigins.length ? envOrigins : DEFAULT_ORIGINS;
  let allowOrigin = allowed[0] || '*';
  if (allowed.includes('*')) allowOrigin = '*';
  else if (origin && allowed.includes(origin)) allowOrigin = origin;
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

export function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(req)
    }
  });
}

export function preflight(req: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(req) });
}

export async function readJson(req: Request): Promise<any | null> {
  try {
    const text = await req.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function readForm(req: Request): Promise<Record<string, string>> {
  try {
    const text = await req.text();
    const params = new URLSearchParams(text);
    const out: Record<string, string> = {};
    for (const [k, v] of params.entries()) out[k] = v;
    return out;
  } catch {
    return {};
  }
}

export function maskEmail(email: string | null | undefined): string {
  const e = String(email || '');
  const at = e.indexOf('@');
  if (at <= 0) return '';
  const name = e.slice(0, at);
  const shown = name.length <= 2 ? name[0] : name.slice(0, 2);
  return shown + '***' + e.slice(at);
}

export function redirect(url: string, status = 303): Response {
  return new Response(null, { status, headers: { Location: url, 'Cache-Control': 'no-store' } });
}

export function siteBase(): string {
  return (Deno.env.get('SITE_URL') || 'https://xn--hq1bt8vba426f.com').replace(/\/+$/, '');
}

export function functionsBase(): string {
  return (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '') + '/functions/v1';
}
