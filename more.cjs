const s=require('fs').readFileSync('test.cjs','utf8')
eval(s.slice(0,s.indexOf("await click('対局する")).replace('viewport:{width:1366,height:768}', 'hasTouch:true,viewport:{width:390,height:844}')+`
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('noir.chess.local.1')))
await click('対局する');await click('5');await click('黒・後手');await click('5分');await click('対局を始める')
await page.waitForSelector('.book .current',{timeout:16000});console.log('L5', (await save()).game)
await sq('d7').tap();await sq('d5').tap()
if(await page.getByText('そのまま指す').count()){console.log('coach warning');await click('そのまま指す')}
await page.waitForFunction(()=>JSON.parse(localStorage.getItem('noir.chess.local.1')).game.moves.length===3,null,{timeout:13000})
await click('ホーム');await shot('resume2')
await click('チェスを学ぶ')
for(let i of [9,10,11,12]){
 await page.locator('.row').nth(i).click();const goal=lib.exports.lessons[i].goal
 await sq(goal.slice(0,2)).tap();await sq(goal.slice(2,4)).tap()
 if(i===11){await shot('prom');console.log(await page.locator('body').innerText());await page.locator('.dialog .wide').filter({hasText:'クイーン'}).click()}
 await page.getByText(/正解です/).waitFor()
 await click('課題一覧')
}
await click('閉じる');await click('ホーム');await click('コレクション')
await page.getByText('月光').click();await click('閉じる')
console.log('done',(await save()).done,'theme',(await save()).theme)
await page.evaluate(()=>{let d=JSON.parse(localStorage.getItem('noir.chess.local.1'));Object.assign(d.game,{side:'b',moves:['f2f3','e7e5','g2g4']});localStorage.setItem('noir.chess.local.1',JSON.stringify(d))})
await page.reload();await click('続きから');await sq('d8').tap();await sq('h4').tap()
await page.getByText(/勝利.*チェックメイト/).first().waitFor()
await page.getByText(/簡易分析/).waitFor({timeout:20000})
await shot('mate')
await click('前の手');await click('ホーム');await click('実績');await shot('badges');await click('閉じる');await shot('home2')
await page.setViewportSize({width:1366,height:768});await click('対局する');await click('白・先手');await click('1');await click('対局を始める')
await sq('e2').tap();await shot('board2')
console.log('OK')
`+s.slice(s.indexOf('}finally')))
