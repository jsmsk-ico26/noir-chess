const {Chess}=require('chess.js')
let seed=179
function pick(s){seed=seed*16807%2147483647;return s[seed%s.length]}
let list=[]
while(list.length<64){
 const c=new Chess();c.clear()
 const sq=()=>pick('abcdefgh')+pick('12345678')
 const add=(color,type,s)=>{if(!c.get(s))c.put({type,color},s)}
 const k=pick(['a'+pick('12345678'),'h'+pick('12345678'),pick('abcdefgh')+'8'])
 add('b','k',k)
 const w=sq();add('w','k',w);if(w===k)continue
 for(const type of pick(['q','rn','rr','qb','qr','bnr']))add('w',type,sq())
 for(const type of pick(['p','pn','b','r','pp'])){let s=sq();if(!/[18]/.test(s))add('b',type,s)}
 if(c.inCheck()||c.isAttacked(k,'w'))continue
 const mate=c.moves({verbose:true}).filter(m=>m.san.endsWith('#'))
 if(mate.length===1&&!list.some(x=>x.goal===mate[0].lan))list.push({fen:c.fen(),goal:mate[0].lan})
}
require('fs').writeFileSync('puzzles.json',JSON.stringify(list))
