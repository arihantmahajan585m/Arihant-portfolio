import test from 'node:test'
import assert from 'node:assert/strict'
import {certificateError,issuedLabel} from '../src/certificates.js'
test('Certificate validation accepts link-only and file-only entries',()=>{
 const c={title:'Award',id:'1',issued:'2026-04'}
 assert.equal(issuedLabel(c.issued),'Apr 2026')
 assert.equal(certificateError({...c,link:'https://example.org/verify'}),'')
 assert.equal(certificateError({...c,file:'/api/media/abcd-123.pdf'}),'')
 assert.equal(certificateError({...c,file:'/api/media/123.webp'}),'')
 for(const fields of [{},{file:'invalid'},{link:'javascript:void(0)'},{link:'https://example.org',title:' '}])assert.ok(certificateError({...c,...fields}))
})
