import {stageFile,publish} from './github.js'
export async function readPortfolio(){
 const r=await fetch('./portfolio.json',{cache:'no-store'})
 if(!r.ok)throw Error('Unable to read the portfolio.')
 return {content:await r.json(),editable:false}
}
export const sendFile=stageFile
export const savePortfolio=publish
