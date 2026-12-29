import React,{useState} from 'react'
import {Github,KeyRound,ExternalLink} from 'lucide-react'
import {signIn,allowedOrigin,editorURL} from './github.js'
const createURL='https://github.com/settings/personal-access-tokens/new?name=Arihant+portfolio+editor&description=Publish+portfolio+content&target_name=arihantmahajan585m&expires_in=7&contents=write'
export default function SignIn({Modal,close,done}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 async function login(e){
  e.preventDefault()
  if(busy)return
  setError('');setBusy(true)
  const field=e.currentTarget.elements.accessKeyField
  const value=field.value.trim();field.value=''
  try{const data=await signIn(value);done(data)}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <Modal label="Owner sign in" onClose={()=>!busy&&close()}>
 <div className="auth-box"><Github size={33}/><h2>Owner sign in</h2>
 {allowedOrigin()?<>
 <p>Sign in as <strong>arihantmahajan585m</strong> to edit this portfolio.</p>
 <ol><li><a className="text-btn" href={createURL} target="_blank" rel="noreferrer">Create a fine-grained token on GitHub <ExternalLink size={14}/></a></li>
 <li>Choose <strong>Only select repositories</strong> and select <strong>Arihant-portfolio</strong>.</li>
 <li>Check that <strong>Contents</strong> has read and write access. Generate the token and paste it here.</li></ol>
 <form onSubmit={login} autoComplete="off"><label className="field"><span>Repository token</span><input type="password" required name="accessKeyField" spellCheck="false" autoCapitalize="none" autoComplete="off" placeholder="github_pat_…"/></label>
 <p className="help">Sent only to GitHub. This tab keeps the token in memory until you sign out, reload or stop using the GitHub API for 30 minutes.</p>
 {error&&<p className="alert" role="alert">{error}</p>}
 <button className="button primary" disabled={busy}><KeyRound size={16}/>{busy?'Verifying…':'Open editor'}</button></form>
 </>:<p>Use the <a className="text-btn" href={editorURL} target="_blank" rel="noreferrer">official portfolio site</a> to edit securely.</p>}
 </div></Modal>
}
