const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert')
const url=require('url').pathToFileURL(path.resolve('dist/NOIR-CHESS.html')).href
const {Chess}=require('chess.js')
const logic=require('esbuild').buildSync({entryPoints:['logic.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text
const lib={exports:{}}
new Function('module','require',logic)(lib,require)
for(let l of [...lib.exports.lessons,...require('./puzzles.json')]){
 let c=new Chess(l.fen);assert(c.moves({verbose:true}).some(m=>m.lan===l.goal),l.title||l.fen)
 if(!l.title)assert.equal(c.moves().filter(x=>x.endsWith('#')).length,1)
}
console.log('drills OK')
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1366,height:768}})
page.setDefaultTimeout(9000)
page.on('console',m=>console.log(m.text().slice(0,160)))
page.on('pageerror',e=>console.log('ERROR',e.stack))
page.on('worker',()=>console.log('worker'))
const click=n=>page.getByRole('button',{name:n,exact:true}).first().click()
const shot=async n=>{await page.waitForTimeout(400);await page.screenshot({path:n+'.jpg',quality:82,fullPage:true})}
const sq=s=>page.locator('[data-square="'+s+'"]')
await page.goto(url);await shot('home')
await click('設定');await click('ピアノ');await click('ジャズ');await click('アンビエント');await click('閉じる')
await click('対局する');await click('3');await click('対局を始める')
await sq('e2').click();await shot('board')
await click('ヒント');await page.waitForSelector('.target');console.log('hint OK',await page.locator('.coach').innerText())
await page.locator('.picked').click();await sq('g1').dragTo(sq('f3'));await page.waitForTimeout(1800);await shot('after')
console.log(await page.locator('.book').innerText())
await click('ホーム');await page.setViewportSize({width:390,height:844});await shot('mobresume')
await page.reload();await click('続きから');await shot('mobgame')
await click('一手戻す');await sq('e2').click();await shot('mobile')
await sq('e4').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('noir.chess.local.1')).game.moves.length===2);await click('投了');await click('投了して振り返る')
await page.waitForTimeout(1200);await shot('review');await click('ホーム');await shot('mobhome')
await click('チェスを学ぶ');await page.locator('.row').first().click()
await sq('g6').click();await sq('g7').click();await click('次の課題へ')
await click('ホーム');await click('デイリーパズル');await click('ヒント')
const to=await page.locator('.target').getAttribute('data-square');await sq(to).click();await shot('solved')
const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('noir.chess.local.1')))
assert.equal(saved.track,3);assert.equal(saved.days.length,1);assert.equal(saved.log[0].moves.length,2);assert.equal(saved.done[0],0)
console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

