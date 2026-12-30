import * as T from './dist/three.js'
import fs from 'node:fs'
const gltf={asset:{version:'2.0',generator:'Tiru Motion Studio'},scene:0,scenes:[{nodes:[0,1]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[]}
let bytes=0,data=[]
function acc(arr,width){
 const buf=Buffer.from(new Float32Array(arr).buffer)
 data.push(buf);gltf.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:buf.length});bytes+=buf.length
 let min=Array(width).fill(Infinity),max=Array(width).fill(-Infinity)
 arr.forEach((n,i)=>{min[i%width]=Math.min(min[i%width],n);max[i%width]=Math.max(max[i%width],n)})
 return gltf.accessors.push({bufferView:gltf.bufferViews.length-1,componentType:5126,count:arr.length/width,type:({1:'SCALAR',3:'VEC3',4:'VEC4'})[width],min,max})-1
}
for(const [name,color,metallicFactor,roughnessFactor] of [['Platinum',[.82,.86,.94,1],.83,.18],['Obsidian',[.023,.026,.032,1],.58,.25],['Vermilion',[1,.066,.002,1],.57,.19]]){
 gltf.materials.push({name,pbrMetallicRoughness:{baseColorFactor:color,metallicFactor,roughnessFactor}})
}
const forms=[
 [[-1.72,1.61],[1.72,1.61],[1.413,1.075],[.24,1.075],[.24,.025],[0,-.398],[-.24,.025],[-.24,1.075],[-1.413,1.075]],
 [[-1.696,.814],[-1.09,.814],[0,-1.075],[1.09,.814],[1.696,.814],[.222,-1.72],[-.222,-1.72]]]
function rounded(points){
 const pts=points.map(p=>new T.Vector2(...p)),shape=new T.Shape()
 pts.forEach((v,i)=>{
  const near=q=>v.clone().lerp(q,Math.min(.24,.082/v.distanceTo(q)))
  const a=near(pts[(i+pts.length-1)%pts.length]),b=near(pts[(i+1)%pts.length])
  if(!i)shape.moveTo(a.x,a.y);else shape.lineTo(a.x,a.y)
  shape.quadraticCurveTo(v.x,v.y,b.x,b.y)
 })
 shape.closePath()
 return shape
}
for(let j=0;j<2;j++){
 const primitives=[],center=0
 const shape=rounded(forms[j])
 for(const [Z,depth,bevel,material] of [[j?-.045:.065,.43,.058,j?2:0]]){
 let geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:5,curveSegments:4,steps:1,bevelSize:bevel,bevelThickness:bevel})
 geo.translate(0,0,Z-depth/2)
 const attributes={POSITION:acc(geo.attributes.position.array,3),NORMAL:acc(geo.attributes.normal.array,3)}
 primitives.push({attributes,material})
 }
 const name=j?'V':'T'
 gltf.nodes.push({name,mesh:j,translation:[center,0,0]})
 gltf.meshes.push({name,primitives})
}
const anim={name:'TV Assembly',samplers:[],channels:[]}
const times=acc([0,.45,.83,1.12,1.5,3],1)
for(let j=0;j<2;j++){
 const sign=j?1:-1
 const positions=[1.45,.78,.18,-.055,0,0].flatMap(d=>[0,-sign*d*.76,-sign*d*.52])
 const quats=[1.45,.75,.18,-.075,0,0].flatMap(a=>[0,Math.sin(sign*a/2),0,Math.cos(a/2)])
 for(let [path,arr,width] of [['translation',positions,3],['rotation',quats,4]]){
 anim.channels.push({sampler:anim.samplers.length,target:{node:j,path}})
 anim.samplers.push({input:times,output:acc(arr,width),interpolation:'LINEAR'})
 }
}
gltf.animations=[anim];gltf.buffers.push({byteLength:bytes})
let json=JSON.stringify(gltf);json=json.padEnd(Math.ceil(json.length/4)*4)
const words=(...nums)=>Buffer.from(new Uint32Array(nums).buffer)
fs.writeFileSync('dist/Tiru-TV.glb',Buffer.concat([words(0x46546c67,2,28+json.length+bytes,json.length,0x4e4f534a),Buffer.from(json),words(bytes,0x004e4942),...data]))
