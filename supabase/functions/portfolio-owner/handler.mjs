// This function is the only application endpoint allowed to write portfolio content.
// Never expose the GitHub credential to the browser.
const ORIGIN = 'https://arihantmahajan585m.github.io';
const REPO = '/repos/arihantmahajan585m/Arihant-portfolio';
const MEDIA = /^\/api\/media\/[0-9a-f-]+\.(?:png|jpg|webp|gif|avif|pdf)$/;
const SHA = /^[0-9a-f]{40}$/;
const LIMIT = 10 * 1024 * 1024;
const CORS = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Vary': 'Origin'
};
class Rejection extends Error { constructor(status, message) { super(message); this.status = status; } }
function reject(status, message) { throw new Rejection(status, message); }
function json(body, status=200) { return new Response(JSON.stringify(body), {status,headers:{...CORS,'Content-Type':'application/json'}}); }
function decode64(value) { return Uint8Array.from(atob(value.replace(/\s/g,'')), c => c.charCodeAt(0)); }
function claims(token) {
  try {
    const part=token.split('.')[1];
    return JSON.parse(new TextDecoder().decode(decode64(part.replace(/-/g,'+').replace(/_/g,'/'))));
  } catch { reject(401,'Invalid session.'); }
}
export function validateOwner(user, jwt, ownerId, now=Math.floor(Date.now()/1000)) {
  if (!ownerId || !user || user.id!==ownerId || jwt.sub!==ownerId ||
      jwt.role!=='authenticated' || !Number.isFinite(jwt.exp) || jwt.exp<=now)
    reject(403,'Only the portfolio owner can use this editor.');
  if (jwt.aal!=='aal2' || !Array.isArray(jwt.amr) || !jwt.amr.some(m => m.method==='totp'))
    reject(403,'Complete authenticator verification before editing.');
}
function isObject(x) { return x && typeof x==='object' && !Array.isArray(x); }
function mediaPaths(data) {
  if (!isObject(data) || !isObject(data.profile) || !isObject(data.resume) ||
      typeof data.profile.name!=='string' || !data.profile.name.trim() ||
      !Array.isArray(data.domains) || !data.domains.every(d=>typeof d==='string') ||
      !Array.isArray(data.projects) || data.projects.length>200 ||
      !data.projects.every(p=>isObject(p)&&typeof p.name==='string'&&Array.isArray(p.images)))
    reject(400,'Invalid portfolio data.');
  const paths=[data.profile.photo,data.profile.heroImage,data.resume.pdf,
    ...data.projects.flatMap(p=>[p.thumbnail,...p.images])].filter(x=>typeof x==='string'&&x.startsWith('/api/media/'));
  if (paths.some(x=>!MEDIA.test(x))||paths.length>500) reject(400,'Invalid media reference.');
  return new Set(paths);
}
function matchingMagic(path, bytes) {
  const ascii=(start,end)=>String.fromCharCode(...bytes.subarray(start,end));
  if(path.endsWith('.pdf'))return ascii(0,5)==='%PDF-';
  if(path.endsWith('.png'))return bytes[0]===137&&ascii(1,4)==='PNG'&&bytes[4]===13&&bytes[5]===10;
  if(path.endsWith('.jpg'))return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(path.endsWith('.gif'))return ['GIF87a','GIF89a'].includes(ascii(0,6));
  if(path.endsWith('.webp'))return ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP';
  if(path.endsWith('.avif'))return ascii(4,8)==='ftyp'&&['avif','avis'].includes(ascii(8,12));
  return false;
}
function validateBlob(path, content, size) {
  if(!MEDIA.test(path)||typeof content!=='string'||!Number.isFinite(size)||size<1||size>LIMIT)
    reject(400,'Choose a supported image or PDF up to 10 MB.');
  let prefix;
  try { prefix=decode64(content.replace(/\s/g,'').slice(0,40)); } catch { reject(400,'Invalid upload.'); }
  if(!matchingMagic(path,prefix)) reject(400,'File type does not match its contents.');
}
export function createHandler(config, request=fetch) {
  const {supabaseUrl,publishableKey,ownerId,githubToken}=config;
  async function github(path,method='GET',body) {
    const response=await request('https://api.github.com'+REPO+path,{
      method,redirect:'error',
      headers:{Authorization:'Bearer '+githubToken,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},
      body:body===undefined?undefined:JSON.stringify(body)
    });
    if(!response.ok) {
      if([409,422].includes(response.status))reject(409,'The repository changed or the update was rejected. Reload and try again.');
      reject(502,'GitHub could not complete the save. Check the server credential if the issue persists.');
    }
    return response.json();
  }
  async function head(){return (await github('/git/ref/heads/main')).object.sha;}
  async function load(sha){
    const obj=await github('/contents/docs/portfolio.json?ref='+sha);
    return JSON.parse(new TextDecoder().decode(decode64(obj.content)));
  }
  return async function handler(req) {
    if(req.headers.get('Origin')!==ORIGIN)return json({error:'Forbidden origin.'},403);
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
    if(req.method!=='POST')return json({error:'Method not allowed.'},405);
    try {
      if(!supabaseUrl||!publishableKey||!ownerId||!githubToken)reject(503,'Owner configuration is not ready.');
      const authorization=req.headers.get('Authorization')||'';
      if(!authorization.startsWith('Bearer '))reject(401,'Sign in first.');
      const token=authorization.slice(7);
      // Supabase Auth performs cryptographic token verification before decoded claims are trusted.
      const userResponse=await request(supabaseUrl+'/auth/v1/user',{
        headers:{Authorization:authorization,apikey:publishableKey},redirect:'error'
      });
      if(!userResponse.ok)reject(401,'Your session has expired. Sign in again.');
      const jwt=claims(token);
      if(jwt.iss!==supabaseUrl+'/auth/v1')reject(401,'Invalid token issuer.');
      validateOwner(await userResponse.json(),jwt,ownerId);
      const length=Number(req.headers.get('Content-Length')||0);
      if(length>15*1024*1024)reject(413,'Upload is too large.');
      const raw=await req.text();
      if(raw.length>15*1024*1024)reject(413,'Upload is too large.');
      let payload;
      try{payload=JSON.parse(raw)}catch{reject(400,'Invalid request.')}
      if(!isObject(payload))reject(400,'Invalid request.');
      if(payload.action==='load'){
        const base=await head();
        return json({base,data:await load(base)});
      }
      if(payload.action==='upload'){
        const {path,content}=payload;
        if(typeof content!=='string'||content.length%4!==0||/[^A-Za-z0-9+/=]/.test(content)||/=/.test(content.slice(0,-2)))reject(400,'Invalid upload encoding.');
        const size=content.length/4*3-(content.endsWith('==')?2:content.endsWith('=')?1:0);
        validateBlob(path,content,size);
        const blob=await github('/git/blobs','POST',{encoding:'base64',content});
        return json({sha:blob.sha});
      }
      if(payload.action==='publish'){
        const {base,data,uploads={}}=payload;
        if(typeof base!=='string'||!SHA.test(base)||!isObject(uploads))reject(400,'Invalid save.');
        const text=JSON.stringify(data,null,2)+'\n';
        if(new TextEncoder().encode(text).length>800000)reject(413,'Portfolio text is too large.');
        const keep=mediaPaths(data);
        if(await head()!==base)reject(409,'New changes exist. Reload and sign in before saving.');
        const old=await load(base);
        if(JSON.stringify(data)===JSON.stringify(old))return json({base,unchanged:true,updatedAt:new Date().toISOString()});
        const oldPaths=mediaPaths(old);
        const commit=await github('/git/commits/'+base);
        const tree=[{path:'docs/portfolio.json',mode:'100644',type:'blob',content:text}];
        for(const path of keep){
          if(oldPaths.has(path))continue;
          const sha=uploads[path];
          if(typeof sha!=='string'||!SHA.test(sha))reject(400,'An attachment was not uploaded.');
          const blob=await github('/git/blobs/'+sha);
          if(blob.encoding!=='base64')reject(400,'Invalid attachment.');
          validateBlob(path,blob.content,blob.size);
          tree.push({path:'docs'+path,mode:'100644',type:'blob',sha});
        }
        for(const path of oldPaths)if(!keep.has(path))tree.push({path:'docs'+path,mode:'100644',type:'blob',sha:null});
        const t=await github('/git/trees','POST',{base_tree:commit.tree.sha,tree});
        const c=await github('/git/commits','POST',{message:'Update portfolio content and attachments',parents:[base],tree:t.sha});
        await github('/git/refs/heads/main','PATCH',{sha:c.sha,force:false});
        return json({base:c.sha,updatedAt:new Date().toISOString()});
      }
      return json({error:'Unknown action.'},400);
    } catch(e) {
      return e instanceof Rejection?json({error:e.message},e.status):json({error:'Owner service could not complete the request.'},500);
    }
  };
}
