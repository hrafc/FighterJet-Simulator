export const RUNWAY={x:0,z:0,w:75,l:3400,y:18};export const CARRIER={x:8500,z:5400,y:19};export const SIZE=2200;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const mix=(a,b,t)=>a+(b-a)*t;
export function terrainHeight(x,z){const r=Math.hypot(x*.78,z),island=1-clamp((r-3900)/2800,0,1);const wave=Math.sin(x*.0014+Math.cos(z*.001))*Math.cos(z*.00115)+.43*Math.sin(x*.0031-z*.0027)+.21*Math.cos(x*.008+z*.004);const ridge=Math.max(0,Math.sin(x*.00055+z*.00035)*Math.cos(z*.00051-x*.00023));const mountains=Math.max(0,Math.sin(x*.00074-z*.00042)+.45)*Math.max(0,Math.sin(z*.00057+x*.00031)+.35)*480;let h=(30+wave*45+ridge*160+mountains)*island-32*(1-island);if(r>6900){const ix=Math.round(x/15000),iz=Math.round(z/15000);if(ix!==0||iz!==0){const ox=ix*15000+Math.sin(ix*4.3+iz)*1700,oz=iz*15000+Math.cos(iz*3.1-ix)*1300,rr=Math.hypot((x-ox)*.85,z-oz);const mask=1-clamp((rr-2100)/2200,0,1);h=Math.max(h,(25+wave*55+ridge*250+mountains*1.6)*mask-38*(1-mask));}}const flat=clamp((Math.max(Math.abs(x)-350,Math.abs(z)-1830)-80)/580,0,1);h=mix(18,h,flat*flat*(3-2*flat));return h}
export function carrierPosition(t){return{x:CARRIER.x+Math.sin(t*.012)*390,z:CARRIER.z-Math.sin(t*.008)*1100,y:CARRIER.y}}
export function groundAt(x,z,carrier){if(carrier&&Math.abs(x-carrier.x)<24&&Math.abs(z-carrier.z)<160)return {y:carrier.y,deck:true,runway:true};return {y:Math.max(0,terrainHeight(x,z)),runway:Math.abs(x)<RUNWAY.w*.5&&Math.abs(z)<RUNWAY.l*.5,deck:false}}
export function createWorld(T,scene,quality){const g=new T.Group();scene.add(g);const chunks=new Map(),tmp=new T.Object3D(),color=new T.Color(),landMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});// A single world-space water surface, with analytic antialiasing and the same depth/fog as land.
const seaMat=new T.ShaderMaterial({fog:true,extensions:{derivatives:true},uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0},sun:{value:new T.Vector3(.4,.7,-.3)},day:{value:1}}]),vertexShader:`
#include <common>
#include <logdepthbuf_pars_vertex>
#include <fog_pars_vertex>
varying vec3 vWorld;
void main(){
 vWorld=(modelMatrix*vec4(position,1.)).xyz;
 vec4 mvPosition=viewMatrix*vec4(vWorld,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <logdepthbuf_vertex>
 #include <fog_vertex>
}`,fragmentShader:`
#include <common>
#include <logdepthbuf_pars_fragment>
#include <fog_pars_fragment>
varying vec3 vWorld;uniform float time;uniform vec3 sun;uniform float day;
// Fade waves before their screen-space frequency exceeds the pixel sampling rate.
float waveWeight(float phase){return 1.-smoothstep(.65,2.4,fwidth(phase));}
void main(){
 #include <logdepthbuf_fragment>
 vec2 p=vWorld.xz;
 float a=p.x*.095+p.y*.052+time*1.2;
 float b=p.x*.041-p.y*.065-time*.9;
 float wa=waveWeight(a),wb=waveWeight(b);
 float detail=1.-smoothstep(600.,4500.,distance(cameraPosition,vWorld));
 wa*=detail;wb*=detail;
 float w=sin(a)*wa+sin(b)*wb;
 vec3 n=normalize(vec3(.065*cos(a)*wa,1.,.065*cos(b)*wb));
 vec3 v=normalize(cameraPosition-vWorld);
 float f=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float spec=pow(max(dot(reflect(-sun,n),v),0.),mix(16.,38.,detail));
 vec3 c=mix(vec3(.012,.065,.09),vec3(.16,.27,.34),f)*(.18+.82*day)+vec3(1.,.8,.51)*spec*.18*day+w*.003;
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`});const sea=new T.Mesh(new T.PlaneGeometry(200000,200000),seaMat);sea.rotation.x=-Math.PI/2;sea.position.y=0;sea.frustumCulled=false;g.add(sea);
const bark=new T.MeshStandardMaterial({color:0x64513c}),pine=new T.MeshStandardMaterial({color:0x234c36,roughness:1}),treeGeo=new T.ConeGeometry(1,1,7),trunkGeo=new T.CylinderGeometry(.13,.25,1,5);const buildingMat=new T.MeshStandardMaterial({color:0x657077,roughness:.7,metalness:.2});const boxGeo=new T.BoxGeometry(1,1,1);
function addBox(parent,x,y,z,w,h,d,mat){const m=new T.Mesh(boxGeo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const asphalt=new T.MeshStandardMaterial({color:0x343b3c,roughness:.95}),white=new T.MeshStandardMaterial({color:0xc0c7be,roughness:.9}),light=new T.MeshBasicMaterial({color:0x8bcfff}),hangMat=new T.MeshStandardMaterial({color:0x59666b,metalness:.4,roughness:.6});addBox(g,0,18.05,0,75,.22,3400,asphalt);for(let z=-1570;z<1640;z+=110)addBox(g,0,18.22,z,1.8,.07,48,white);for(const s of [-1,1]){addBox(g,s*35,18.23,0,.7,.07,3350,white);for(let z=-1650;z<1700;z+=100)addBox(g,s*38,18.5,z,.55,.4,.55,light)}for(const z of [-1610,1610])for(let x=-28;x<=28;x+=7)addBox(g,x,18.23,z,3.8,.07,45,white);addBox(g,130,18.1,400,210,.16,280,asphalt);for(let i=0;i<5;i++){addBox(g,220,32,-600+i*235,100,28,95,hangMat);addBox(g,169,30,-600+i*235,3,23,75,asphalt)}addBox(g,300,42,850,22,48,22,hangMat);addBox(g,300,69,850,32,8,32,buildingMat);
const carrier=new T.Group();g.add(carrier);const hullMat=new T.MeshStandardMaterial({color:0x36434c,metalness:.4,roughness:.75});addBox(carrier,0,-9,0,42,17,290,hullMat);addBox(carrier,0,-.5,0,48,1,320,asphalt);addBox(carrier,17,8,62,11,16,35,hangMat);addBox(carrier,17,19,62,2,13,2,white);for(let z=-145;z<145;z+=30)addBox(carrier,0,.1,z,1,.08,16,white);for(const s of [-1,1])for(let z=-145;z<145;z+=25)addBox(carrier,s*22,.3,z,.7,.5,.7,light);
function rand(x,z,n){const q=Math.sin(x*127.1+z*311.7+n*74.7)*43758.5453;return q-Math.floor(q)}
// Keep the same grid at every render distance: adjacent tiles share exact heights and normals.
const sandColor=new T.Color(0xb7aa83),grassColor=new T.Color(0x52734c),rockColor=new T.Color(0x747c6c),snowColor=new T.Color(0xc3c9c7);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function chunk(ix,iz){
 const group=new T.Group();
 const cx=ix*SIZE,cz=iz*SIZE,half=SIZE/2;
 const minRadius=Math.hypot(Math.max(0,Math.abs(cx)-half)*.78,Math.max(0,Math.abs(cz)-half));
 let possible=minRadius<=6700;
 if(!possible){for(let i=Math.round(cx/15000)-1;i<=Math.round(cx/15000)+1&&!possible;i++)for(let j=Math.round(cz/15000)-1;j<=Math.round(cz/15000)+1;j++){
  if(!i&&!j)continue;const ox=i*15000+Math.sin(i*4.3+j)*1700,oz=j*15000+Math.cos(j*3.1-i)*1300;
  if(Math.hypot(Math.max(0,Math.abs(cx-ox)-half)*.85,Math.max(0,Math.abs(cz-oz)-half))<=4300){possible=true;break}
 }}
 if(!possible)return group;
 const N=40,geo=new T.PlaneGeometry(SIZE,SIZE,N,N);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,cols=new Float32Array(p.count*3),norms=new Float32Array(p.count*3);let land=0;
 for(let i=0;i<p.count;i++){
  const x=ix*SIZE-SIZE/2+(i%(N+1))*SIZE/N,z=iz*SIZE-SIZE/2+Math.floor(i/(N+1))*SIZE/N,h=terrainHeight(x,z);
  p.setXYZ(i,x-ix*SIZE,h,z-iz*SIZE);if(h>=0)land++;
  color.copy(sandColor).lerp(grassColor,smooth(1,23,h)).lerp(rockColor,smooth(350,480,h)).lerp(snowColor,smooth(680,800,h));
  // Broad continuous ground coloration, rather than random high-frequency vertex noise.
  color.multiplyScalar(.94+.035*Math.sin(x*.006+z*.003)+.025*Math.cos(z*.009-x*.004));
  color.toArray(cols,i*3);
  const d=12,nx=terrainHeight(x-d,z)-terrainHeight(x+d,z),nz=terrainHeight(x,z-d)-terrainHeight(x,z+d),len=Math.hypot(nx,2*d,nz);
  norms.set([nx/len,2*d/len,nz/len],i*3);
 }
 if(!land){geo.dispose();return group}
 geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.setAttribute('normal',new T.BufferAttribute(norms,3));
 geo.computeBoundingBox();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,landMat);mesh.position.set(ix*SIZE,0,iz*SIZE);mesh.receiveShadow=true;group.add(mesh);
const count=quality().graphics==='Low'?65:170,trees=[],city=[];for(let i=0;i<count;i++){const x=(ix+(rand(ix,iz,i*4)-.5))*SIZE,z=(iz+(rand(ix,iz,i*4+1)-.5))*SIZE,h=terrainHeight(x,z);if(h<25||h>550||(Math.abs(x)<450&&Math.abs(z)<2000))continue;if(x>1150&&x<2950&&z<-1200&&z>-3100&&h<220){city.push([x,h,z,15+rand(ix,iz,i*4+2)*70]);continue}trees.push([x,h,z,8+rand(ix,iz,i*4+2)*13])}for(const [geom,mat,top] of [[treeGeo,pine,true],[trunkGeo,bark,false]]){if(!trees.length)continue;const m=new T.InstancedMesh(geom,mat,trees.length);trees.forEach(([x,y,z,h],i)=>{tmp.position.set(x,y+h*(top?.63:.22),z);tmp.scale.set(top?h*.30:h*.18,top?h*.80:h*.47,top?h*.30:h*.18);tmp.rotation.set(0,0,0);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)});group.add(m)}if(city.length){const m=new T.InstancedMesh(boxGeo,buildingMat,city.length);city.forEach(([x,y,z,h],i)=>{tmp.position.set(x,y+h/2,z);tmp.scale.set(12+rand(x,z,1)*18,h,15+rand(x,z,2)*15);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)});group.add(m)}return group}
// Stream the outer horizon ahead of the aircraft; retain an extra ring to avoid rebuilding
// tiles repeatedly at boundaries. Limit new work per frame instead of blocking flight.
let last='',queue=[],previousGraphics='';
function removeChunk(k,c){g.remove(c);c.traverse(o=>{if(o.isMesh&&o.geometry!==treeGeo&&o.geometry!==trunkGeo&&o.geometry!==boxGeo)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});chunks.delete(k)}
function build(ix,iz){const k=`${ix},${iz}`;if(chunks.has(k))return;const c=chunk(ix,iz);chunks.set(k,c);g.add(c)}
function update(x,z,t){
 sea.position.x=Math.round(x/SIZE)*SIZE;sea.position.z=Math.round(z/SIZE)*SIZE;seaMat.uniforms.time.value=t;
 const cp=carrierPosition(t);carrier.position.set(cp.x,cp.y,cp.z);
 const ix=Math.round(x/SIZE),iz=Math.round(z/SIZE),settings=quality(),r=Math.max(1,settings.render)+2,key=`${ix},${iz},${r},${settings.graphics}`;
 if(key!==last){
  const first=!last,changed=previousGraphics!==settings.graphics;last=key;previousGraphics=settings.graphics;
  for(const [k,c] of chunks){const [cx,cz]=k.split(',').map(Number);if(changed||Math.max(Math.abs(cx-ix),Math.abs(cz-iz))>r+1)removeChunk(k,c)}
  queue=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const cx=ix+i,cz=iz+j;if(!chunks.has(`${cx},${cz}`))queue.push([cx,cz,i*i+j*j])}
  queue.sort((a,b)=>a[2]-b[2]);
  // Nearby collision/visual terrain is ready immediately at the beginning of a sortie.
  if(first||changed||!chunks.has(`${ix},${iz}`)){while(queue.length&&queue[0][2]<=8){const [cx,cz]=queue.shift();build(cx,cz)}}
 }
 for(let n=0;n<2&&queue.length;n++){const [cx,cz]=queue.shift();build(cx,cz)}
 return cp
}
return {group:g,update,seaMat,carrier};}
export function createHangar(T,scene){const g=new T.Group(),floor=new T.MeshStandardMaterial({color:0x333e43,metalness:.6,roughness:.34}),wall=new T.MeshStandardMaterial({color:0x29343b,metalness:.35,roughness:.7}),beam=new T.MeshStandardMaterial({color:0x58656a,metalness:.6,roughness:.55}),light=new T.MeshBasicMaterial({color:0xe6f4ff});const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=true;g.add(o);return o};box(0,-.1,0,100,.2,110,floor);box(-49,13,0,1,26,110,wall);box(49,13,0,1,26,110,wall);box(0,13,-54,100,26,1,wall);box(0,26,0,100,1,110,wall);for(let z=-50;z<55;z+=10){box(-46,12,z,2,24,1,beam);box(46,12,z,2,24,1,beam);box(0,23,z,95,1,1,beam);for(const x of [-24,0,24])box(x,22.3,z,7,.2,.6,light)}for(const s of [-1,1])box(s*13,.02,0,.12,.03,75,new T.MeshBasicMaterial({color:0xd9b94e}));for(let i=0;i<8;i++)box(-40,1.5,-38+i*8,3,3,3,beam);scene.add(g);return g}
