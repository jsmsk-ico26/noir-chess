import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Chess,type Square,type Color,type Move} from 'chess.js'
import {ArrowRight,ArrowLeft,BookOpen,Puzzle,Trophy,Layers,UserRound,Settings,Volume2,VolumeX,X,Sparkles,Undo2,Lightbulb,Box,Flag,Check,Lock,ChevronLeft,ChevronRight,Play,RotateCcw,GraduationCap,Medal,CalendarDays,History,Pause,Music,SkipBack,SkipForward} from 'lucide-react'
import {Board,styles} from './Board'
import {audio,sound} from './sound'
import {cpu,search,explain,help,lessons,names,opposite,replay,risk,play,endReason,type Drill} from './logic'
import puzzles from './puzzles.json'
type Config={level:number,side:'w'|'b'|'r',time:number,coach:number}
type Game={opt:Config,side:Color,moves:string[],clock:number[],result?:string,reason?:string,date?:string}
const empty:Game={opt:{level:1,side:'w',time:0,coach:2},side:'w',moves:[],clock:[0,0]}
const initial={game:null as Game|null,config:empty.opt,log:[] as Game[],done:[] as number[],days:[] as string[],theme:0,track:0,volume:50,fx:true,wins:0,total:0}
const key='noir.chess.local.1',label=['入門','初級','標準','上級','マスター']
const tracks=['なし','ジャズ','ピアノ','アンビエント']
const glyph={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const format=(n:number)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
const startView={angle:28,turn:0,zoom:1}
function choices<T>(list:[T,string][],v:T,on:(n:T)=>void){return <div className="choices">{list.map(([n,t])=><button key={String(n)} className={v===n?'on':''} onClick={()=>on(n)}>{t}</button>)}</div>}
function Logo(){return <div className="logo"><span>♞</span> NOIR CHESS</div>}
function App(){
 const [data,set]=useState(()=>{try{return {...initial,...JSON.parse(localStorage.getItem(key)||'{}')} as typeof initial}catch{return initial}})
 const [error,err]=useState(''),[modal,open]=useState(''),[screen,go]=useState('home'),[config,opt]=useState(data.config)
 const [selected,select]=useState(''),[hint,setHint]=useState(''),[msg,say]=useState(''),[promotion,promote]=useState<Move[]>([]),[warning,warn]=useState<Move|null>(null)
 const [idx,index]=useState(0),[day,setDay]=useState(today),[solved,solve]=useState(false),[view,camera]=useState(startView)
 const [review,reviewing]=useState(empty),[ply,seek]=useState(0),[analysis,analyze]=useState<{i:number,loss:number,move:Move}[]>([]),[progress,percent]=useState(0)
 const [busy,wait]=useState(false),[fail,failure]=useState(false),[retry,again]=useState(0)
 const token=useRef(0),book=useRef<HTMLDivElement>(null)
 const patch=(d:Partial<typeof initial>)=>set(old=>({...old,...d}))
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{err('ブラウザに保存できません。現在の画面でのみ遊べます。')}},[data])
 useEffect(()=>{const activate=()=>audio(data.track,data.volume);window.addEventListener('pointerdown',activate);return()=>window.removeEventListener('pointerdown',activate)},[data.track,data.volume])
 function soundSettings(track:number,volume:number){patch({track,volume});audio(track,volume)}
 const g=(screen==='review'?review:data.game)||empty,playing=screen==='play',training=screen==='lesson'||screen==='daily',replayMode=screen==='review',home=screen==='home'
 const drill:Drill=screen==='daily'?{...puzzles[day%puzzles.length],title:'デイリーパズル',text:'白の番です。あと1手で黒のキングを追い詰めましょう。'}:lessons[idx]
 const moves=training?(solved?[drill.goal]:[]):replayMode?g.moves.slice(0,ply):g.moves
 const c=React.useMemo(()=>replay(moves,training?drill.fen:undefined),[moves.join(','),training?drill.fen:''])
 const history=c.history({verbose:true}),last=history.at(-1),side=training?'w':g.side,myTurn=c.turn()===side
 const active=training?!solved:playing&&myTurn&&!g.result&&!fail
 const coach=g.opt.coach,selectedPiece=selected?c.get(selected as Square):null
 const clear=()=>{token.current++;select('');setHint('');say('');promote([]);warn(null);wait(false);failure(false);open('')}
 function navigate(s:string){clear();go(s);camera(startView);solve(false)}
 function start(){
  const side=config.side==='r'?Math.random()<.5?'w':'b':config.side
  const n=config.time*60;patch({game:{opt:config,side,moves:[],clock:[n,n]},config});navigate('play')
 }
 function finish(game:Game,reason:string,winner?:Color){
  const result=!winner?'引き分け':winner===game.side?'勝利':'敗北',final={...game,result,reason,date:new Date().toLocaleDateString('ja-JP')}
  patch({game:null,log:[final,...data.log].slice(0,20),wins:data.wins+Number(result==='勝利'),total:data.total+1})
  if(result==='勝利')sound('win')
  showReview(final)
 }
 function showReview(game:Game){reviewing(game);seek(game.moves.length);analyze([]);percent(0);navigate('review')}
 function lesson(n:number){index(n);navigate('lesson')}
 function daily(){setDay(today());navigate('daily')}
 function commit(m:Move){
  clear()
  if(training){
   if(m.lan!==drill.goal){say('もう一度考えてみましょう。迷ったら「ヒント」で行き先を確認できます。');return}
   sound('win');solve(true)
   if(screen==='daily')patch({days:Array.from(new Set([...data.days,String(day)]))})
   else patch({done:Array.from(new Set([...data.done,idx]))})
   return
  }
  sound(m.captured?'take':'move')
  const game={...g,moves:[...g.moves,m.lan]},next=replay(game.moves)
  if(next.isGameOver())finish(game,endReason(next),next.isCheckmate()?m.color:undefined)
  else patch({game})
 }
 function consider(m:Move){
  promote([])
  if(!training&&coach===2&&risk(m)){warn(m);open('注意');return}
  commit(m)
 }
 function touch(s:Square,drop:boolean){
  if(!active||modal)return
  if(selected){
   const options=c.moves({square:selected as Square,verbose:true}).filter(m=>m.to===s)
   if(options.length>1){promote(options);open('昇格');return}
   if(options.length){consider(options[0]);return}
  }
  clear()
  if(c.get(s)?.color===c.turn()&&s!==selected&&!drop){
   sound('pick');select(s)
   if(!c.moves({square:s}).length)say('この駒は今は動けません。ほかの駒を選んでみましょう。')
  }else if(selected&&s!==selected)say('そこには移動できません。光るマスを選んでください。')
 }
 function undo(){
  const n=g.moves.length-(myTurn?2:1)
  if(n<0)return
  clear();patch({game:{...g,moves:g.moves.slice(0,n)}})
 }
 async function suggest(){
  if(!active||busy)return
  clear();wait(true);const id=token.current
  try{
   const uci=training?drill.goal:(await search(c.fen())).uci
   if(token.current!==id)return
   const m=play(new Chess(c.fen()),uci)
   select(m.from);setHint(uci);say(training&&screen==='lesson'?names[m.piece]+'を二重の枠まで動かしましょう。'+(m.promotion?'クイーンを選びます。':''):explain(m))
  }catch{if(id===token.current)say('ヒントの計算に失敗しました。もう一度お試しください。')}
  finally{if(id===token.current)wait(false)}
 }
 const paused=!!modal||fail
 const live=useRef({commit,finish,g});live.current={commit,finish,g}
 useEffect(()=>{
  if(!playing||paused||myTurn)return
  let canceled=false
  const t=setTimeout(async()=>{
   try{const m=await cpu(c,g.opt.level);if(!canceled)live.current.commit(play(new Chess(c.fen()),m))}
   catch{if(!canceled)failure(true)}
  },540)
  return ()=>{canceled=true;clearTimeout(t)}
 },[c,playing,myTurn,paused,retry])
 useEffect(()=>{
  if(!playing||paused||!g.opt.time)return
  const slot=Number(c.turn()==='b'),base=g.clock[slot],since=Date.now()
  const id=setInterval(()=>{
   const game=live.current.g,clock=[...game.clock]
   const left=Math.max(0,base-Math.floor((Date.now()-since)/1000))
   if(clock[slot]===left)return
   clock[slot]=left
   if(!left){clearInterval(id);live.current.finish({...game,clock},'時間切れ',opposite(c.turn()))}
   else patch({game:{...game,clock}})
  },200)
  return()=>clearInterval(id)
 },[c,playing,paused,g.opt.time])
 useEffect(()=>{
  if(!replayMode)return
  let off=false
  const list=replay(review.moves).history({verbose:true}).filter(m=>m.color===review.side)
  ;(async()=>{
   try{
    for(const [j,m] of list.entries()){
     if(off)return
     const a=await search(m.before,7)
     if(off)return
     const best=play(new Chess(m.before),a.uci),after=new Chess(m.after)
     const score=m.lan===best.lan?-a.score:after.isGameOver()?after.isCheckmate()?-10000:0:(await search(m.after,7)).score
     if(off)return
     analyze(old=>[...old,{i:j*2+Number(review.side==='b'),loss:Math.max(0,a.score+score),move:best}])
     percent(Math.round(100*(j+1)/list.length))
    }
    percent(100)
   }catch{if(!off)percent(-1)}
  })()
  return()=>{off=true}
 },[replayMode,review])
 useEffect(()=>{if(book.current)book.current.querySelector('.current')?.scrollIntoView({block:'nearest'})},[moves.length])
 const worst=[...analysis].sort((a,b)=>b.loss-a.loss)[0]
 const best=analysis.find(a=>a.loss===0&&g.moves[a.i]===a.move.lan)
 const now=analysis.find(a=>a.i===ply)
 function jump(n:number){clear();seek(n)}
 function toggleCoach(){patch({game:{...g,opt:{...g.opt,coach:(coach+1)%3}}})}
 const unlock=[true,data.done.length>=3,data.wins>=1,data.days.length>=1,data.done.length===lessons.length]
 const requirements=['最初から使用可能','レッスンを3つ修了','CPUに初勝利','デイリーパズルに正解','全レッスン修了']
 const badges=['最初の一歩','駒の研究家','勝負師','ひらめきの達人','盤上の戦略家']
 const rank=badges[unlock.lastIndexOf(true)]
 const coachText=busy?'候補を考えています…':msg||(
 training?(solved?(screen==='daily'?'チェックメイト！ 明日も新しい問題に挑戦しましょう。':'正解です！ '+(idx===lessons.length-1?'実戦で試してみましょう。':'次の課題に進みましょう。')):drill.text):
 replayMode?(now?('おすすめの手　'+explain(now.move)):ply<g.moves.length?'棋譜の手を選んで、盤面の変化を確認できます。':g.reason+'。'+(worst&&worst.loss>=90?'「改善ポイント」で別の手を見てみましょう。':'矢印で対局を振り返れます。')):
 !myTurn?'相手が考えています…':c.inCheck()?'チェックです。キングを逃がすか、攻撃を防ぎましょう。':coach===0?'コーチはオフです。':selectedPiece?help[selectedPiece.type]:last?'相手は'+names[last.piece]+'を '+last.to+' に動かしました。': '白が先手です。まずは手前のポーンを選んでみましょう。')
 const player=(mine:boolean)=>{const color=mine?side:opposite(side)
 return <div className={'player '+(mine?'mine':'enemy')}><span className={'avatar '+color}>♟</span>{mine?'あなた':training?'練習相手':'CPU　レベル '+g.opt.level}
 {playing&&myTurn===mine&&<small className="light">{mine?'あなたの番':'思考中'}</small>}
 {!training&&!!g.opt.time&&<b>{format(g.clock[Number(color==='b')])}</b>}</div>}
 const records=replayMode?replay(g.moves).history():c.history()
 const setup=<><h2>対局設定</h2><h4>CPUの強さ　<span>{label[config.level-1]}</span></h4>{choices([1,2,3,4,5].map(n=>[n,String(n)]),config.level,level=>opt({...config,level}))}
 <h4>自分の駒</h4>{choices<Config['side']>([['w','白・先手'],['b','黒・後手'],['r','おまかせ']],config.side,side=>opt({...config,side}))}
 <h4>持ち時間</h4>{choices([[0,'無制限'],[5,'5分'],[10,'10分'],[20,'20分']],config.time,time=>opt({...config,time}))}
 <h4>コーチ</h4>{choices([[2,'入門'],[1,'解説のみ'],[0,'オフ']],config.coach,coach=>opt({...config,coach}))}
 <p>{['好きなときだけヒントを使えます。','選んだ駒の動き方を説明します。','駒の動き方を解説し、駒を失いそうなときにお知らせします。'][config.coach]}</p>
 <button className="primary wide" onClick={()=>data.game?open('入替'):start()}>対局を始める <ArrowRight/></button></>
 const settings=<><h2>設定</h2><h4><Music/> BGM</h4>{choices(tracks.map((s,i)=>[i,s]),data.track,n=>soundSettings(n,data.volume))}
 <h4>音量　{data.volume}%</h4><input aria-label="音量" type="range" value={data.volume} onChange={e=>soundSettings(data.track,+e.target.value)}/>
 <h4>光と動きの演出</h4>{choices([[true,'標準'],[false,'控えめ']],data.fx,fx=>patch({fx}))}
 {playing&&<><h4>コーチ</h4>{choices([[2,'入門'],[1,'解説のみ'],[0,'オフ']],coach,n=>patch({game:{...g,opt:{...g.opt,coach:n}}}))}</>}
 <p>戦績や途中の対局は、このブラウザに保存します。設定やホームを開いている間は時計が止まります。</p>
 <button className="sub" onClick={()=>open('ライセンス')}>使用ライブラリとライセンス</button></>
 const page:Record<string,React.ReactNode>={
 '対局設定':setup,'設定':settings,
 'ライセンス':<><h2>ライセンス</h2><pre>{(document.getElementById('license') as HTMLTemplateElement).content.textContent}</pre></>,
 '入替':<><h2>新しい対局を始めますか？</h2><p>保存中の対局は終了し、続きから遊べなくなります。</p><button className="primary wide" onClick={start}>新しく始める</button><button className="wide" onClick={()=>navigate('play')}>続きから</button></>,
 '昇格':<><h2>昇格する駒を選択</h2>{promotion.map(m=><button className="wide" key={m.lan} onClick={()=>{open('');consider(m)}}>{glyph[m.promotion!]}　{names[m.promotion!]}</button>)}</>,
 '注意':<><h2>その手に注意</h2><p>{warning&&risk(warning)} 守れる駒がないか、もう一度見てみましょう。</p><button className="wide primary" onClick={clear}>考え直す</button><button className="wide" onClick={()=>warning&&commit(warning)}>そのまま指す</button></>,
 '投了':<><h2>投了しますか？</h2><p>この対局は敗北として記録されます。</p><button className="wide" onClick={()=>finish(g,'投了',opposite(g.side))}>投了して振り返る</button></>,
 '視点':<><h2>視点</h2>{choices([[28,'標準'],[0,'真上'],[43,'斜め']],view.angle,angle=>camera({...view,angle}))}
 <h4>回転　{view.turn}°</h4><input aria-label="回転" type="range" min="-180" max="180" step="5" value={view.turn} onChange={e=>camera({...view,turn:+e.target.value})}/>
 <h4>拡大率　{Math.round(view.zoom*100)}%</h4><input aria-label="拡大率" type="range" min=".75" max="1.3" step=".05" value={view.zoom} onChange={e=>camera({...view,zoom:+e.target.value})}/>
 <button className="sub" onClick={()=>camera(startView)}><RotateCcw/>初期視点</button></>,
 '学習':<><h2>チェスを学ぶ</h2><p>全{lessons.length}課題　・　{data.done.length} 修了</p>{lessons.map((l,i)=><button key={i} className="row" onClick={()=>lesson(i)}><span>{String(i+1).padStart(2,'0')}</span>{l.title}{data.done.includes(i)?<Check/>:<ChevronRight/>}</button>)}</>,
 '実績':<><h2>実績</h2><p>現在の称号　{rank}</p>{badges.map((t,i)=><div className={'award '+(unlock[i]?'lit':'')} key={i}>{unlock[i]?<Medal/>:<Lock/>}<div>{t}<small>{i?requirements[i]:'チェスの世界へようこそ'}</small></div></div>)}</>,
 'コレクション':<><h2>コレクション</h2><p>実績を達成して、新しい盤面を手に入れましょう。</p>{styles.map(([name,a,b],i)=><button className={'row '+(data.theme===i?'on':'')} disabled={!unlock[i]} key={i} onClick={()=>patch({theme:i})}><i className="sample" style={{background:'conic-gradient('+a+' 25%,'+b+' 25% 50%,'+a+' 50% 75%,'+b+' 75%)'}}/><div>{name}<small>{unlock[i]?data.theme===i?'使用中':'選択できます':requirements[i]}</small></div>{unlock[i]?data.theme===i?<Check/>:<ChevronRight/>:<Lock/>}</button>)}</>,
 'マイページ':<><h2>マイページ</h2><p>称号　{rank}</p><div className="stats">{[['対局',data.total],['勝利',data.wins],['勝率',data.total?Math.round(data.wins/data.total*100)+'%':'—'],['解いた日数',data.days.length]].map(([s,t])=><div key={s}>{t}<small>{s}</small></div>)}</div>
 <h4>最近の対局（20件まで）</h4>{!data.log.length&&<p>対局が終わると、ここから棋譜を再生できます。</p>}{data.log.map((m,i)=><button key={i} className="row" onClick={()=>showReview(m)}>{m.date}　Lv.{m.opt.level}　{m.result}<ChevronRight/></button>)}</>
 }
 return <main className={home?'home':'arena'}>
 {error&&<div className="error">{error}</div>}
 <header>{!home&&<><button aria-label="ホーム" onClick={()=>navigate('home')}><ArrowLeft/></button><Logo/></>}
 <div className="tools"><button aria-label="音量切替" onClick={()=>soundSettings(data.track,data.volume?0:50)}>{data.volume?<Volume2/>:<VolumeX/>}</button><button aria-label="設定" onClick={()=>open('設定')}><Settings/></button></div></header>
 {home?<><section className="intro"><div className="brand"><div className="knight">♞</div><h1>NOIR CHESS</h1><div className="ornament">✦</div><p>静寂の中で、知性が輝く。</p></div><div className="hero"/>
 <nav>{data.game&&<button className="primary" onClick={()=>navigate('play')}>続きから<Play/></button>}
 <button className={data.game?'':'primary'} onClick={()=>open('対局設定')}>{data.game?'新しい対局':'対局する'}<ArrowRight/></button>
 <button onClick={()=>open('学習')}><BookOpen/>チェスを学ぶ</button>
 <button className="link" onClick={daily}><Puzzle/>デイリーパズル {data.days.includes(String(today()))&&<Check/>}</button></nav></section>
 <footer>{[Trophy,Layers,UserRound].map((Icon,i)=>{const n=['実績','コレクション','マイページ'][i];return <button key={n} onClick={()=>open(n)}><Icon/>{n}</button>})}</footer></>:
 <section className="layout">
 <Board chess={c} selected={now&&replayMode?now.move.from:selected} hint={now&&replayMode?now.move.lan:hint} last={last} side={side} theme={data.theme} {...view} fx={data.fx} active={active} select={touch}/>
 {player(false)}{player(true)}
 <div className="coach panel"><h3><Sparkles/>{training?(screen==='lesson'?(idx+1)+' / '+lessons.length+'　':'')+drill.title:replayMode?g.result+'　'+g.reason:'コーチ'}
 {playing&&<button onClick={toggleCoach}>{['オフ','解説のみ','入門'][coach]}</button>}</h3>
 {fail?<button onClick={()=>{failure(false);again(retry+1)}}>CPUの読み込みに失敗しました。再試行</button>:<div>{coachText}</div>}</div>
 {training?<div className="practice">{solved?<button className="primary wide" onClick={()=>screen==='lesson'&&idx<lessons.length-1?lesson(idx+1):open('対局設定')}>{screen==='lesson'&&idx<lessons.length-1?'次の課題へ':'実戦に挑戦'}<ArrowRight/></button>:<button className="wide" onClick={suggest}><Lightbulb/>ヒント</button>}
 <button className="wide" onClick={()=>screen==='lesson'?open('学習'):daily()}>{screen==='lesson'?'課題一覧':'もう一度'}</button></div>:
 <div className="record panel"><h3><History/>棋譜 {replayMode&&<small>{ply} / {records.length}</small>}</h3>
 <div className="book" ref={book}>{!records.length&&<small>ここに指した手が並びます</small>}{records.map((m,i)=><React.Fragment key={i}>{i%2===0&&<small>{i/2+1}.</small>}<button disabled={!replayMode} className={moves.length===i+1?'current':''} onClick={()=>jump(i+1)}>{m}</button></React.Fragment>)}</div>
 {replayMode&&<div className="analysis"><small>{progress===-1?'分析できませんでした':progress<100?'分析中　'+progress+'%':'振り返り　・　簡易分析'}</small>
 {best&&<button onClick={()=>jump(best.i)}>好手　{records[best.i]} <ChevronRight/></button>}
 {worst&&worst.loss>=90&&<button onClick={()=>jump(worst.i)}>改善ポイント　{records[worst.i]} → {worst.move.san}<ChevronRight/></button>}
 {progress===100&&!!analysis.length&&(!worst||worst.loss<90)&&<small>大きなミスは見つかりませんでした。</small>}</div>}
 </div>}
 <div className="actions panel">{replayMode?<>{[SkipBack,ChevronLeft,ChevronRight,SkipForward].map((Icon,i)=><button key={i} aria-label={['最初','前の手','次の手','最後'][i]} disabled={i<2?!ply:ply===records.length} onClick={()=>jump([0,ply-1,ply+1,records.length][i])}><Icon/></button>)}<button onClick={()=>open('対局設定')}>再戦</button></>:<>
 {playing&&<><button disabled={moves.length<(myTurn?2:1)} onClick={undo}><Undo2/>一手戻す</button><button disabled={!active||busy} onClick={suggest}><Lightbulb/>ヒント</button></>}
 <button onClick={()=>open('視点')}><Box/>視点</button>{playing&&<button aria-label="投了" onClick={()=>open('投了')}><Flag/></button>}</>}</div>
 </section>}
 {modal&&<div className={'shade '+(modal==='視点'?'view':'')} onPointerDown={e=>{if(e.target===e.currentTarget)open('')}}><div role="dialog" aria-label={modal} className="dialog"><button className="close" aria-label="閉じる" onClick={()=>open('')}><X/></button>{page[modal]}</div></div>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
