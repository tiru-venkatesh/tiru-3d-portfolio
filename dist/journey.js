const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n)}
const home=$('#home'),poster=$('.poster'),person=$('#person'),deck=$('#deck'),grid=$('#deck .grid')
const cards=all('#deck .card'),count=$('#count'),work=$('#work'),steel=$('.steel')
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),wide=matchMedia('(min-height:640px)')
const colors=['#7054d330','#92cb422d','#00a18928','#ed573628']
let index=0,scheduled=false,active=false
function enable(){
 active=!reduce.matches&&wide.matches
 document.body.classList.toggle('cinema',active)
 request()
}
function camera(){
 if(!active)return
 const bounds=home.getBoundingClientRect()
 if(bounds.bottom<0||bounds.top>innerHeight)return
 const progress=clamp(-bounds.top/Math.max(1,home.offsetHeight-poster.offsetHeight))
 const studio=person.classList.contains('studio-shot')
 const move=smooth(progress/.62),zoom=smooth((progress-.08)/.68)
 const centerX=person.offsetLeft+person.offsetWidth*.06
 const centerY=person.offsetTop+person.offsetHeight*.25
 const style=poster.style
 style.setProperty('--fade',1-smooth(progress/.32))
 style.setProperty('--dx',((poster.clientWidth*.5-centerX)*move)+'px')
 style.setProperty('--dy',((poster.clientHeight*.5-centerY)*move)+'px')
 style.setProperty('--zoom',Math.exp(zoom*2.17))
 style.setProperty('--turn',(-5*Math.sin(move*Math.PI))+'deg')
 style.setProperty('--reflection',smooth((progress-.17)/.32))
 style.setProperty('--portal',smooth((progress-(studio ? .49 : .22))/(studio ? .23 : .35)))
 style.setProperty('--orbScale',.65+.35*smooth((progress-.51)/.41))
 const hidden=progress>.32
 if($('.frames').inert!==hidden)for(const el of all('.frames,.explore'))el.inert=hidden
}
cards.forEach((card,i)=>{
 card.style.setProperty('--i',i)
 card.querySelector('.caption').dataset.number='0'+(i+1)
 card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))go(i)})
})
function metrics(){
 const style=getComputedStyle(deck)
 const top=parseFloat(style.getPropertyValue('--stackTop')),offset=parseFloat(style.getPropertyValue('--offset'))
 const stride=cards[0].offsetHeight+parseFloat(getComputedStyle(cards[1]).marginTop)-offset
 return {top,stride,y:grid.getBoundingClientRect().top}
}
function go(i){
 const {top,stride,y}=metrics()
 const next=(i+cards.length)%cards.length
 window.scrollTo({top:scrollY+y-top+stride*next,behavior:reduce.matches?'instant':'smooth'})
}
all('.paging button').forEach((b,i)=>b.onclick=()=>go(index+(i?1:-1)))
function stack(){
 const bounds=deck.getBoundingClientRect()
 if(bounds.top>innerHeight||bounds.bottom<0)return
 const {top,stride,y}=metrics(),phase=(top-y)/stride
 const next=Math.max(0,Math.min(3,Math.round(phase)))
 if(next!==index){index=next;count.textContent='0'+(index+1)+' / 04'}
 work.style.setProperty('--tint',reduce.matches?'transparent':colors[index])
 work.style.setProperty('--colorY',(innerHeight*.5-work.getBoundingClientRect().top)+'px')
 cards.forEach((card,i)=>{
  const d=active?clamp(phase-i):0
  card.style.setProperty('--depth',1-d*.045)
  card.style.setProperty('--brightness',1-d*.4)
 })
}
function render(){
 scheduled=false;camera();stack()
 if(!reduce.matches){
  const rect=steel.getBoundingClientRect()
  if(rect.top<innerHeight&&rect.bottom>0)steel.style.setProperty('--shine',clamp((innerHeight-rect.top)/innerHeight)*100+'%')
 }
}
function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
addEventListener('scroll',request,{passive:true})
addEventListener('resize',request)
new ResizeObserver(request).observe(document.body)
new MutationObserver(request).observe(person,{attributeFilter:['class']})
reduce.addEventListener('change',enable);wide.addEventListener('change',enable)
enable()

const title=$('.motionWord'),clip=title.querySelector('video')
title.onclick=()=>$('.films button').click()
async function mask(){
 if(!CSS.supports('mask-image','url("x")'))return
 await document.fonts.load('500px Display')
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=2100;sheet.height=540
 ctx.font='500px Display'
 const m=ctx.measureText('MOTION')
 ctx.scale(2070/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),510/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 ctx.fillText('MOTION',m.actualBoundingBoxLeft+7,m.actualBoundingBoxAscent+8)
 clip.style.maskImage='url('+sheet.toDataURL()+')';clip.style.maskSize='100% 100%'
 title.classList.add('masked')
}
mask().catch(()=>title.classList.remove('masked'))
let visible=false
function playback(){
 if(visible&&!reduce.matches&&!document.hidden&&!$('#film').open)clip.play().catch(()=>{})
 else clip.pause()
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(title)
$('#film').addEventListener('toggle',playback)
reduce.addEventListener('change',playback)
document.addEventListener('visibilitychange',playback)

const notes=all('.paper p'),query=$('#askNotes input')
const keywords=[/\b(stack|stacks|lifo|last in first out)\b/i,/\b(queues?|fifo|first in first out)\b/i,/\b(binary search|sorted|halves)\b/i]
function answer(){
 const matches=keywords.map(r=>r.test(query.value))
 notes.forEach((note,i)=>note.classList.toggle('hit',matches[i]))
 const lines=notes.map((n,i)=>matches[i]?'Line '+(i+1)+' · '+n.textContent:'').filter(Boolean)
 $('#response').textContent=lines.join(' ')||'I couldn’t find that topic in these notes. Try stack, queue or binary search.'
}
$('#askNotes').onsubmit=e=>{e.preventDefault();answer()}
all('#samples button').forEach(b=>b.onclick=()=>{query.value=b.textContent;answer()})

const fine=matchMedia('(hover:hover) and (pointer:fine)')
const tag=document.createElement('span')
tag.id='pointerTag';tag.hidden=true;tag.setAttribute('aria-hidden','true')
document.body.append(tag)
document.addEventListener('pointermove',e=>{
 const target=e.target.closest('.films button,.motionWord,#deck .art')
 tag.hidden=!target||!fine.matches||reduce.matches
 if(tag.hidden)return
 tag.textContent=target.matches('.art')?'Explore ↗':'Play ▶'
 tag.style.left=Math.min(innerWidth-125,e.clientX)+'px'
 tag.style.top=Math.min(innerHeight-62,e.clientY)+'px'
})
for(const event of ['scroll','pointerdown','blur'])window.addEventListener(event,()=>tag.hidden=true,{passive:true})
document.documentElement.onpointerleave=()=>tag.hidden=true
