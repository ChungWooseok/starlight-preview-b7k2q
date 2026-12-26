// AI 풀이 호출 — OPENAI_API_KEY 우선, 없으면 GEMINI_API_KEY
// AI_PROVIDER=openai|gemini 로 강제 선택 가능. OPENAI_MODEL / GEMINI_MODEL 로 모델 지정.

export interface AiConfig { provider: 'openai' | 'gemini' | 'anthropic'; model: string; apiKey: string; }

export function aiConfig(): AiConfig | null {
  const openai = Deno.env.get('OPENAI_API_KEY') || '';
  const gemini = Deno.env.get('GEMINI_API_KEY') || '';
  const preferred = (Deno.env.get('AI_PROVIDER') || '').toLowerCase();
  // Explicit activation only. Never send an existing customer's data to a new
  // provider or incur Claude API costs simply because an API key is present.
  if (preferred === 'anthropic' || preferred === 'claude') {
    const key = Deno.env.get('ANTHROPIC_API_KEY') || '';
    const model = Deno.env.get('ANTHROPIC_MODEL') || '';
    if (Deno.env.get('ANTHROPIC_ENABLE') !== 'true' || !key || !/^claude-[a-z0-9.-]+$/i.test(model)) return null;
    return {provider:'anthropic',model,apiKey:key};
  }
  if (preferred === 'gemini' && gemini) return { provider: 'gemini', model: Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash', apiKey: gemini };
  if (openai && preferred !== 'gemini') return { provider: 'openai', model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o', apiKey: openai };
  if (gemini) return { provider: 'gemini', model: Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash', apiKey: gemini };
  return null;
}

export async function callJson(cfg: AiConfig, system: string, user: string, maxTokens = 6000, schema?: Record<string, unknown>): Promise<any> {
  if(cfg.provider==='anthropic'){
    if(!schema)throw new Error('Claude 결과지 JSON 구조가 설정되지 않았습니다.');
    const res=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json','x-api-key':cfg.apiKey,'anthropic-version':'2026-10-21'},
      signal:AbortSignal.timeout(120000),
      body:JSON.stringify({
        model:cfg.model,max_tokens:Math.min(maxTokens,30000),system,
        messages:[{role:'user',content:user}],
        output_config:{format:{type:'json_schema',schema}}
      })
    });
    // Provider error body may contain sensitive inputs; report only status.
    if(!res.ok)throw new Error('Claude API 응답 오류 HTTP '+res.status);
    const data=await res.json();
    if(data?.stop_reason!=='end_turn')throw new Error('Claude 결과 생성이 완결되지 않았습니다.');
    const text=Array.isArray(data?.content)?data.content.filter((b:any)=>b.type==='text').map((b:any)=>b.text||'').join(''):'';
    if(!text.trim())throw new Error('Claude 결과지 본문이 비어 있습니다.');
    try{return JSON.parse(text);}catch(_e){throw new Error('Claude 결과지 JSON 구조가 올바르지 않습니다.');}
  }
  if (cfg.provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        temperature: 0.85,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' }
      })
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '{}';
    return JSON.parse(text);
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.85, maxOutputTokens: maxTokens, responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '{}';
  return JSON.parse(text);
}
