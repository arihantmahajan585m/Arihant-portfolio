// No credentials are bundled or persisted. Only the published origin can open an editing session.
const owner='arihantmahajan585m',repository='Arihant-portfolio'
const repo='/repos/'+owner+'/'+repository
const amplifyOrigin=import.meta.env?.VITE_AMPLIFY_ORIGIN||''
const githubOrigin='https://arihantmahajan585m.github.io'
export const editorOrigin=amplifyOrigin||githubOrigin
export const editorURL=editorOrigin+(amplifyOrigin?'/':'/Arihant-portfolio/')+'#settings'
export const allowedOrigin=()=>window.top===window.self&&((!!amplifyOrigin&&location.origin===amplifyOrigin&&location.pathname==='/')||(!amplifyOrigin&&location.origin===githubOrigin&&location.pathname.startsWith('/Arihant-portfolio/')))
const mediaKey=/^\/api\/media\/[a-f0-9-]+\.(?:png|jpg|webp|gif|avif|pdf)$/
let access='',base='',previous=null
const files=new Map()
let idle
export function displayFile(key){return files.get(key)?.preview||'.'+key}
const resetIdle=()=>{clearTimeout(idle);idle=setTimeout(()=>{access='';base='';previous=null},30*60*1000)}
export function logout(){
 access='';base='';previous=null;clearTimeout(idle)
 for(const item of files.values())URL.revokeObjectURL(item.preview)
 files.clear()
}
export function references(data){
 return new Set([data.profile.photo,data.profile.heroImage,data.resume.pdf,...data.projects.flatMap(p=>[p.thumbnail,...(p.images||[])])].filter(s=>typeof s==='string'&&mediaKey.test(s)))
}
async function api(path,method='GET',data){
 if(!access||!allowedOrigin())throw Error('Sign in again to save. Keep a copy of your draft first.')
 resetIdle()
 const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+access}
 if(data)headers['Content-Type']='application/json'
 const result=await fetch('https://api.github.com'+path,{method,headers,body:data?JSON.stringify(data):undefined,mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'})
 if(!result.ok){
  if(result.status===401)throw Error('The GitHub token is invalid or expired.')
  if(result.status===409||result.status===422)throw Error('GitHub could not apply this change. Check for newer commits before retrying.')
  if(result.status===403||result.status===404)throw Error('GitHub denied access. Check that the token has Contents read and write for Arihant-portfolio.')
  throw Error('GitHub returned '+result.status+'. Please try again.')
 }
 return result.json()
}
async function currentHead(){return (await api(repo+'/git/ref/heads/main')).object.sha}
function decode(value){return new TextDecoder().decode(Uint8Array.from(atob(value.replace(/\s/g,'')),c=>c.charCodeAt(0)))}
function encode(bytes){let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(str)}
export async function signIn(token){
 logout()
 if(!allowedOrigin())throw Error('Open your official portfolio site in its own tab to edit.')
 if(!token.startsWith('github_pat_'))throw Error('Use a fine-grained GitHub token for this repository only.')
 access=token
 try{
  const user=await api('/user')
  if(user.login.toLowerCase()!==owner||user.id!==197654796)throw Error('Only the repository owner can edit this portfolio.')
  const meta=await api(repo)
  if(!meta.permissions?.push)throw Error('This account does not have permission to update the repository.')
  base=await currentHead()
  const current=await api(repo+'/contents/docs/portfolio.json?ref='+base)
  const data=JSON.parse(decode(current.content))
  previous=structuredClone(data)
  return data
 }catch(e){logout();throw e}
}
const extensions={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','application/pdf':'pdf'}
export async function stageFile(file){
 if(!access)throw Error('Sign in to use the editor.')
 const ext=extensions[file.type]
 if(!ext||!file.size||file.size>10*1024*1024)throw Error('Choose a PDF or supported image up to 10 MB.')
 const key='/api/media/'+crypto.randomUUID()+'.'+ext
 files.set(key,{file,preview:URL.createObjectURL(file),sha:null})
 return {url:key,name:file.name}
}
export function discardFiles(keep){
 const selected=references(keep)
 for(const [key,item] of files)if(!selected.has(key)){URL.revokeObjectURL(item.preview);files.delete(key)}
}
export async function publish(data){
 if(!access||!previous)throw Error('Owner session expired. Sign in again.')
 if(JSON.stringify(data)===JSON.stringify(previous))return {updatedAt:new Date().toISOString(),unchanged:true}
 const text=JSON.stringify(data,null,2)+'\n'
 if(new TextEncoder().encode(text).length>800000)throw Error('The portfolio text is too large. Shorten project descriptions and use uploaded images.')
 const head=await currentHead()
 if(head!==base)throw Error('This repository changed since you signed in. Reload and sign in again to avoid overwriting newer edits.')
 const commit=await api(repo+'/git/commits/'+head)
 const tree=[{path:'docs/portfolio.json',mode:'100644',type:'blob',content:text}]
 const keep=references(data),old=references(previous)
 for(const url of keep){
  if(old.has(url))continue
  const item=files.get(url)
  if(!item)throw Error('One attachment is missing. Upload it again.')
  if(!item.sha){
   const blob=await api(repo+'/git/blobs','POST',{encoding:'base64',content:encode(new Uint8Array(await item.file.arrayBuffer()))})
   item.sha=blob.sha
  }
  tree.push({path:'docs'+url,mode:'100644',type:'blob',sha:item.sha})
 }
 for(const url of old)if(!keep.has(url))tree.push({path:'docs'+url,mode:'100644',type:'blob',sha:null})
 const t=await api(repo+'/git/trees','POST',{base_tree:commit.tree.sha,tree})
 const c=await api(repo+'/git/commits','POST',{message:'Update portfolio content and attachments',parents:[head],tree:t.sha})
 await api(repo+'/git/refs/heads/main','PATCH',{sha:c.sha,force:false})
 base=c.sha;previous=structuredClone(data);discardFiles(data)
 return {updatedAt:new Date().toISOString()}
}
