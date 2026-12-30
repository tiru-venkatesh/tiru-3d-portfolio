const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const band = document.querySelector('.typeBand')
const track = band.firstElementChild
const scenes = new Map()
const clamp = n => Math.min(1,Math.max(0,n))

// Keep the heading, links and emphasis intact. Only animate the text inside them.
function wordsOf(node){
 const words=[]
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 const texts=[]
 while(walker.nextNode())texts.push(walker.currentNode)
 for(const text of texts){
  const parts=text.data.split(/(\s+)/)
  text.replaceWith(...parts.map(part=>{
   if(!part.trim()||part==='?')return part
   const span=document.createElement('span')
   span.className='typeWord'
   span.textContent=part
   words.push(span)
   return span
  }))
 }
 return words
}
for(const el of document.querySelectorAll('main h2, main h3, main .lead')){
 const lead=el.classList.contains('lead')
 const words=wordsOf(el)
 scenes.set(el,(top,height,vh)=>{
  const distance=Math.min(vh*.38,Math.max(130,height*.8+85))
  const progress=clamp((vh-top)/distance)
  words.forEach((word,i)=>{
   const stagger=lead ? .69 : .36
   const delay=stagger*i/Math.max(1,words.length-1)
   const t=clamp((progress-delay)/(1-stagger))
   const ease=1-(1-t)**3
   word.style.setProperty('--alpha',lead ? .58+.42*t : .12+.88*ease)
   if(!lead)word.style.setProperty('--lift',((1-ease)*.37)+'em')
  })
 })
}
scenes.set(band,(top,height,vh)=>{
 const t=clamp((vh-top)/(vh+height))
 const width=track.firstElementChild.getBoundingClientRect().width
 track.style.transform='translate3d('+(-width*(.1+t*.92))+'px,0,0)'
 track.style.setProperty('--spin',(t*80)+'deg')
})
let frame=0
function update(){
 frame=0
 if(reduced.matches)return
 const vh=innerHeight
 const bounds=Array.from(scenes,([el,paint])=>[paint,el.getBoundingClientRect()])
 for(const [paint,rect] of bounds){
  if(rect.bottom>=-80&&rect.top<=vh+80)paint(rect.top,rect.height,vh)
 }
}
function schedule(){
 if(!frame&&!reduced.matches)frame=requestAnimationFrame(update)
}
for(const name of ['scroll','resize','pageshow'])addEventListener(name,schedule,{passive:true})
new ResizeObserver(schedule).observe(document.body)
reduced.addEventListener('change',schedule)
document.fonts.ready.then(schedule)
update()
