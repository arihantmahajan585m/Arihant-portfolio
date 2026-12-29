export function certificateError(c){
 if(!c||typeof c.id!=='string'||!c.id||typeof c.title!=='string'||!c.title.trim())return 'Enter a certificate title.'
 if(['issuer','issued','link','file'].some(key=>c[key]!=null&&typeof c[key]!=='string'))return 'Invalid certificate details.'
 if(c.issued&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.issued))return 'Choose a valid issue month and year.'
 if(c.file&&!/^\/api\/media\/[a-f0-9-]+\.(png|jpg|gif|webp|avif|pdf)$/.test(c.file))return 'Choose a certificate image or PDF.'
 if(c.link){
  try{
   const url=new URL(c.link)
   if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error()
  }catch{return 'Enter a verification link starting with https:// or remove the link.'}
 }
 if(!c.file&&!c.link)return 'Upload a certificate or enter its verification link.'
 return ''
}
export function issuedLabel(month){
 if(!month)return ''
 return new Date(month+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'})
}
