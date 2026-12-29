const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const header=q('header'), menu=q('.menu'), links=all('nav a'), sections=all('main section')
function toggleMenu(open){
 header.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'Close menu':'Open menu')
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))toggleMenu(false)})
function nav(){
 header.classList.toggle('down',scrollY>55)
 let current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.36).at(-1)||sections[0]
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=sections.at(-1)
 links.forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',nav,{passive:true});addEventListener('resize',nav);nav()
const projects={
 events:['Event analytics','AVENTIX','A full registration list can hide an empty room. I built a Django dashboard that follows students from registration to attendance and completion across 30 simulated events.','The dashboard rejects inconsistent counts and labels feedback by the number of responses. A strong rating from a tiny sample is easy to spot. The project describes patterns and leaves their causes open.','Django, pandas, SQLite, Matplotlib','AVENTIX'],
 scanner:['AI security','Adversarial Prompt Scanner','I built a Python service to review prompts before they reach a language model. It checks for attempts to override instructions and highlights suspicious patterns.','The service combines pattern matching with semantic classification. It groups duplicate findings and shows how individual signals contribute to the risk score, so a reviewer can inspect the decision.','Python, FastAPI, Pydantic','adversarial-prompt-scanner'],
 media:['Research','Deepfake detection','How well can a detector handle media that looks different from its training data? I studied how researchers evaluate models for manipulated images and videos.','The study compares detection techniques, datasets and evaluation metrics. I documented limitations such as video compression and the difficulty of recognizing unfamiliar manipulation methods.','Computer vision, model evaluation, synthetic media','AI-Deepfake-Detection-Study']
}
const dialog=q('dialog')
all('.project').forEach(b=>b.onclick=()=>{
 const info=projects[b.dataset.id]
 ;['category','project-title','challenge','approach','stack'].forEach((id,i)=>document.getElementById(id).textContent=info[i])
 q('#source').href='https://github.com/AkshatSingh-CS/'+info[5]
 dialog.showModal();dialog.scrollTop=0
})
dialog.addEventListener('click',e=>{
 let r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
let timer, copyAttempt=0
q('#copy').onclick=async()=>{
 const email=q('.email a'), feedback=q('#feedback'), attempt=++copyAttempt
 clearTimeout(timer)
 let message
 try{
  await navigator.clipboard.writeText(email.textContent)
  message='Email address copied.'
 }catch{
  if(attempt!==copyAttempt)return
  message='Select the email address and copy it manually.'
  try{
   const selection=getSelection()
   if(selection){
    const range=document.createRange()
    range.selectNodeContents(email)
    selection.removeAllRanges()
    selection.addRange(range)
    message='Email selected. Copy it from your browser.'
   }
  }catch{
   // Manual selection is still available if the browser rejects this range.
  }
 }
 if(attempt!==copyAttempt)return
 feedback.textContent=message
 timer=setTimeout(()=>feedback.textContent='',3300)
}
// A slow, softly modulated chord. No media requests or autoplay.
let audio,master,sound=false,stop
function makeAudio(){
 audio=new (window.AudioContext||window.webkitAudioContext)()
 master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
 ;[73.42,110,146.83,147.14,174.61,220,261.63,329.63,440.32].forEach((freq,i)=>{
   const tone=audio.createOscillator(),bank=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
   tone.frequency.value=freq;bank.gain.value=.12/(i+1)**.56;lfo.frequency.value=.027+i*.009
   depth.gain.value=bank.gain.value*.96;lfo.connect(depth);depth.connect(bank.gain)
   tone.connect(bank);bank.connect(master);lfo.start();tone.start()
 })
}
async function setSound(on){
 try{
 if(!audio)makeAudio()
 clearTimeout(stop);sound=on
 if(on)await audio.resume()
 master.gain.setTargetAtTime(on ? .29 : 0,audio.currentTime,on ? .65 : .07)
 if(!on)stop=setTimeout(()=>audio.suspend(),450)
 q('.sound').setAttribute('aria-pressed',String(sound))
 q('#soundtext').textContent=sound?'Sound on':'Sound off'
 }catch{q('#soundtext').textContent='Sound unavailable';sound=false}
}
q('.sound').onclick=()=>setSound(!sound)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sound)setSound(false)})
// Three original project covers.
const tau=Math.PI*2
function art(canvas,id){
 const c=canvas.getContext('2d')
 const g=c.createRadialGradient(460,410,0,450,400,570)
 g.addColorStop(0,['#50150e','#282525','#272727'][id]);g.addColorStop(1,'#0f0f10')
 c.fillStyle=g;c.fillRect(0,0,900,790)
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 if(id===0){
  for(let z=0;z<78;z++){
   let d=z/77;c.beginPath()
   for(let x=-4;x<906;x+=4){
    let y=310+d*370-185*Math.sin(x/145+d*4)-82*Math.cos(x/90-d*4)-x*.11
    c.lineTo(x,y)
   }
   c.lineTo(900,850);c.lineTo(0,850);c.fillStyle='#170908';c.fill()
   c.lineWidth=2.5;c.strokeStyle='hsl('+(4+d*12)+' 95% '+(42+Math.sin(d*9)*17+13)+'%)';c.stroke()
  }
 }else if(id===1){
  c.translate(450,395)
  for(let j=0;j<37;j++){
   c.save();c.rotate(j*.036+.38)
   let r=217-j*4
   c.beginPath();c.rect(-r,-r,2*r,2*r)
   c.lineWidth=2.8;c.strokeStyle=j>20?'#ff3927':'rgba(245,235,230,'+(1-j*.032)+')';c.stroke()
   c.restore()
  }
  c.shadowBlur=25;c.shadowColor='#f22';c.fillStyle='#f43';c.fillRect(-450,-2,900,4);c.shadowBlur=0
 }else{
  for(let i=0;i<46;i++){
   const t=i/46*tau,dx=Math.sin(t)*38
   c.beginPath();c.ellipse(450+dx,395,245*Math.abs(Math.cos(t)),254,Math.sin(t)*.58,0,tau)
   c.strokeStyle=i>22?'#faf5f478':'#ff392899';c.lineWidth=1.8;c.stroke()
  }
  for(let i=0;i<22;i++){
   let y=205+Math.random()*388
   const strip=c.getImageData(120,y,670,Math.random()*15+3);c.putImageData(strip,Math.random()*140+46,y)
  }
 }
 for(let k=0;k<30000;k++)dot(Math.random()*900,Math.random()*790,Math.random()*1.2,'#dddddd20')
}
all('.project canvas').forEach(art)
// Low-density, drifting sparks around the portrait.
const film=q('#embers'),ctx=film.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,particles=[],visible=false,frame,last=0
function size(){
 const ratio=Math.min(devicePixelRatio,1.6)
 w=film.clientWidth;h=film.clientHeight
 film.width=w*ratio;film.height=h*ratio;ctx.scale(ratio,ratio)
 particles=Array.from({length:Math.min(140,Math.floor(w/9))},()=>({
  x:Math.random()<.47?.94+Math.random()*.11:.33+Math.random()*.66,y:Math.random()*1.15,phase:Math.random()*tau,size:.35+Math.random()**3*1.6,speed:.006+Math.random()*.026
 }))
 draw(0)
}
function draw(t){
 ctx.clearRect(0,0,w,h)
 for(let p of particles){
  let y=(p.y+1.15-(t*p.speed%1.15))%1.15,x=p.x-(1-y)*.08+.022*Math.sin(t*.44+p.phase)
  let alpha=Math.max(0,Math.min(1,(y-.26)*2, (1.03-y)*5))*Math.abs(Math.sin(t*.35+p.phase))
  if(x>.56&&x<.85&&y<.66)alpha*=.03
  ctx.globalAlpha=alpha*.85;ctx.fillStyle='#ff5a32';ctx.shadowBlur=p.size*4;ctx.shadowColor='#ff3e0e'
  ctx.beginPath();ctx.ellipse(x*w,y*h,p.size*.63,p.size*1.6,-.66,0,tau);ctx.fill()
 }
}
function loop(t){if(t-last>34){draw(t/1000);last=t}frame=requestAnimationFrame(loop)}
function animate(){cancelAnimationFrame(frame);if(visible&&!motion.matches)frame=requestAnimationFrame(loop)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;animate()}).observe(film)
motion.addEventListener('change',animate)
new ResizeObserver(size).observe(film);size()
