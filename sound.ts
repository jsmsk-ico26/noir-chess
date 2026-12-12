let ac:AudioContext, loop:number|undefined, music:GainNode, current=0, volume=.5
function note(f:number,d:number,amp:number,delay=0,bgm=false,type:OscillatorType='sine',end=f){
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp*(bgm?1:volume)+.0001,t+Math.min(d/6,bgm?.12:.01));g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(bgm?music:ac.destination);o.start(t);o.stop(t+d+.02)
}
export function sound(id:string){
 if(!ac||!volume)return
 if(id==='pick')note(920,.14,.05)
 else if(id==='win'){[392,494,587,784].forEach((n,i)=>note(n,1,.19,i*.14))}
 else{note(245,.13,.51,0,false,'triangle',72);note(id==='take'?110:486,.085,.14,.012);note(1046,.36,.048,.04)}
}
export function audio(track:number,v:number){
 if(!window.AudioContext)return
 if(!ac){ac=new AudioContext();music=ac.createGain();music.connect(ac.destination)}
 if(ac.state==='suspended')void ac.resume()
 volume=v/100;music.gain.value=volume
 if(track===current)return
 clearInterval(loop);current=track;music.disconnect();music=ac.createGain();music.gain.value=volume;music.connect(ac.destination)
 if(!track)return
 let i=0
 function beat(){
  if(document.hidden)return
  const chord=[[48,55,59,64,67],[45,52,55,60,64],[41,48,52,57,60],[43,50,53,59,62]][Math.floor(i/8)%4]
  const hz=(m:number)=>440*2**((m-69)/12)
  if(track===1){
   if(i%4===0)note(hz(chord[i%8?1:0]-12),1.3,.14,0,true,'triangle')
   if([0,3,6].includes(i%8))chord.slice(2).forEach(n=>note(hz(n),.95,.045,i%2?.09:0,true))
  }else if(track===2){
   const f=hz(chord[[0,1,3,2,4,3,2,1][i%8]])
   note(f,2,.11,0,true);note(2*f,.72,.025,0,true)
  }else if(i%8===0)chord.forEach((m,j)=>note(hz(m),7,.05,.36*j,true))
  i++
 }
 beat();loop=window.setInterval(beat,[0,285,410,580][track])
}
