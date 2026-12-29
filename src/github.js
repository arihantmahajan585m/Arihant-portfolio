// The portfolio only receives short-lived Supabase owner sessions, never GitHub credentials.
const url=(import.meta.env?.VITE_SUPABASE_URL||'').replace(/\/$/,'');
const key=import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY||'';
export const editorOrigin='https://arihantmahajan585m.github.io';
export const editorURL=editorOrigin+'/Arihant-portfolio/#settings';
export const allowedOrigin=()=>window.top===window.self&&location.origin===editorOrigin&&location.pathname==='/Arihant-portfolio/';
const configured=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)&&!!key;
export const backendReady=configured;
let client=null,base='',previous=null,access='',idle;
const files=new Map();
const mediaKey=/^\/api\/media\/[a-f0-9-]+\.(?:png|jpg|webp|gif|avif|pdf)$/;
const extensions={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','application/pdf':'pdf'};
async function auth(){
  if(!allowedOrigin())throw Error('Open the official portfolio site in its own tab.');
  if(!configured)throw Error('The owner login has not been configured yet.');
  if(!client){const {createClient}=await import('@supabase/supabase-js');client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}); }
  return client.auth;
}
function clearDraft(){access='';base='';previous=null;clearTimeout(idle);for(const item of files.values())URL.revokeObjectURL(item.preview);files.clear();}
export function logout(){clearDraft();if(client){const old=client;client=null;void old.auth.signOut({scope:'local'}).catch(()=>{});}}
const resetIdle=()=>{clearTimeout(idle);idle=setTimeout(logout,30*60*1000)};
export const displayFile=path=>files.get(path)?.preview||'.'+path;
export const references=data=>new Set([data.profile.photo,data.profile.heroImage,data.resume.pdf,...data.projects.flatMap(p=>[p.thumbnail,...(p.images||[])])].filter(s=>typeof s==='string'&&mediaKey.test(s)));
function encode(bytes){let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(str);}
async function gateway(body){
  if(!access||!allowedOrigin())throw Error('Owner session expired. Sign in again.');
  const r=await fetch(url+'/functions/v1/portfolio-owner',{method:'POST',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
    headers:{Authorization:'Bearer '+access,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const payload=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(payload.error||'Owner service unavailable. Try signing in again.');
  resetIdle();
  return payload;
}
export async function signInPassword(email,password){
  logout();
  const a=await auth();
  const login=await a.signInWithPassword({email,password});
  if(login.error)throw Error('Sign-in failed. Check your email and password.');
  const {data,error}=await a.mfa.listFactors();
  if(error){logout();throw Error('Unable to check authenticator. Try again.');}
  const verified=data.totp?.find(f=>f.status==='verified');
  if(verified)return {factorId:verified.id,setup:false};
  // First-time enrollment is allowed only after a valid password login; the
  // backend still rejects every request unless it has verified AAL2 and owner UUID.
  for(const factor of data.all||[])if(factor.factor_type==='totp'&&factor.status==='unverified'){
    const result=await a.mfa.unenroll({factorId:factor.id});
    if(result.error){logout();throw Error('Unable to restart authenticator setup. Sign in again.');}
  }
  const enrolled=await a.mfa.enroll({factorType:'totp',friendlyName:'Arihant Portfolio'});
  if(enrolled.error){logout();throw Error('Unable to set up authenticator. Try again.');}
  return {factorId:enrolled.data.id,setup:true,qr:enrolled.data.totp.qr_code,secret:enrolled.data.totp.secret};
}
export async function verifyAuthenticator(factorId,code){
  const a=await auth();
  if(!/^\d{6}$/.test(code))throw Error('Enter the six-digit authenticator code.');
  const checked=await a.mfa.challengeAndVerify({factorId,code});
  if(checked.error)throw Error('The code is invalid or expired. Try the current code.');
  const session=await a.getSession();
  if(session.error||!session.data.session?.access_token)throw Error('Unable to start owner session.');
  access=session.data.session.access_token;
  try{
    const result=await gateway({action:'load'});
    base=result.base;previous=structuredClone(result.data);return result.data;
  }catch(e){logout();throw e;}
}
export async function stageFile(file){
  if(!access)throw Error('Sign in to use the editor.');
  const ext=extensions[file.type];
  if(!ext||!file.size||file.size>10*1024*1024)throw Error('Choose a PDF or supported image up to 10 MB.');
  const path='/api/media/'+crypto.randomUUID()+'.'+ext;
  files.set(path,{file,preview:URL.createObjectURL(file),sha:null});
  return {url:path,name:file.name};
}
export function discardFiles(keep){
  const selected=references(keep);
  for(const [path,item] of files)if(!selected.has(path)){URL.revokeObjectURL(item.preview);files.delete(path);}
}
export async function publish(data){
  if(!access||!previous)throw Error('Owner session expired. Sign in again.');
  if(JSON.stringify(data)===JSON.stringify(previous))return {updatedAt:new Date().toISOString(),unchanged:true};
  const old=references(previous),uploads={};
  for(const path of references(data)){
    if(old.has(path))continue;
    const item=files.get(path);
    if(!item)throw Error('An attachment is missing. Upload it again.');
    if(!item.sha){const blob=await gateway({action:'upload',path,content:encode(new Uint8Array(await item.file.arrayBuffer()))});item.sha=blob.sha;}
    uploads[path]=item.sha;
  }
  const result=await gateway({action:'publish',base,data,uploads});
  base=result.base;previous=structuredClone(data);discardFiles(data);
  return result;
}
