// Project a twisted ring of elliptical cross sections.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
function draw(turn=0){
 ctx.clearRect(0,0,800,800)
 ctx.lineWidth=1.65
 for(let i=0;i<105;i++){
  const t=i*Math.PI*2/105, a=t*1.5+turn
  ctx.strokeStyle='rgba(255,166,110,'+(.52+.32*Math.sin(t))+')'
  ctx.beginPath()
  for(let j=0;j<=100;j++){
   const u=j*Math.PI/50, x=146*Math.cos(u), y=62*Math.sin(u)
   const r=217+x*Math.cos(a)-y*Math.sin(a)
   const z=x*Math.sin(a)+y*Math.cos(a)
   const X=r*Math.cos(t),Y=.67*r*Math.sin(t)+.74*z
   ctx.lineTo(400+.87*X+.5*Y,400-.5*X+.87*Y)
  }
  ctx.stroke()
 }
}
draw()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 canvas.onpointermove=e=>draw(e.offsetX/canvas.clientWidth*1.5)
