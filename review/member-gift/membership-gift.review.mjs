/* REVIEW ONLY: SDK supplied by the host with a verified publishable key and auth settings.
 * Never load service_role in the browser. Never animate a real reward before the server reports success.
 * The server reading endpoint must authenticate the bearer token and call welcome_finish atomically. */
export function createMembershipGift(supabase, generateReading) {
  if (!supabase?.auth || !supabase?.rpc || typeof generateReading !== 'function')
    throw new Error('membership integration unavailable');
  const CALLBACK_URL='https://xn--hq1bt8vba426f.com/tarot/member-callback.html';
  let request=null;
  const rpc = async (name,args={}) => {
    const {data,error}=await supabase.rpc(name,args);
    if(error)throw error;
    return data;
  };
  async function signInSocial(provider) {
    if(!['kakao','google'].includes(provider))throw new Error('카카오 또는 구글로 가입해 주세요.');
    const options={redirectTo:CALLBACK_URL};
    if(provider==='kakao')options.scopes='profile_nickname';
    const {data,error}=await supabase.auth.signInWithOAuth({provider,options});
    if(error)throw error;
    return {redirectPending:true,url:data?.url||null};
  }
  async function completeOAuthCallback(code) {
    // Host must configure PKCE, persisted session and detectSessionInUrl:false;
    // exchange the actual single-use callback code once. Never log or store the code.
    if(typeof code!=='string'||!code.trim()||code.length>4096)throw new Error('로그인 결과를 확인하지 못했습니다.');
    const {error}=await supabase.auth.exchangeCodeForSession(code);
    if(error)throw error;
    return await claim();
  }
  async function claim() {
    const {data,error}=await supabase.auth.getUser();
    if(error||!data?.user)throw new Error('먼저 회원 인증을 마쳐 주세요.');
    return await rpc('sajudo_welcome_claim');
  }
  async function insertCoin() {
    if(!request)request=crypto.randomUUID();
    const r=await rpc('sajudo_welcome_reserve',{p_request:request});
    if(r.state==='reserved')return {...r,requestId:request};
    if(r.state==='spent'&&r.same_request)return {...r,requestId:request};
    return r; // busy or spent: no misleading acceptance animation.
  }
  async function releaseCoin() {
    if(!request)return {released:false};
    const r=await rpc('sajudo_welcome_release',{p_request:request});
    request=null;
    return r;
  }
  async function finishThreeCards(selection, topic, question) {
    if(!request)throw new Error('먼저 선물 코인을 접수해 주세요.');
    if(!Array.isArray(selection)||selection.length!==3||new Set(selection.map(x=>x.id)).size!==3)
      throw new Error('서로 다른 카드 세 장을 골라 주세요.');
    const {data,error}=await supabase.auth.getSession();
    if(error||!data?.session?.access_token)throw new Error('로그인을 확인해 주세요.');
    await generateReading({requestId:request,selection,topic,question,accessToken:data.session.access_token});
    // Do not trust a client-only preview or generated payload. Retrieve the committed server record.
    const result=await rpc('sajudo_welcome_result',{p_request:request});
    request=null;
    return result;
  }
  async function signOut() {
    if(request)await releaseCoin();
    const {error}=await supabase.auth.signOut();if(error)throw error;
    request=null;
  }
  return Object.freeze({signInSocial,completeOAuthCallback,claim,insertCoin,releaseCoin,finishThreeCards,signOut});
}
