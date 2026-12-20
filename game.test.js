import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,record,stats} from './progress.js'
import {tripProblem} from './exercises.js'

test('each task has three distinct legal choices and one solution',()=>{
 for(let i=0;i<5000;i++){
  const p=tripProblem({mode:1,solved:i},{level:i%8,review:[]})
  const {kind,divisor:d,q,total,other}=p
  assert.equal(new Set(p.options).size,3)
  assert.ok(p.options.includes(p.answer))
  assert.ok(p.options.every(n=>n>=0&&(!p.remainder||n<d)))
  assert.equal(p.answer,({multiply:d*q,divide:q,rest:total%d,divisor:d,dividend:total,factor:q,compare:1+Math.sign(q-other),repair:q})[kind])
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
 assert.equal(Object.keys(stats.ratings).length,10)
 assert.ok(stats.skills.divide.level>0)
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
test('numeric rank is balanced for each format',()=>{
 for(let solved=0;solved<8;solved++){
  const ranks=[0,0,0]
  for(let i=0;i<3000;i++){
   const p=tripProblem({mode:1,solved},{review:[]})
   ranks[p.options.sort((a,b)=>a-b).indexOf(p.answer)]++
  }
  assert.ok(ranks.every(n=>n>820&&n<1180),String(ranks))
 }
})
test('unresolved errors count once and survive selecting a review',()=>{
 const run=begin(3,8)
 const p=run.problem
 const before=stats.attempts
 for(const n of p.options)if(n!==p.answer)record(run,n)
 assert.equal(stats.attempts,before+1)
 const entry=stats.review.find(x=>x.key===p.key)
 entry.due=0
 stats.recent=[]
 const review=begin(3,8)
 assert.equal(review.problem.key,p.key)
 assert.ok(stats.review.includes(entry))
 record(review,p.answer)
 assert.ok(entry.due>Date.now())
})
test('a replay improves best rating without moving the campaign',()=>{
 const original=stats.campaign
 const run=begin(0,0,1)
 stats.ratings[1]=1
 record(run,run.problem.answer)
 record(run,run.problem.answer)
 assert.equal(stats.ratings[1],3)
 assert.ok(run.done)
 assert.equal(stats.campaign,original)
})
test('repeat practice avoids last three questions',()=>{
 const run=begin(3,5)
 const recent=[]
 for(let i=0;i<100;i++){
  const p=run.problem
  assert.ok(!recent.includes(p.prompt))
  recent.push(p.prompt)
  if(recent.length>3)recent.shift()
  record(run,p.answer)
 }
})

import {transfers} from './trajectory.js'
test('orbital legs conserve angular momentum at the two apsides',()=>{
 assert.equal(transfers.length,10)
 for(const {points,days,focus} of transfers){
  const first=points[0],last=points.at(-1)
  assert.ok(days>0)
  assert.ok(Math.abs((focus-first.x)*first.speed-(last.x-focus)*last.speed)<1e-6)
  assert.ok(points.every((p,i)=>p.speed>0&&(!i||p.x>points[i-1].x)))
 }
 assert.ok(Math.abs(transfers.at(-1).days-4.98)<.01)
})
