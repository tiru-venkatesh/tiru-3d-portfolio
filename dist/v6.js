const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t)
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
function button(txt,action){let b=el('button');b.textContent=txt;b.onclick=action;return b}
const sign=$('.signature'),copy=sign.cloneNode(true)
$('footer').before(copy)
new IntersectionObserver(es=>{if(es[0].isIntersecting&&motion)copy.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1600})}).observe(copy)
const person=$('#person'),photo=$('.face'),swap=$('#swap')
let anims=[],timeout
function settle(){
 clearTimeout(timeout)
 anims.forEach(a=>a.cancel());anims=[]
 person.querySelectorAll('.shutter').forEach(e=>e.remove())
 person.classList.remove('exposing')
}
function expose(){
 settle()
 if(!motion)return
 const studio=person.classList.contains('studio-shot')
 const cut=studio?photo:$('.figure')
 person.classList.add('exposing')
 for(let i=0;i<7;i++){
  const strip=el('div'),frame=cut.cloneNode(true)
  strip.className='shutter';strip.setAttribute('aria-hidden','true')
  if(!studio)frame.querySelector('defs').remove()
  strip.style.clipPath='inset(0 '+((6-i)*100/7-.06)+'% 0 '+(i*100/7-.06)+'%)'
  strip.append(frame);person.append(strip)
  const direction=i%2?-1:1
  anims.push(strip.animate([
   {transform:'translateY('+direction*94+'%)',opacity:0},
   {transform:'translateY('+direction*22+'%)',opacity:1,offset:.4},
   {transform:'translateY(0)',opacity:1}
  ],{delay:80+Math.abs(i-3)*94,duration:830,easing:'cubic-bezier(.2,.65,.22,1)',fill:'both'}))
  anims.push(frame.animate([{filter:'brightness(2.6) contrast(1.2)',scale:'1.22'},{filter:getComputedStyle(cut).filter,scale:'1'}],{duration:1200,fill:'both',easing:'cubic-bezier(.2,.6,.25,1)'}))
 }
 anims.push($('.halo').animate([{scale:'.1',opacity:0},{scale:'1.05',opacity:1,offset:.6},{scale:'1',opacity:1}],{duration:1360,easing:'ease-out'}))
 anims.push(sign.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{delay:850,duration:1050,fill:'both',easing:'ease-out'}))
 timeout=setTimeout(settle,1950)
}
function switchPhoto(){
 settle()
 const studio=person.classList.toggle('studio-shot')
 swap.querySelector('span').textContent=studio?'01 / Studio':'02 / Original'
 swap.setAttribute('aria-label',studio?'Show original photo':'Show studio portrait')
 expose()
}
swap.onclick=switchPhoto
const opening=$('#autograph')
document.body.classList.add('ready')
let enterTimer,exitTimer
function endIntro(){
 clearTimeout(enterTimer);clearTimeout(exitTimer)
 document.body.classList.remove('signing')
 opening.className=''
}
function playIntro(){
 endIntro()
 if(!motion)return
 void opening.offsetWidth
 document.body.classList.add('signing')
 opening.className='writing'
 enterTimer=setTimeout(()=>{
  document.body.classList.remove('signing')
  opening.classList.add('leaving')
  expose()
  exitTimer=setTimeout(endIntro,480)
 },1390)
}
opening.onclick=endIntro
$('#replay').onclick=playIntro
if(motion&&(!location.hash||location.hash==='#home')&&scrollY<20)playIntro()
for(const event of ['wheel','keydown','touchmove','scroll'])addEventListener(event,()=>{if(opening.className)endIntro()},{passive:true})
const switches=all('.switches button'),views=all('.stackView')
switches.forEach((button,i)=>{
 button.onclick=()=>{
  switches.forEach((item,j)=>item.setAttribute('aria-pressed',i===j))
  views.forEach((view,j)=>view.hidden=i!==j)
  if(motion)views[i].animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260})
 }
 views[i].querySelector('a').onclick=()=>$('#projectChoices').children[i].click()
})
function fallback(){
 settle();person.classList.remove('studio-shot');swap.hidden=true
}
photo.onerror=fallback
if(photo.complete&&!photo.naturalWidth)fallback()
let ac
$('#sound').onclick=e=>{
 ac??=new AudioContext();ac.resume()
 let on=e.target.textContent==='Sound off'
 e.target.textContent=on?'Sound on':'Sound off';e.target.setAttribute('aria-pressed',on)
}
document.addEventListener('click',e=>{
 if(!ac||$('#sound').textContent!=='Sound on'||!e.target.closest('button,summary,a'))return
 const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 osc.frequency.value=800;osc.frequency.exponentialRampToValueAtTime(130,t+.065)
 g.gain.value=.065;g.gain.exponentialRampToValueAtTime(.0001,t+.08);osc.connect(g).connect(ac.destination);osc.start();osc.stop(t+.09)
})
$('#light').onclick=()=>{$('#light').textContent=document.body.classList.toggle('day')?'☾':'☼'}
all('.card').forEach((card,i)=>card.addEventListener('click',()=>{
 const s=$('#story'),out=el('output')
 $('#project').scrollTop=0
 if(!i){
 const stack=el('div');stack.className='stack open'
 ;[['Documents','Cloudflare R2 stores uploaded files.'],['Identity & data','Supabase authenticates users and stores workspace data.'],['Agent API','FastAPI coordinates retrieval, model calls and tools.'],['Student workspace','KARNA connects notes, study plans and career tools.']].forEach(([name,info],j)=>{
 let layer=button(name,()=>{out.textContent=info;stack.classList.add('open')});layer.style.setProperty('--i',1.5-j);stack.append(layer)
 })
 out.textContent='Select a layer to explore OPAI.'
 const toggle=button('Collapse layers',()=>toggle.textContent=stack.classList.toggle('open')?'Collapse layers':'Expand layers')
 s.append(stack,toggle,out)
 }else if(i===1){
 let img=el('img');img.src='civic.webp';img.alt='Civic-IQ features';s.append(img)
 let choose=el('select');choose.setAttribute('aria-label','Sample city complaint')
 for(let a of ['Blocked drain','Broken streetlight','Pothole'])choose.add(new Option(a))
 choose.onchange=()=>out.textContent='Sample routing → '+['Sanitation','Electrical services','Road maintenance'][choose.selectedIndex];choose.onchange();s.append(choose,out)
 }else if(i===2){
 let box=el('div');box.className='simulation';box.innerHTML='<i>01</i>';s.append(box,'Illustrative tracking preview')
 }else{
 let j=0;const flow=['Read context','Infer next action','Check result'];s.append(button('Step through example →',()=>out.textContent=flow[j++%3]),out)
 }
}))
const film=$('#film'),video=$('#film video')
all('.films button').forEach(b=>b.onclick=()=>{video.src=b.dataset.src+'.mp4';film.showModal();video.play().catch(()=>{})})
film.onclose=()=>video.pause()
const answers=[
 ['Projects work portfolio built','Tiru founded OPAI, led Civic-IQ and built prototypes for video analytics and AI workflows.','work'],
 ['OPAI karna founder student','OPAI brings study planning, documents and career tools together. KARNA uses context from the student’s workspace.','work'],
 ['Civic IQ hackathon','Civic-IQ routes city complaints to the relevant team. It placed 91st among 1,500+ teams.','about'],
 ['IBVAP vision tracking','IBVAP explores object tracking and virtual fences using YOLOv8 and FastAPI.','work'],
 ['Skills stack python java expertise','Tiru works with Python, Java, TypeScript, React, FastAPI, Supabase and retrieval systems.','toolkit'],
 ['Research llm retrieval agents','Tiru wants to test whether retrieval or multiple agents reduce errors on the same tasks.','research'],
 ['Availability available hire internship contact email collaboration','Tiru is open to AI engineering internships, open source and 2–3 months of remote undergraduate research. Email tiruvenkatesh123@gmail.com.','contact'],
 ['Education college university degree who about','Tiru Venkatesh is a CSE student at JNTU Narasaraopeta, class of 2029, and founder of OPAI.','about'],
 ['Reels creator lockintiru instagram','@lockintiru shares motion and 3D experiments, including VELOCITY and Aurel.','studio'],
 ['Github kubeflow open source gsoc','Tiru’s Kubeflow PR #212 covers retry-safe LLM evaluation. He’s exploring AI infrastructure for GSoC 2027.','about']
]
const guide=$('#guide'),ask=$('#ask'),log=$('#log'),input=$('#guide input')
function toggleGuide(){guide.hidden=!guide.hidden;ask.hidden=!guide.hidden;ask.setAttribute('aria-expanded',!guide.hidden);if(!guide.hidden)input.focus();else ask.focus({preventScroll:true})}
ask.onclick=$('#guide>button').onclick=toggleGuide
function reply(q){
 let rank=0,best
 for(let [words,a,id] of answers){
 let score=words.toLowerCase().split(' ').reduce((s,w)=>s+(q.toLowerCase().split(/[^a-z0-9]+/).includes(w)?w.length:0),0)
 if(score>rank){best=[a,id];rank=score}
 }
 let line=el('p'),link=el('a');line.textContent=q;line.style.opacity=.65
 log.append(line,best?.[0]||'I only know this portfolio. Try OPAI, education, research or availability.')
 if(best){link.href='#'+best[1];link.textContent=' View '+best[1]+' ↗';link.onclick=toggleGuide;log.append(link)}
 input.value='';log.scrollTop=log.scrollHeight
}
for(let q of ['Projects','Skills','Research','Availability'])$('#chips').append(button(q,()=>reply(q)))
$('#guide form').onsubmit=e=>{e.preventDefault();reply(input.value)}
let code=''
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!guide.hidden)toggleGuide()
 if(e.target.tagName!=='INPUT'&&(code=(code+e.key).slice(-4).toLowerCase())==='tiru')$('#debug').hidden=!$('#debug').hidden
})
const net=$('#research'),mx=$('#glow').style
let x=-900,y=-900
addEventListener('pointermove',e=>{
 x=e.clientX;y=e.clientY

 if(motion){mx.setProperty('--x',x+'px');mx.setProperty('--y',y+'px')}
})
for(let a of all('#contact a')){a.onpointermove=e=>{if(motion)a.style.translate=(e.offsetX-a.offsetWidth/2)*.08+'px '+(e.offsetY-a.offsetHeight/2)*.2+'px'};a.onpointerleave=()=>a.style.translate=''}
const letters=[]
if(motion)for(let word of all('h1 span')){
 let t=word.textContent;word.textContent=''
 for(let ch of t){let b=el('b');b.textContent=ch;word.append(b);letters.push({b,v:0,d:0})}
}
dispatchEvent(new Event('resize'))
const nodes=Array.from({length:88},()=>[Math.random(),Math.random(),Math.random()*6])
function draw(box,t){
 let rect=box.getBoundingClientRect()
 if(rect.top>innerHeight||rect.bottom<0)return
 let w=box.clientWidth,h=box.clientHeight,c=box.querySelector('canvas'),ctx=c.getContext('2d')
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 ctx.clearRect(0,0,w,h)
 let points=[]
 { let u=x-rect.left,v=y-rect.top
 points=nodes.map(([a,b,p])=>{
 let px=a*w+Math.sin(t+p)*20,py=b*h+Math.cos(t+p)*22,d=Math.hypot(px-u,py-v)
 let k=motion?Math.max(0,1-d/195)*.35:0
 return [px+(u-px)*k,py+(v-py)*k]
 })
 if(motion)points.push([u,v])
 }
 const threshold=Math.min(w*.34,220)
 ctx.fillStyle=ctx.strokeStyle=document.body.classList.contains('day')?'#426400':'#ceff5b'
 points.forEach(([a,b],i)=>{
 ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(a,b,2.2,0,7);ctx.fill()
 for(let j=0;j<i;j++){
 let [u,v]=points[j],d=Math.hypot(a-u,b-v)
 if(d>threshold)continue
 ctx.globalAlpha=(1-d/threshold)*.5;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.stroke()
 }
 })
}
let last=0
function loop(now){
 if(scrollY<innerHeight)for(let l of letters){
 const r=l.b.getBoundingClientRect(),distance=Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y)
 l.v=(l.v+(-Math.max(0,1-distance/155)*31-l.d)*.115)*.79;l.d+=l.v;l.b.style.translate='0 '+l.d+'px'
 }
 if(now-last>30){
 draw(net,motion?now*.0005:0)
 let a=$('.about h2'),r=a.parentElement.getBoundingClientRect()
 if(motion&&innerWidth>760&&r.top<innerHeight&&r.bottom>0){
 let p=(r.top+r.height/2-innerHeight/2)/innerHeight
 a.style.transform='perspective(850px) translateY('+(-p*68)+'px) rotateY('+p*30+'deg) scale('+(1-p*.14)+')'
 }
 if(!$('#debug').hidden)$('#debug').textContent='V6 / '+innerWidth+'×'+innerHeight+' / Scroll '+Math.round(scrollY)+' / '+(motion?'Motion':'Reduced')
 last=now
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)

function choices(container, panel, labels){
 const items=all(panel+' > article')
 const buttons=labels.map((label,i)=>{
  const b=button(label,()=>{
   items.forEach((item,j)=>{
    item.hidden=i!==j
    buttons[j].setAttribute('aria-pressed',i===j)
   })
   if(motion)items[i].animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320})
  })
  b.setAttribute('aria-pressed',i===0)
  $(container).append(b)
  return b
 })
}
choices('#projectChoices','#notes',['OPAI','Civic-IQ','IBVAP','RealMind'])
choices('#studyChoices','#study',['Baseline','Retrieval','Review'])
answers.push(
 ['journey story career background','Tiru started with web development, led Civic-IQ and now works on OPAI while documenting his experiments through Tiru Builds.','journey'],
 ['machine failure quantum qiskit','Tiru explored a ZZ feature map and quantum kernels for machine failure prediction with Qiskit.','work'],
 ['realmind inference','RealMind explores how to interpret a request, choose a tool and check the result.','work'],
 ['syllabus study baseline evaluation citations','Tiru proposes comparing a model alone, retrieval, and retrieval with a reviewer on the same syllabus questions.','research'],
 ['awards promptwars achievements rank','Civic-IQ ranked 91st among 1,500+ teams. Tiru also reached the top 400 in PromptWars Virtual Challenge 3.','milestones'],
 ['future goals vision next','Tiru wants OPAI to help students find gaps in their understanding and practise independently.','vision']
)
