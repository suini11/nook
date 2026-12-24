// Cloudflare Worker: keep API_KEY and ACCESS_PASSWORD as Worker Secrets.
// Set API_BASE_URL as a regular Worker variable, e.g. https://api.example.com/v1
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin': '*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}})}
function normalizeBase(s){let u=(s||'').trim().replace(/\/+$/,'');if(!u)throw Error('API_BASE_URL is not configured');if(!/\/v1$/i.test(u))u+='/v1';return u}
export default {
 async fetch(request,env){
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}});
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/'))return json({error:'Not found'},404);
  const auth=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(!env.ACCESS_PASSWORD||auth!==env.ACCESS_PASSWORD)return json({error:'访问密码错误或未配置'},401);
  if(!env.API_KEY)return json({error:'Worker 尚未配置 API_KEY Secret'},500);
  let base;try{base=normalizeBase(env.API_BASE_URL)}catch(e){return json({error:e.message},500)}
  const path=url.pathname==='/api/models'?'/models':url.pathname==='/api/chat'?'/chat/completions':null;
  if(!path)return json({error:'Not found'},404);
  if(path==='/models' && request.method!=='GET')return json({error:'Method not allowed'},405);
  if(path==='/chat/completions' && request.method!=='POST')return json({error:'Method not allowed'},405);
  try{
   const body=path==='/models'?null:await request.json();
   // Do not log request body, headers, API key, or user content.
   const upstream=await fetch(base+path,{method:path==='/models'?'GET':'POST',headers:{'Authorization':'Bearer '+env.API_KEY,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
   const text=await upstream.text();
   return new Response(text,{status:upstream.status,headers:{'Content-Type':upstream.headers.get('Content-Type')||'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}});
  }catch(e){return json({error:'代理请求失败：'+e.message},502)}
 }
};