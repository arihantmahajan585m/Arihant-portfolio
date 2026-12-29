import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHandler } from '../supabase/functions/portfolio-owner/handler.mjs';

const owner='owner-uuid';
const origin='https://arihantmahajan585m.github.io';
const supabaseUrl='https://testproject.supabase.co';
const head='a'.repeat(40),saved='b'.repeat(40),blobId='c'.repeat(40);
const snapshot=JSON.parse(readFileSync(new URL('../docs/portfolio.json',import.meta.url),'utf8'));
const jwt=(claims={})=>['header',Buffer.from(JSON.stringify({iss:supabaseUrl+'/auth/v1',sub:owner,role:'authenticated',exp:Math.floor(Date.now()/1000)+600,aal:'aal2',amr:[{method:'password'},{method:'totp'}],...claims})).toString('base64url'),'signature'].join('.');
const config={supabaseUrl,publishableKey:'mock-public',ownerId:owner,githubToken:'mock-server-only'};
function request(body, token=jwt(), from=origin){return new Request(origin+'/mfa-test',{method:'POST',headers:{Origin:from,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});}
const validPDF=Buffer.from('%PDF-test example').toString('base64');
function fixture(userId=owner,userValid=true){
 let calls=[],newHead=head,tree;
 const handler=createHandler(config,async (url,options)=>{
  calls.push({url,method:options.method||'GET'});
  if(url.startsWith(supabaseUrl))return userValid?Response.json({id:userId}):new Response('',{status:401});
  assert.equal(options.headers.Authorization,'Bearer mock-server-only');
  let payload;
  if(url.endsWith('/git/ref/heads/main'))payload={object:{sha:newHead}};
  else if(url.includes('/contents/docs/portfolio.json?ref='))payload={content:Buffer.from(JSON.stringify(snapshot)).toString('base64')};
  else if(url.endsWith('/git/commits/'+head))payload={tree:{sha:'existing-tree'}};
  else if(url.endsWith('/git/blobs'))payload={sha:blobId};
  else if(url.endsWith('/git/blobs/'+blobId))payload={encoding:'base64',content:validPDF,size:Buffer.from(validPDF,'base64').length};
  else if(url.endsWith('/git/trees')){tree=JSON.parse(options.body).tree;payload={sha:'new-tree'};}
  else if(url.endsWith('/git/commits'))payload={sha:saved};
  else if(url.endsWith('/git/refs/heads/main')){assert.deepEqual(JSON.parse(options.body),{sha:saved,force:false});newHead=saved;payload={};}
  else throw Error('Unexpected GitHub path '+url);
  return Response.json(payload);
 });
 return {handler,calls,tree:()=>tree};
}
test('Rejects unauthenticated, non-owner, password-only, SMS-only, wrong issuer and incorrect origin before any GitHub call',async()=>{
 for(const [f,token,from,status] of [
  [fixture(owner,false),jwt(),origin,401],
  [fixture('other'),jwt(),origin,403],
  [fixture(),jwt({sub:'other'}),origin,403],
  [fixture(),jwt({aal:'aal1'}),origin,403],
  [fixture(),jwt({amr:[{method:'otp'}]}),origin,403],
  [fixture(),jwt({iss:'https://other.supabase.co/auth/v1'}),origin,401],
  [fixture(),jwt({exp:1}),origin,403],
  [fixture(),jwt(),'https://evil.example',403]
 ]){
  const r=await f.handler(request({action:'load'},token,from));
  assert.equal(r.status,status);
  assert.equal(f.calls.some(c=>c.url.startsWith('https://api.github.com')),false);
 }
});
test('Verified owner can load, upload and commit only approved media and portfolio data',async()=>{
 const f=fixture();
 const loaded=await f.handler(request({action:'load'}));
 assert.equal(loaded.status,200);
 const data=(await loaded.json()).data;
 const path='/api/media/12345678-abcd-1111-2222-123456789abc.pdf';
 const invalid=await f.handler(request({action:'upload',path:'/evil.js',content:validPDF}));
 assert.equal(invalid.status,400);
 const badType=await f.handler(request({action:'upload',path:path.replace('.pdf','.png'),content:validPDF}));
 assert.equal(badType.status,400);
 const uploaded=await f.handler(request({action:'upload',path,content:validPDF}));
 assert.equal(uploaded.status,200);
 data.profile.name='Updated name';data.resume.pdf=path;
 const result=await f.handler(request({action:'publish',base:head,data,uploads:{[path]:blobId}}));
 assert.equal(result.status,200);
 assert.deepEqual(f.tree().map(e=>e.path).sort(),['docs/portfolio.json','docs'+path,...(snapshot.resume.pdf?['docs'+snapshot.resume.pdf]:[])].sort());
 assert.equal((await result.json()).base,saved);
 const stale=await f.handler(request({action:'publish',base:head,data,uploads:{[path]:blobId}}));
 assert.equal(stale.status,409);
});
