import React,{useState} from 'react';
import {ShieldCheck,KeyRound,Smartphone,ArrowLeft} from 'lucide-react';
import {signInPassword,verifyAuthenticator,allowedOrigin,editorURL,backendReady,logout} from './github.js';
export default function SignIn({Modal,close,done}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[factor,setFactor]=useState(null);
 function cancel(){if(busy)return;logout();setFactor(null);close();}
 async function login(e){
  e.preventDefault();if(busy)return;setError('');setBusy(true);
  const form=e.currentTarget;const email=form.elements.email.value.trim(),password=form.elements.password.value;form.elements.password.value='';
  try{setFactor(await signInPassword(email,password));}catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function verify(e){
  e.preventDefault();if(busy)return;setError('');setBusy(true);
  const field=e.currentTarget.elements.code;const code=field.value.trim();field.value='';
  try{const data=await verifyAuthenticator(factor.factorId,code);setFactor(null);done(data);}catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <Modal label="Owner sign in" onClose={cancel}>
 <div className="auth-box" style={{padding:'32px',maxWidth:'520px',margin:'auto'}}>
 <ShieldCheck size={34}/><h2>{factor?(factor.setup?'Set up your authenticator':'Verify your sign-in'):'Owner sign in'}</h2>
 {!allowedOrigin()?<p>Open the <a href={editorURL} target="_blank" rel="noreferrer">official owner editor</a> to sign in securely.</p>:!backendReady?<p className="alert">Owner authentication is not configured yet. Contact the administrator.</p>:!factor?<form onSubmit={login}>
 <p>Sign in with your portfolio owner account.</p>
 <label className="field"><span>Email</span><input type="email" name="email" required autoComplete="username"/></label>
 <label className="field"><span>Password</span><input type="password" name="password" required autoComplete="current-password"/></label>
 {error&&<p role="alert" className="alert">{error}</p>}
 <button className="button primary" disabled={busy}><KeyRound size={16}/>{busy?'Signing in…':'Continue'}</button>
 </form>:<form onSubmit={verify} autoComplete="off">
 {factor.setup?<><p>Scan this QR code with Google Authenticator, Microsoft Authenticator or another TOTP app. Keep the QR and setup key private.</p>
 <img alt="Authenticator setup QR code" src={factor.qr} style={{display:'block',width:'200px',height:'200px',background:'#fff',margin:'20px auto'}}/>
 <details className="help"><summary>Enter setup key manually</summary><code style={{overflowWrap:'anywhere'}}>{factor.secret}</code></details></>:<p>Enter the current six-digit code from your authenticator app.</p>}
 <label className="field"><span>Authentication code</span><input name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required placeholder="000000"/></label>
 {error&&<p role="alert" className="alert">{error}</p>}
 <button className="button primary" disabled={busy}><Smartphone size={16}/>{busy?'Verifying…':'Verify and open editor'}</button>
 <button type="button" className="button secondary" disabled={busy} onClick={()=>{logout();setFactor(null);setError('');}}><ArrowLeft size={16}/>Back</button>
 </form>}
 </div></Modal>;
}
