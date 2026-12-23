/* REVIEW ONLY: SDK supplied by the host with a verified publishable key and auth settings.
 * Never load service_role in the browser. Never animate a real reward before the server reports success.
 * The server reading endpoint must authenticate the bearer token and call welcome_finish atomically. */
export function createMembershipGift(supabase, generateReading) {
  if (!supabase?.auth || !supabase?.rpc || typeof generateReading !== 'function')
    throw new Error('membership integration unavailable');
  let request = null, emailAddress = null;
  const rpc = async (name,args={}) => {
    const {data,error}=await supabase.rpc(name,args);
    if(error)throw error;
    return data;
  };
  async function sendEmailCode(email) {
    const normalized=String(email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))throw new Error('이메일 주소를 확인해 주세요.');
    const {error}=await supabase.auth.signInWithOtp({email:normalized,options:{shouldCreateUser:true}});
    if(error)throw error;
    emailAddress=normalized;
    return {pendingVerification:true};
  }
  async function verifyEmailCode(code) {
    if(!emailAddress)throw new Error('먼저 인증 코드를 요청해 주세요.');
    const token=String(code||'').trim();
    if(!/^\d{6,10}$/.test(token))throw new Error('인증 번호를 확인해 주세요.');
    const {error}=await supabase.auth.verifyOtp({email:emailAddress,token,type:'email'});
    if(error)throw error;
    emailAddress=null;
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
    emailAddress=null;request=null;
  }
  return Object.freeze({sendEmailCode,verifyEmailCode,claim,insertCoin,releaseCoin,finishThreeCards,signOut});
}
