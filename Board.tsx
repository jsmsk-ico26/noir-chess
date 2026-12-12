import React,{useRef,useLayoutEffect,useState} from 'react'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {Chess,type Square,type Move} from 'chess.js'
import {names} from './logic'
export const styles=[
 ['黒曜石','#20242b','#d6d9de','#b5c3d0','#70e7ff'],
 ['月光','#18344c','#c4e1ea','#9cd8f8','#54eaff'],
 ['白金','#483832','#efe1c7','#edbe75','#ffdb8c'],
 ['翡翠','#123f3c','#c5ded3','#9be9cb','#55ffca'],
 ['紫水晶','#382752','#dfdbed','#c7a5fd','#b49bff']
]
type Props={chess:Chess,selected:string,hint:string,last?:Move,side:string,theme:number,angle:number,turn:number,zoom:number,fx:boolean,active:boolean,select:(s:Square,drop:boolean)=>void}
const at=(s:string)=>new T.Vector3(s.charCodeAt(0)-100.5,0,4.5-Number(s[1]))
const squares=Array.from({length:64},(_,i)=>String.fromCharCode(97+i%8)+(8-Math.floor(i/8)) as Square)
function lathe(points:number[]){
 const vs:T.Vector2[]=[]
 for(let i=0;i<points.length;i+=2)vs.push(new T.Vector2(points[i],points[i+1]))
 return new T.LatheGeometry(vs,48)
}
function sculpt(type:string,body:T.Material,trim:T.Material){
 const g=new T.Group()
 const add=(geo:T.BufferGeometry,mat=body,x=0,y=0,z=0)=>{
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh
 }
 const ball=(x:number,y:number,z:number,r:number,m=body)=>add(new T.SphereGeometry(r,24,18),m,x,y,z)
 const ring=(r:number,h:number,t:number,m=trim)=>{add(new T.TorusGeometry(r,t,10,48),m,0,h).rotation.x=Math.PI/2}
 add(lathe([0,0,.36,0,.392,.025,.397,.082,.38,.108,.37,.13,.38,.165,.36,.21,.32,.245,.29,.26,.28,.28,0,.28]))
 ring(.389,.086,.013);ring(.31,.242,.012,body)
 if(type==='n'){
  const shape=new T.Shape()
  shape.moveTo(-.29,.26);shape.bezierCurveTo(-.22,.46,.14,.55,.06,.81)
  shape.lineTo(-.3,.66);shape.lineTo(-.42,.72);shape.lineTo(-.39,.83);shape.lineTo(-.21,1.03);shape.lineTo(-.15,1.17);shape.lineTo(-.19,1.36);shape.lineTo(-.02,1.24)
  shape.bezierCurveTo(.33,1.21,.41,.79,.3,.26);shape.closePath()
  add(new T.ExtrudeGeometry(shape,{depth:.21,bevelThickness:.065,bevelSize:.038,bevelSegments:5}),body,0,0,-.105)
  for(const s of [-1,1]){
   ball(-.144,1.063,.174*s,.029,trim)
   for(let i=0;i<6;i++){
    const a=i*.21, x=.32*Math.sin(a),y=1.19-.43*(1-Math.cos(a))
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(x,y,.15*s),new T.Vector3(x+.09,y-.09,.2*s),new T.Vector3(x+.02,y-.25,.14*s))
    add(new T.TubeGeometry(curve,9,.017,6),body)
   }
  }
  g.rotation.y=.19
 }else{
 const h=({p:.64,b:.89,r:.73,q:1.03,k:1.13} as any)[type]
 add(lathe([.28,.24,.295,.27,.29,.3,.25,.33,.206,.38,.165,.47,.14,h-.08,.185,h-.04,.244,h-.027,.256,h,.236,h+.035,.165,h+.052,0,h+.052]))
 ring(.199,h-.036,.014);ring(.24,h,.013,body)
 if(type==='p')ball(0,h+.25,0,.235)
 if(type==='r'){
  add(lathe([.2,.29,.218,.31,.191,.6,.2,.69,.27,.74,.305,.79,.305,.94,0,.94]))
  ring(.303,.82,.012)
  for(let i=0;i<6;i++){const a=i*Math.PI/3;add(new T.BoxGeometry(.17,.14,.115),body,Math.sin(a)*.243,1,Math.cos(a)*.243).rotation.y=a}
 }
 if(type==='b'){
  add(lathe([.12,h,.16,h+.06,.214,h+.14,.222,h+.21,.209,h+.28,.172,h+.36,.064,h+.515,0,h+.53]))
  ball(0,h+.54,0,.059,trim)
  const slash=add(new T.BoxGeometry(.04,.22,.012),trim,.06,h+.32,.173);slash.rotation.z=-.53;slash.rotation.x=-.5
 }
 if(type==='q'){
  add(lathe([.15,h,.153,h+.12,.225,h+.27,.20,h+.27,0,h+.24]))
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9,x=Math.sin(a),z=Math.cos(a)
   const tip=new T.Vector3(.29*x,h+.433,.29*z)
   const spike=add(new T.CylinderGeometry(.022,.09,.245,12),body,.23*x,h+.32,.23*z)
   spike.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip.clone().sub(spike.position).normalize())
   ball(tip.x,tip.y,tip.z,.046,trim)
  }
  ball(0,h+.31,0,.106)
 }
 if(type==='k'){
  add(lathe([.13,h,.16,h+.074,.238,h+.13,.28,h+.21,.276,h+.269,.21,h+.33,.07,h+.357,0,h+.36]))
  ring(.277,h+.223,.014)
  add(new T.BoxGeometry(.097,.38,.11),trim,0,h+.49)
  add(new T.BoxGeometry(.34,.095,.115),trim,0,h+.54)
  add(new T.BoxGeometry(.095,.095,.34),trim,0,h+.54)
 }
 }
 g.scale.setScalar(type==='p'?.73:.91)
 return g
}
function marble(){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')!,img=ctx.createImageData(512,512)
 let seed=345
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const field=Array.from({length:65536},rnd)
 const n=(x:number,y:number)=>field[(x&255)+256*(y&255)]
 function noise(x:number,y:number){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;return ((1-u)*n(a,b)+u*n(a+1,b))*(1-v)+((1-u)*n(a,b+1)+u*n(a+1,b+1))*v}
 for(let i=0;i<512*512;i++){
  const x=i%512,y=i>>9
  let s=0;for(let j=128;j>=2;j/=2)s+=j*noise(x/j,y/j)
  const d=Math.abs(Math.sin((x+.68*y+1.56*s)/63))
  const v=172+s*.31+rnd()*10-59*Math.exp(-d*42)-17*Math.exp(-d*9)
  img.data.set([v,v,v,255],4*i)
 }
 ctx.putImageData(img,0,0)
 return new T.CanvasTexture(c)
}
function mount(host:HTMLDivElement,get:()=>Props,flat:boolean){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4.4,4.4,4.4,-4.4,.1,80)
 const r=flat?null:new T.WebGLRenderer({alpha:true,antialias:true})
 const tex=marble()
 let env:T.WebGLRenderTarget|undefined
 if(r){
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.83
  r.setPixelRatio(Math.min(window.devicePixelRatio,1.75));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  host.prepend(r.domElement)
  const gen=new T.PMREMGenerator(r),room=new RoomEnvironment()
  env=gen.fromScene(room,.035);scene.environment=env.texture;scene.environmentIntensity=.73
  gen.dispose();room.dispose()
 }
 const key=new T.DirectionalLight(0xfffaff,1.45)
 key.position.set(-4,10,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:30});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.0004;key.shadow.normalBias=.012
 const rim=new T.DirectionalLight(0xa2d9ff,1.36);rim.position.set(4,5,-6);scene.add(key,rim)
 const metal=(color:string,m=.42,roughness=.235)=>new T.MeshStandardMaterial({color,metalness:m,roughness})
 const silver=metal('#cedcea',.85),ivory=metal('#dedbd5',.39),black=metal('#363a42',.6)
 const sets=new Map<string,T.Group>()
 const board=new T.Group(),men=new T.Group();scene.add(board,men)
 const mats=[metal('#fff',.13,.55),metal('#222',.22,.56)]
 mats.forEach(m=>m.map=tex)
 const frame=new T.Mesh(new T.BoxGeometry(8.19,.18,8.19),silver);frame.position.y=-.15;board.add(frame)
 const tile=new T.BoxGeometry(.997,.065,.997)
 const controls:HTMLButtonElement[]=[]
 const markers=document.createElement('div');markers.className='markers';host.append(markers)
 squares.forEach((s,i)=>{
  const tone=(i%8+Math.floor(i/8))%2
  const mesh=new T.Mesh(tile,mats[tone]);mesh.position.copy(at(s));mesh.position.y=-.033;mesh.rotation.y=i%4*Math.PI/2;mesh.receiveShadow=true;board.add(mesh)
  const b=document.createElement('button');b.dataset.square=s;b.className='sq';markers.append(b);controls.push(b)
  b.onclick=e=>{if(e.detail===0)get().select(s,false)}
 })
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 function point(e:PointerEvent){
  const box=host.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),cam)
  return ray.ray.intersectPlane(plane,new T.Vector3())!
 }
 function square(p:T.Vector3){return Math.abs(p.x)<4&&Math.abs(p.z)<4?squares[Math.floor(p.z+4)*8+Math.floor(p.x+4)]:undefined}
 let drag:Square|undefined,cursor:T.Vector3|undefined,origin:T.Vector3|undefined
 // A touch handled here must not also click the promotion dialog it just opened.
 host.ontouchstart=e=>{if(e.cancelable)e.preventDefault()}
 host.onpointerdown=e=>{
  if(!get().active||e.button!==0||drag)return
  const p=point(e),s=square(p)
  if(!s)return
  host.setPointerCapture(e.pointerId)
  if(get().chess.get(s)?.color===get().chess.turn()){drag=s;origin=p}
  get().select(s,false)
 }
 host.onpointermove=e=>{if(drag&&origin&&point(e).distanceTo(origin)>.09){cursor=point(e);draw()}}
 host.onpointerup=e=>{if(!drag)return;const s=square(point(e)),d=drag;drag=undefined;cursor=undefined;if(s&&s!==d)get().select(s,true);draw()}
 host.onpointercancel=()=>{drag=undefined;cursor=undefined;draw()}
 let prev='',time=0,raf=0,moving:T.Group|undefined,from=new T.Vector3(),to=new T.Vector3()
 function draw(){
  cancelAnimationFrame(raf)
  const p=get(),diff=(performance.now()-time)/285
  for(const obj of men.children){
   if(obj===moving){obj.position.copy(from).lerp(to,1-Math.pow(1-Math.min(1,diff),3));obj.position.y=.32*Math.sin(Math.PI*Math.min(1,diff))}
   if(obj.name===p.selected){obj.position.copy(cursor&&drag===obj.name?cursor:at(obj.name));obj.position.y=.19}
  }
  r?.render(scene,cam)
  if(moving&&diff<1)raf=requestAnimationFrame(draw)
 }
 function update(){
  const p=get(),{chess:c,selected,last}=p,theme=styles[p.theme],a=flat?0:p.angle*Math.PI/180,b=(p.side==='b'?Math.PI:0)+(flat?0:p.turn*Math.PI/180)
  const width=host.clientWidth||400,ratio=host.clientHeight/width||1
  r?.setSize(width,width*ratio,false)
  const half=4.19*(Math.abs(Math.cos(b))+Math.abs(Math.sin(b)))/p.zoom
  cam.position.set(20*Math.sin(a)*Math.sin(b),20*Math.cos(a),20*Math.sin(a)*Math.cos(b));cam.up.set(-Math.cos(a)*Math.sin(b),Math.sin(a),-Math.cos(a)*Math.cos(b));cam.lookAt(0,0,0)
  cam.left=-half;cam.right=half;cam.top=half*ratio;cam.bottom=-half*ratio;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const scale=width/(half*200)
  markers.style.transform='scale('+scale+','+scale*Math.cos(a)+') rotate('+b+'rad)'
  host.style.setProperty('--glow',theme[4])
  silver.color.set(theme[3]);mats[0].color.set(theme[2]).multiplyScalar(.435);mats[1].color.set(theme[1]).multiplyScalar(.7)
  const legal=selected?c.moves({square:selected as Square,verbose:true}):[]
  const changed=c.fen()!==prev
  const animate=changed&&prev&&last&&p.fx&&last.after===c.fen()
  if(changed){moving=undefined;prev=c.fen();time=performance.now()}
  men.clear()
  squares.forEach((s,i)=>{
   const piece=c.get(s),m=legal.find(m=>m.to===s),el=controls[i]
   el.style.left=(i%8-4)*100+'px';el.style.top=(Math.floor(i/8)-4)*100+'px'
   el.setAttribute('aria-label',s+(piece?(piece.color==='w'?' 白':' 黒')+names[piece.type]:'')+(m?' 移動可能':''))
   const cls=['sq',s===selected?'picked':'',m?m.captured?'capture':'legal':'',p.hint.slice(2,4)===s?'target':'',last?.to===s||last?.from===s?'last':'',piece?.type==='k'&&c.turn()===piece.color&&c.inCheck()?'danger':''].join(' ')
   if(el.className!==cls)el.className=cls
   if(animate&&s===last?.to){
    const wave=document.createElement('i');wave.className=last.captured?'burst take':'burst';el.append(wave);setTimeout(()=>wave.remove(),800)
   }
   if(flat){el.style.backgroundColor=theme[1+(1-(i%8+Math.floor(i/8))%2)];el.textContent=piece?'♟♞♝♜♛♚'['pnbrqk'.indexOf(piece.type)]:'';el.style.color=piece?.color==='w'?'white':'#12151e';el.style.transform='rotate('+(-b)+'rad)';return}
   if(!piece)return
   const id=piece.color+piece.type
   if(!sets.has(id))sets.set(id,sculpt(piece.type,piece.color==='w'?ivory:black,silver))
   const obj=sets.get(id)!.clone();obj.name=s;obj.position.copy(at(s));if(piece.color==='b')obj.rotation.y+=Math.PI
   men.add(obj)
   if(last?.to===s&&last.after===c.fen()&&p.fx&&performance.now()-time<290&&(animate||moving)){moving=obj;from=at(last.from);to=at(s)}
  })
  draw()
 }
 const observer=new ResizeObserver(update);observer.observe(host)
 return {update,dispose(){
  observer.disconnect();cancelAnimationFrame(raf);host.replaceChildren()
  sets.forEach(g=>g.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose()}))
  ;[tile,frame.geometry,tex,silver,ivory,black,...mats,env,key.shadow,r].forEach(m=>m?.dispose());r?.forceContextLoss()
 }}
}
export function Board(p:Props){
 const host=useRef<HTMLDivElement>(null),current=useRef(p),state=useRef<ReturnType<typeof mount>|null>(null)
 const [flat,setFlat]=useState(false)
 current.current=p
 useLayoutEffect(()=>{
  try{state.current=mount(host.current!,()=>current.current,flat)}catch(e){if(!flat)setFlat(true);else throw e}
  return ()=>{state.current?.dispose();state.current=null}
 },[flat])
 useLayoutEffect(()=>state.current?.update())
 return <div className={'board '+(p.fx?'':'still')+(flat?' flat':'')} ref={host}/>
}
