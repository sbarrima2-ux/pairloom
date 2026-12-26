import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decoder} from './ai.mjs'
const data=JSON.parse(readFileSync(new URL('./weights.json',import.meta.url)))
const model=decoder(data)
const result=model.forward(data.probe)
assert.equal(result.id,data.prediction)
data.attention.forEach((p,i)=>assert.ok(Math.abs(p-result.attention[0].at(-1)[i])<1e-5))
for(const head of result.attention) head.forEach((row,i)=>{
  assert.equal(row.length,i+1)
  assert.ok(Math.abs(row.reduce((x,y)=>x+y)-1)<1e-6)
})
assert.ok(data.loss.at(-1)<data.loss[0])
const ids=model.encode('track mars at ')
for(let i=0;i<16;i++) ids.push(model.forward(ids).id)
console.log(ids.map(i=>model.vocab[i]).join(''))
