import { Chess, type Move, type Square, type Color } from 'chess.js'
export const names={p:'ポーン',b:'ビショップ',r:'ルーク',n:'ナイト',q:'クイーン',k:'キング'}
export const val={p:1,n:3,b:3,r:5,q:9,k:100}
export function play(c:Chess,s:string){return c.move({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]})}
export function replay(moves:string[],start?:string){const c=new Chess(start);moves.forEach(m=>play(c,m));return c}
export function endReason(c:Chess){
 return c.isCheckmate()?'チェックメイト':c.isStalemate()?'ステイルメイト':c.isThreefoldRepetition()?'同じ局面が3回出現':c.isInsufficientMaterial()?'駒不足':c.isDraw()?'50手ルール':''
}
export const opposite=(side:Color):Color=>side==='w'?'b':'w'
export function risk(m:Move){
 const next=new Chess(m.after)
 if(next.isGameOver()||m.piece==='k')return ''
 const hit=next.moves({verbose:true}).filter(r=>r.to===m.to&&r.captured).sort((a,b)=>val[a.piece]-val[b.piece])[0]
 if(!hit)return ''
 const defended=next.isAttacked(m.to,m.color)
 if((m.captured?val[m.captured]:0)+(defended?val[hit.piece]:0)>=val[m.promotion||m.piece])return ''
 return '相手の'+names[hit.piece]+'に'+names[m.promotion||m.piece]+'を取られるおそれがあります。'
}
export function explain(m:Move){
 const intro=names[m.piece]+'を '+m.from+' から '+m.to+' へ。'
 return intro+(m.san.endsWith('#')?'これでチェックメイトです。':m.san.endsWith('+')?'相手のキングに王手をかけます。':m.isKingsideCastle()||m.isQueensideCastle()?'キングを端に逃がし、ルークも使いやすくします。':m.promotion?'ポーンを'+names[m.promotion]+'に昇格できます。':m.captured?'相手の'+names[m.captured]+'を取れます。':new Chess(m.before).inCheck()?'王手を解消できます。':/^[de][45]$/.test(m.to)?'中央を押さえて、味方の駒が動く場所を作ります。':/[18]/.test(m.from[1])&&'nb'.includes(m.piece)?'後ろの列から駒を出して攻めに備えます。':coverage(m))
}
function coverage(m:Move){
 const c=new Chess(m.after), attacks=c.board().flat().filter(p=>p&&p.color!==m.color&&c.attackers(p.square,m.color).includes(m.to)).sort((a,b)=>val[b!.type]-val[a!.type])
 if(attacks[0])return attacks[0].square+' の'+names[attacks[0].type]+'を狙えます。'
 const guard=c.board().flat().find(p=>p&&p.color===m.color&&c.attackers(p.square,m.color).includes(m.to))
 return guard?guard.square+' の'+names[guard.type]+'を守る形になります。':'この局面でエンジンが選んだ候補手です。'
}
export const help={
 p:'前に1マス。初めて動くときは、前が空いていれば2マス進めます。取るときは斜め前です。',
 n:'縦に2マスと横に1マス、またはその逆です。ほかの駒を飛び越えます。',
 b:'斜めに何マスでも進めます。ほかの駒は飛び越えられません。',
 r:'縦か横に何マスでも進めます。ほかの駒は飛び越えられません。',
 q:'縦・横・斜めに何マスでも進める強力な駒です。',
 k:'全方向に1マス動けます。相手の攻撃が届く場所へは進めません。'
}
export type Drill={title:string,fen:string,text:string,goal:string}
const pos=(title:string,fen:string,text:string,goal:string):Drill=>({title,fen:fen+' w '+(title==='キャスリング'?'K -':title==='アンパッサン'?'- d6':'- -')+' 0 1',text,goal})
export const lessons=[
 pos('勝つには？','7k/8/5KQ1/8/8/8/8/8','相手のキングを攻めて、逃げ道をなくせば勝ちです。白い王冠のクイーンを1マス上に動かしてみましょう。','g6g7'),
 pos('ポーン','4k3/8/8/8/8/8/4P3/4K3',help.p+' 2マス進めてみましょう。','e2e4'),
 pos('ルーク','4k3/8/8/8/8/8/8/R3K3',help.r+' 左端の塔を一番上まで動かします。','a1a8'),
 pos('ビショップ','4k3/8/8/8/8/8/8/2B1K3',help.b+' 右上へ3マス進みましょう。','c1f4'),
 pos('ナイト','4k3/8/8/8/8/8/8/4K1N1',help.n+' 上に2、左に1の場所へ。','g1f3'),
 pos('クイーン','4k3/8/8/8/8/8/8/3QK3',help.q+' 上へ4マス進みます。','d1d5'),
 pos('キング','4k3/8/8/8/8/8/8/4K3',help.k+' 右上に進みます。','e1f2'),
 pos('駒を取る','4k3/8/8/3n4/4P3/8/8/4K3','ポーンで左斜め前の黒いナイトを取りましょう。取れる場所には金色の枠がつきます。','e4d5'),
 pos('王手を防ぐ','k3r3/8/8/8/8/8/R7/4K3','王手（チェック）を受けたら必ず解消します。白いルークを右へ4マス動かし、キングの前で攻撃を止めましょう。','a2e2'),
 pos('キャスリング','4k3/8/8/8/8/8/8/4K2R','キングを右へ2マス。ルークも動きます。両方が未移動で間が空き、キングの出発・通過・到着地点が攻撃されていないときに使えます。','e1g1'),
 pos('アンパッサン','4k3/8/8/3pP3/8/8/8/4K3','黒のポーンが今、2マス進んで隣に来ました。直後の一手だけ、白のポーンを左斜め前に進めて取れます。','e5d6'),
 pos('昇格','7k/P7/8/8/8/8/8/4K3','ポーンが一番奥に着くと別の駒になれます。今回はクイーンを選びましょう。','a7a8q'),
 pos('仕上げの一手','7k/5K2/8/8/8/8/8/R7','ルークを使って、相手が逃げられない王手をかけてみましょう。','a1a8')
]
type Result={uci:string,score:number}
let w:Worker|undefined, queue=Promise.resolve(),urls:string[]=[]
function run(fen:string,depth:number,skill:number){
 return new Promise<Result>((ok,fail)=>{
  if(!w){
   const [js,bin]=(window as any).fish
   // Supply the embedded engine to the dedicated worker even on opaque file origins.
   if(!urls.length)urls=[URL.createObjectURL(new Blob([
    'self.fetch=async()=>new Response(Uint8Array.from(atob("',bin,'"),c=>c.charCodeAt(0)),{headers:{"Content-Type":"application/wasm"}});\n',js
   ],{type:'text/javascript'}))]
   w=new Worker(urls[0]+'#engine.wasm')
   w.postMessage('uci')
  }
  const worker=w
  const abort=()=>{worker.terminate();w=undefined;fail(Error('engine'))}
  const t=setTimeout(abort,7500)
  worker.onerror=()=>{clearTimeout(t);abort()}
  let score=0
  worker.onmessage=({data})=>{
   const s=data.match(/score (cp|mate) (-?\d+)/)
   if(s)score=s[1]==='cp'?Number(s[2]):Math.sign(+s[2])*(10000-Math.abs(+s[2]))
   if(data.startsWith('bestmove ')){clearTimeout(t);ok({uci:data.split(' ')[1],score})}
  }
  for(const cmd of ['setoption name Skill Level value '+skill,'position fen '+fen,'go depth '+depth+' movetime '+(depth>11?1450:400)])worker.postMessage(cmd)
 })
}
export function search(fen:string,depth=9,skill=20){
 const task=queue.then(()=>run(fen,depth,skill))
 queue=task.then(()=>{},()=>{})
 return task
}
export async function cpu(c:Chess,l:number){
 const ms=c.moves({verbose:true}),random=()=>ms[Math.floor(Math.random()*ms.length)].lan
 if(Math.random()<[0,.74,.36,.09,0,0][l])return random()
 const result=await search(c.fen(),[0,2,4,7,11,16][l],[0,0,3,8,14,20][l])
 return ms.find(m=>m.lan===result.uci)?.lan||random()
}
