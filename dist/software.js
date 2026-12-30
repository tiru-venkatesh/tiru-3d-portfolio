import * as T from './three.js'
export function software(canvas,root){
const ctx=canvas.getContext('2d')
let depth,img
return {setSize(w,h){
const s=Math.min(1.35,960/h)
canvas.width=w*s;canvas.height=h*s;depth=new Float32Array(canvas.width*canvas.height);img=ctx.createImageData(canvas.width,canvas.height)
},render(){
const W=canvas.width,H=canvas.height,S=H/5.32,data=img.data
depth.fill(-100);data.fill(0);root.updateMatrixWorld(true)
root.traverseVisible(m=>{
if(!m.isMesh)return
const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,idx=g.index?.array
if(!p)return
const a=m.matrixWorld.elements,b=new T.Matrix3().getNormalMatrix(m.matrixWorld).elements
const mat=Array.isArray(m.material)?m.material[0]:m.material
const col=(mat.color||new T.Color()).clone().convertLinearToSRGB()
const v=m.userData.transformed??=new Float32Array(p.count*6)
for(let i=0,j=0;i<p.count;i++,j+=6){
let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
v[j]=W*.5+S*(a[0]*x+a[4]*y+a[8]*z+a[12])
v[j+1]=H*.5-S*(a[1]*x+a[5]*y+a[9]*z+a[13])
v[j+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
x=n?.getX(i)||0;y=n?.getY(i)||0;z=n?.getZ(i)||0
v[j+3]=b[0]*x+b[3]*y+b[6]*z;v[j+4]=b[1]*x+b[4]*y+b[7]*z;v[j+5]=b[2]*x+b[5]*y+b[8]*z
}
for(let i=0;i<(idx?.length??p.count);i+=3){
const A=(idx?idx[i]:i)*6,B=(idx?idx[i+1]:i+1)*6,C=(idx?idx[i+2]:i+2)*6
const X=v[A],Y=v[A+1],u=v[B]-X,r=v[B+1]-Y,f=v[C]-X,h=v[C+1]-Y,d=u*h-r*f
if(d>=-.000001)continue
const x0=Math.max(0,Math.ceil(Math.min(X,v[B],v[C]))),x1=Math.min(W-1,Math.max(X,v[B],v[C])),y0=Math.max(0,Math.ceil(Math.min(Y,v[B+1],v[C+1]))),y1=Math.min(H-1,Math.max(Y,v[B+1],v[C+1]))
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
const l=((x-X)*h-(y-Y)*f)/d,k=((y-Y)*u-(x-X)*r)/d,j=1-k-l
if(j<-.00001||k<-.00001||l<-.00001)continue
const z=j*v[A+2]+l*v[B+2]+k*v[C+2],o=x+y*W
if(z<=depth[o])continue
depth[o]=z
let nx=j*v[A+3]+l*v[B+3]+k*v[C+3],ny=j*v[A+4]+l*v[B+4]+k*v[C+4],nz=j*v[A+5]+l*v[B+5]+k*v[C+5]
const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+.0000001)
nx*=inv;ny*=inv;nz*=inv
let light=.61+.13*ny+.44*Math.max(0,-.57*nx+.67*ny+.51*nz),edge=Math.max(0,nx-.55*nz)*60
let R=col.r*255*light+edge,G=col.g*255*light+edge*.32,Bb=col.b*255*light
if(mat.name==='Platinum'||mat.name==='Vermilion'){
 const q=.5-.21*(H*.5-y)/S+.098*(x-W*.5)/S+.22*nx-.16*ny
 const edge=Math.pow(Math.max(0,1-Math.abs(nz)),1.5)
 const soft=Math.exp(-Math.pow((q-.348)*8,2)),glint=Math.exp(-Math.pow((q-.565)*34,2)),dark=Math.exp(-Math.pow((q-.475)*13,2))
 const strip=.5+.5*Math.sin(13*ny+6*nx+5*z)
 const t=255*((1-edge)*(.41+.53*soft+.47*glint-.36*dark+.27*Math.sin(q*11))+edge*(.09+.83*strip))
 R=.96*t+5;G=t+5;Bb=1.06*t+5
 if(mat.name==='Vermilion'){
 const orange=255*(.69+.48*soft+.29*ny-.35*edge+.44*edge*strip),shine=255*(.28*glint+.13*soft+.4*edge*strip)
 R=.95*orange+shine;G=.266*orange+.57*shine;Bb=.029*orange+.28*shine
 }
}
data[o*4]=R;data[o*4+1]=G;data[o*4+2]=Bb;data[o*4+3]=255
}
}
})
ctx.putImageData(img,0,0)
}}
}
