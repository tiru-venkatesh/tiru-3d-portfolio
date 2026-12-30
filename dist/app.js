const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],reduced=matchMedia('(prefers-reduced-motion:reduce)')
const title=$('h1'),poster=$('.poster'),home=$('#home')
function size(){
 const mobile=innerWidth<=760
 title.style.setProperty('--sx',document.documentElement.clientWidth*.902/(mobile?title.lastElementChild.offsetWidth:title.offsetWidth))
}
document.fonts.ready.then(size);addEventListener('resize',size);size()
for(const [name,n] of [['city',144],['wave',48]])for(let i=0;i<n;i++){
 const el=document.createElement('i')
 el.style.cssText='--r:'+i*3.75+'deg;--d:-'+(i*1.31%7)+'s'
 $('#'+name).append(el)
}
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 if(!reduced.matches)target.animate([{opacity:0,transform:'translateY(48px)'},{opacity:1,transform:'none'}],{duration:740,easing:'cubic-bezier(.17,.8,.24,1)'})
 reveal.unobserve(target)
}),{threshold:.1})
all('article,details').forEach(e=>reveal.observe(e))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
all('.card').forEach((card,i)=>card.onclick=()=>{
 $('#story').replaceChildren(all('template')[i].content.cloneNode(true))
 $('#project').showModal()
})
let play=false,frame=0,origin=0,start=0
function stop(){if(play&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});play=false;document.body.classList.remove('tour');$('#play').textContent='▶ Tour';cancelAnimationFrame(frame)}
function tour(now){
 if(!play)return
 const end=document.documentElement.scrollHeight-innerHeight,t=Math.min(1,(now-start)/(96000*(1-origin/end)))
 window.scrollTo({top:origin+(end-origin)*t,behavior:'instant'})
 if(t<1)frame=requestAnimationFrame(tour);else stop()
}
$('#play').onclick=()=>{
 if(play)return stop()
 document.documentElement.requestFullscreen?.().catch(()=>{});start=performance.now();origin=scrollY+innerHeight>=document.documentElement.scrollHeight-10?0:scrollY
 document.body.classList.add('tour');play=true;$('#play').textContent='Ⅱ Pause';frame=requestAnimationFrame(tour)
}
for(const name of ['wheel','touchstart','pointerdown','keydown'])addEventListener(name,e=>{if(e.target!==$('#play'))stop()},{passive:true})
function progress(){if(!reduced.matches)poster.style.setProperty('--t',Math.min(1,scrollY/(home.offsetHeight*.6)))}
addEventListener('scroll',progress,{passive:true});progress()
poster.onpointermove=e=>{if(reduced.matches)return
 const k=e.clientX/innerWidth-.5
 poster.style.setProperty('--mx',k*30+'px');poster.style.setProperty('--ry',k*15+'deg')
}
poster.onpointerleave=()=>{poster.style.setProperty('--mx','0px');poster.style.setProperty('--ry','0deg')}
$('#lab').onclick=()=>$('#viewer').showModal()
const canvas=$('#viewer canvas'),file=$('#viewer input')
let renderer,root,scene,camera
function render(){
 if(!root||!$('#viewer').open)return
 const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h
 camera.right=2.66*Math.max(aspect,1);camera.left=-camera.right;camera.top=camera.right/aspect;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 renderer.setSize(w,h,false);renderer.render(scene,camera)
}
$('#viewer').addEventListener('toggle',render);addEventListener('resize',render)
file.onchange=async()=>{
 const f=file.files[0];if(!f)return
 $('#status').textContent='Opening model…'
 try{
 const buf=await f.arrayBuffer(),dv=new DataView(buf)
 if(dv.getUint32(0,true)!==0x46546c67)throw Error()
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,dv.getUint32(12,true))))
 if([...(meta.buffers||[]),...(meta.images||[])].some(i=>i.uri&&!i.uri.startsWith('data:')))throw Error()
 const T=await import('./three.js'),{GLTFLoader}=await import('./GLTFLoader.js')
 const obj=(await new GLTFLoader().parseAsync(buf,'')).scene,box=new T.Box3().setFromObject(obj),r=box.getSize(new T.Vector3()).length()
 if(!r)throw Error()
 if(!renderer){
 scene=new T.Scene();root=new T.Group();camera=new T.OrthographicCamera(-3,3,3,-3,.01,100);camera.position.z=9
 const light=new T.DirectionalLight(0xffffff,3);light.position.set(3,4,6);scene.add(root,light,new T.HemisphereLight(0xffffff,0x777777,2))
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{renderer=(await import('./software.js')).software(canvas,root)}
 }
 obj.position.sub(box.getCenter(new T.Vector3()));root.clear();root.add(obj);root.rotation.set(0,0,0);root.scale.setScalar(4.95/r)
 render();$('#status').textContent=f.name
 }catch{$('#status').textContent='Choose an uncompressed GLB with embedded textures.'}
}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{if(root&&canvas.hasPointerCapture(e.pointerId)){root.rotation.y+=e.movementX*.015;root.rotation.x+=e.movementY*.015;render()}}
