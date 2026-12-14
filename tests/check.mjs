// 从离线页面读取实际计算和绘图代码。只依赖 Node 标准库。
import { readFileSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Script, runInNewContext } from 'node:vm'

const path = file => new URL('../'+file, import.meta.url)
const read = file => readFileSync(path(file), 'utf8')
const asset = 'skills/teaching/assets/'
const page = read(asset+'index.html')
const scripts = Object.fromEntries(Array.from(page.matchAll(/<script id="(\w+)">([\s\S]*?)<\/script>/g), m=>[m[1],m[2]]))
for (const src of Object.values(scripts)) new Script(src)
const {known,query,estimate,options,modes,architecture,plot,explain}=runInNewContext(
 [scripts.model,scripts.figures,scripts.lesson,'({known,query,estimate,options,modes,architecture,plot,explain})'].join('\n'),
 {document:{getElementById:()=>null}}
)
const close = (x,y) => assert.ok(Math.abs(x-y) < 1e-10, x+' 与 '+y+' 不一致')
const initial = estimate(query.x,.6)
const figure = architecture(initial)+'\n'
if(process.argv.includes('--render')) writeFileSync(path(asset+'kernel.svg'),figure)

test('核对原始记录、标量读出及真值隔离',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(known)),[{id:1,x:1.4,y:.2},{id:54,x:4,y:1.3},{id:102,x:5.1,y:1.9}])
 assert.equal(query.id,51)
 assert.equal(query.x,4.7)
 assert.equal('y' in query,false)
 assert.equal(initial.y.toFixed(6),'1.667571')
 const fixedWidth=known.map(r=>({...r,y:12}))
 const constant=estimate(query.x,.6,fixedWidth)
 close(constant.y,12)
 assert.deepEqual(initial.w,constant.w)
 assert.ok(!plot(initial,false,false).includes('实测'))
 assert.ok(plot(initial,true,false).includes('实测 1.4'))
})
test('在所有带宽上独立核算权重、单位归一和四舍五入前的预测',()=>{
 for(let i=4;i<=60;i++){
  const h=i/20
  const m=estimate(4.7,h)
  const raw=[3.3,.7,.4].map(d=>Math.exp(-d*d/(2*h*h)))
  const sum=raw[0]+raw[1]+raw[2]
  close(m.w.reduce((a,b)=>a+b),1)
  m.w.forEach((a,j)=>close(a,raw[j]/sum))
  close(m.y,(raw[0]*.2+raw[1]*1.3+raw[2]*1.9)/sum)
  assert.ok(.2<=m.y && m.y<=1.9 && m.w[2]>m.w[1] && m.w[1]>m.w[0])
  for(const out of [architecture(m),plot(m,false,true),...modes.map((_,j)=>explain(m,j))]){
   assert.doesNotMatch(out,/NaN|Infinity|undefined/)
  }
 }
 close(estimate(4.7,.0001).y,1.9)
 close(estimate(4.7,1e8).y,3.4/3)
 for (const h of [0,-1,Infinity,NaN]) assert.throws(()=>estimate(4.7,h))
})
test('示例与网页补全共享六项顺序，歧义和非指令输入各自处理',()=>{
 const script=read('extras/chatgpt-completion/completion.js')
 new Script(script)
 const start=script.indexOf('const modes')
 const end=script.indexOf('const readPrefix')
 const match=runInNewContext(script.slice(start,end)+'\nchoices')
 const keys=xs=>Array.from(xs,x=>x[0])
 const all=['overview','zoom','trace','draw','derive','evolve']
 assert.deepEqual(keys(modes),all)
 for(const input of ['/teaching','/TEACHING ','/teaching d','/teaching z','/teaching tr','/teaching o','/teaching e','/teaching der']){
   const want=all.filter(x=>x.startsWith(input.toLowerCase().slice(9).trim()))
   assert.deepEqual(keys(options(input)),want)
   assert.deepEqual(keys(match(input)),want)
 }
 assert.deepEqual(keys(options('推公式')),['derive'])
 assert.deepEqual(keys(options('3')),['trace'])
 for (const input of ['','普通问题','/teach','请解释 /teaching','/teaching trace 主题','/teaching draw + derive','/teachingxxx']) assert.equal(match(input).length,0)
})
test('静态 SVG 与交互基线一致，页面无需在线脚本',()=>{
 assert.equal(read(asset+'kernel.svg').replaceAll('\r',''),figure)
 assert.doesNotMatch(page,/<script[^>]*src=|<link[^>]*stylesheet|fetch\(/i)
 assert.match(figure,/viewBox="0 0 1120 630"/)
})
