import test from 'node:test'
import assert from 'node:assert/strict'
import {artFor} from '../src/data.js'

test('Gallery uploads and removals leave default project artwork alone',()=>{
 const p={id:'demo',visual:'forecast',thumbnail:'',images:[]}
 const original=artFor(p)
 assert.equal(original,'./art/forecast.webp')
 p.images.push('/api/media/abcd.jpg','https://example.com/gallery.png')
 assert.equal(artFor(p),original)
 p.images.shift()
 assert.equal(artFor(p),original)
 assert.equal(artFor({...p,id:'trading'}),'./art/trading.webp')
 assert.equal(artFor({images:p.images}),'./art/network.webp')
})

test('Only explicit thumbnail selection or reset changes the cover',()=>{
 const p={visual:'memory',thumbnail:'/api/media/1234.webp',images:[]}
 p.images.push('https://example.com/gallery.png')
 assert.equal(artFor(p),'./api/media/1234.webp')
 p.thumbnail=p.images[0]
 p.images.length=0
 assert.equal(artFor(p),'https://example.com/gallery.png')
 p.images.push('/api/media/5678.webp')
 p.thumbnail=''
 assert.equal(artFor(p),'./art/memory.webp')
})
