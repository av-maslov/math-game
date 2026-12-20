import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,record,stats} from './progress.js'
import {tripProblem} from './exercises.js'

test('each task has three distinct legal choices and one solution',()=>{
 for(let i=0;i<5000;i++){
  const p=tripProblem({mode:1,solved:i},{level:i%8,review:[]})
  const [x,op,y]=p.prompt.split(' ')
  assert.equal(new Set(p.options).size,3)
  assert.ok(p.options.includes(p.answer))
  assert.ok(p.options.every(n=>n>=0&&(!p.remainder||n<+y)))
  assert.equal(p.answer,op==='×'?x*y:p.remainder?x%y:x/y)
 }
})
test('unlock stays in orbit, boss needs three hits',()=>{
 const run=begin(0)
 const solve=()=>record(run,run.problem.answer)
 for(let i=0;i<10;i++){
  solve()
  assert.equal(run.planet,i)
  if((i+1)%3===0){solve();solve();assert.equal(run.planet,i)}
  solve()
  assert.equal(run.planet,i+1)
 }
 assert.equal(run.solved,26)
 assert.ok(run.done)
 assert.equal(stats.level,7)
})
test('survival, targeted training and daily completion',()=>{
 const run=begin(1)
 for(let i=0;i<3;i++){
  record(run,run.problem.options.find(n=>n!==run.problem.answer))
  if(i<2)record(run,run.problem.answer)
 }
 assert.ok(run.done)
 const practice=begin(3,12)
 for(let i=0;i<20;i++){
  assert.match(practice.problem.prompt,/^12 × /)
  record(practice,practice.problem.answer)
 }
 const daily=begin(4)
 for(let i=0;i<10;i++)record(daily,daily.problem.answer)
 assert.ok(begin(4).done)
})
