const fs=require('fs'),assert=require('assert')
global.window={}
const data=JSON.parse(fs.readFileSync('dist/sample.json'))
eval(fs.readFileSync('dist/lab.js','utf8')+`
;(async()=>{
for(const [k,w,n] of [[1,60,9],[2,60,11],[3,90,11]]){
const r=await benchmark({...data,k,weight:w})
console.log(k,r.runs.map(x=>[x.recall,x.mrr,x.f1]))
assert.equal(r.runs[1].recall,n/12)
}
assert.equal(fscore('red red blue','red'),.5)
assert.ok(flag('30 days',['40 days'],1))
const drafts=await fromDocument({filename:'demo.txt',file:btoa('Delivery takes two days. Refunds take ten days.'),count:2})
assert.equal(drafts.cases.length,2)
})()`)
