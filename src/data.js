import {displayFile} from './github.js'
export const initial={profile:{name:'',role:''},projects:[],domains:[],resume:{}}
export const colors=['#0465d8','#6f45cf','#007b80','#bd4b10','#4060d5','#eab6ff'];
export function safeLink(s){try{const u=new URL(s,location.origin);return (u.protocol==='https:'||u.protocol==='http:')?u.href:'#'}catch{return '#'}}
export function assetLink(s){if(!s||typeof s!=='string')return '';if(/^\/api\/media\/[a-f0-9-]+(?:\.[a-z0-9]+)?$/.test(s))return displayFile(s);try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}

export const artFor=p=>assetLink(p.thumbnail)||assetLink(p.images?.[0])||import.meta.env.BASE_URL+'art/'+(p.id==='trading'?'trading':p.visual||'network')+'.webp'
