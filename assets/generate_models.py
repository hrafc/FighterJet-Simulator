"""Original, stylized aircraft meshes for SKY DOMINANCE. No third-party model assets."""
import math, json, struct, pathlib
import numpy as np
ROOT=pathlib.Path(__file__).parent
# length, span, body radius, engines, tail count, wing shape (normalized z), color
specs={
'hawk':(11.9,9.4,.74,1,1,(-.10,.10,.27,.25),[.25,.31,.34,1]),
'su27':(21.9,14.7,.95,2,2,(-.12,.13,.36,.33),[.35,.47,.56,1]),
'gripen':(14.1,8.4,.80,1,1,(-.17,.23,.36,.36),[.45,.49,.48,1]),
'f14':(19.1,19.5,1.05,2,2,(-.10,.01,.17,.22),[.48,.51,.51,1]),
'su37':(22.2,14.7,.95,2,2,(-.13,.14,.36,.33),[.52,.38,.26,1]),
'f22':(18.9,13.6,1.05,2,2,(-.13,.10,.28,.31),[.39,.43,.45,1]),
'su57':(20.1,14.1,1.02,2,2,(-.18,.09,.30,.34),[.33,.43,.48,1])}

def make(key,sp):
 L,S,R,E,T,W,C=sp; parts=[]
 def add(name,v,f,mat=0): parts.append((name,np.array(v,dtype='<f4'),np.array(f,dtype='<u2').flatten(),mat))
 def loft(name,rings,mat=0,N=32):
  v=[]; f=[]
  for z,x,y,rx,ry in rings:
   for i in range(N):
    a=2*math.pi*i/N; v.append((x+rx*math.cos(a),y+ry*math.sin(a),z))
  for j in range(len(rings)-1):
   for i in range(N):
    a=j*N+i;b=j*N+(i+1)%N;c=b+N;d=a+N;f.extend([(a,b,c),(a,c,d)])
  f.extend([(0,i+1,i) for i in range(1,N-1)]);k=(len(rings)-1)*N;f.extend([(k,k+i,k+i+1) for i in range(1,N-1)])
  add(name,v,f,mat)
 def slab(name,poly,thick,mat=0,vertical=False):
  # polygon in x,z or y,z, with thickness across the other axis; center ridge for an airfoil
  v=[]; n=len(poly)
  for d in [-1,1]:
   for x,y,z in poly: v.append((x+d*thick if vertical else x,y if vertical else y+d*thick,z))
  for d in [-1,1]:
   a=np.mean(poly,axis=0);v.append((a[0]+d*thick*2 if vertical else a[0],a[1] if vertical else a[1]+d*thick*2,a[2]))
  f=[]
  for i in range(n):
   j=(i+1)%n;f.extend([(2*n,j,i),(2*n+1,i+n,j+n),(i,j,j+n),(i,j+n,i+n)])
  add(name,v,f,mat)
 def line(name,a,b,r,mat=2):
  a=np.array(a); b=np.array(b);d=b-a;d=d/np.linalg.norm(d);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [0,1,0]);u=u/np.linalg.norm(u);w=np.cross(d,u);v=[];f=[]
  for p in (a,b):
   for i in range(12):v.append(p+r*(math.cos(i*math.tau/12)*u+math.sin(i*math.tau/12)*w))
  for i in range(12):j=(i+1)%12;f.extend([(i,j,j+12),(i,j+12,i+12)])
  add(name,v,f,mat)
 # elongated multi-section fuselage, narrow radome, shoulders, tapered aft
 loft('fuselage',[(L*z,0,y*R,R*rx,R*ry) for z,y,rx,ry in [(-.50,0,.018,.018),(-.45,0,.24,.25),(-.36,.06,.64,.59),(-.25,.04,.90,.82),(-.12,0,1,1),(.08,0,1.07,.83),(.25,-.04,.91,.72),(.39,-.04,.66,.55),(.46,-.05,.32,.35)]])
 loft('radome',[(L*z,0,y*R,R*rx,R*ry) for z,y,rx,ry in [(-.501,0,.015,.015),(-.45,0,.25,.26),(-.37,.05,.60,.56)]],1)
 loft('canopy',[(L*z,0,R*y,R*rx,R*ry) for z,y,rx,ry in [(-.34,.59,.22,.07),(-.29,.83,.48,.32),(-.23,.89,.54,.39),(-.17,.75,.49,.29),(-.13,.61,.20,.04)]],3)
 for i,z in enumerate([-.29,-.19]):
  line('canopy_frame'+str(i),(-R*.47,R*.84,L*z),(R*.47,R*.84,L*z),.035,2)
 for s in [-1,1]:
  tag='L' if s<0 else 'R';root=R*.65;tip=S*.5; a,b,c,d=W
  wing=[(s*root,0,L*a),(s*tip,.05,L*b),(s*tip*.97,.06,L*c),(s*root,0,L*d)]
  if key=='f14':wing=[(s*R*1.1,0,-L*.08),(s*tip,0,L*.035),(s*tip*.98,0,L*.15),(s*R*1.1,0,L*.20)]
  if key in ['su27','su37','su57','f22','f14']:
   slab('wing_root_'+tag,[(s*R*.5,0,-L*.24),(s*tip*.48,0,-L*.035),(s*tip*.35,0,L*.22),(s*R*.6,0,L*.29)],.12)
  slab('wing_'+tag,wing,.07)
  # control surface slightly offset to prevent z-fighting
  x0=tip*.45;x1=tip*.88;z0=L*(c-.075);z1=L*(c-.012)
  if key=='f14':z0=L*.095;z1=L*.15
  slab('flap_'+tag,[(s*x0,.035,z0),(s*x1,.035,z0),(s*x1,.035,z1),(s*x0,.035,z1)],.035,1)
  slab('tailplane_'+tag,[(s*R*.60,.04,L*.22),(s*S*.28,.14,L*.36),(s*S*.25,.14,L*.48),(s*R*.65,.04,L*.43)],.065)
  if key in ['gripen','su37']:
   slab('canard_'+tag,[(s*R*.65,.10,-L*.27),(s*S*.24,.12,-L*.17),(s*S*.19,.12,-L*.10),(s*R*.72,.10,-L*.13)],.045)
  # position paired nacelles along rear, dark oval intake mouths
  if E==2 or s==1:
   x=s*R*1.03 if E==2 else 0; y=-R*.30
   rr=R*(.69 if E==2 else .81)
   loft('nacelle_'+tag,[(L*z,x,y,rr*rx,rr*ry) for z,rx,ry in [(-.17,.72,.68),(-.10,1,1),(.05,1,1),(.26,.97,.94),(.40,.82,.80),(.47,.67,.67)]],0)
   loft('intake_'+tag,[(L*-.174,x,y,rr*.69,rr*.64),(L*-.164,x,y,rr*.77,rr*.72)],2)
   loft('nozzle_'+tag,[(L*.402,x,y,rr*.84,rr*.83),(L*.455,x,y,rr*.78,rr*.78),(L*.483,x,y,rr*.63,rr*.63)],2)
   loft('exhaust_'+tag,[(L*.483,x,y,rr*.53,rr*.53),(L*.486,x,y,rr*.49,rr*.49)],4)
  if key in ['hawk','gripen']:
   loft('side_intake_'+tag,[(L*z,s*R*1.03,-R*.10,R*rx,R*ry) for z,rx,ry in [(-.22,.33,.32),(-.18,.52,.52),(-.03,.47,.45),(.07,.18,.20)]],2)
  if T==2 or s==1:
   x=s*R*1.19 if T==2 else 0;out=s*R*(.60 if key in ['f22','su57'] else .17) if T==2 else 0
   slab('fin_'+tag,[(x,R*.34,L*.15),(x+out,R*2.7,L*.30),(x+out,R*2.64,L*.40),(x,R*.32,L*.45)],.075,0,True)
   slab('rudder_'+tag,[(x,R*.45,L*.38),(x+out,R*2.55,L*.375),(x+out,R*2.55,L*.42),(x,R*.45,L*.45)],.04,1,True)
  # navigation and subtle panels
  line('winglight_'+tag,(s*tip*.98,.09,L*b),(s*tip*.98,.09,L*b+.30),.065,5 if s<0 else 6)
  line('panel_'+tag,(s*R*.95,R*.32,-L*.07),(s*R*.95,R*.30,L*.22),.022,1)
  # wheels with dark tires and silver struts; all in gear group later
  gx=s*R*1.15;gz=L*.12;gy=-R*1.50
  line('gear_strut_'+tag,(gx,-R*.35,gz),(gx,gy,gz),.07,7)
  # tire axis x via ring rotation from cylinder line
  line('gear_wheel_'+tag,(gx-.15,gy,gz),(gx+.15,gy,gz),.30,2)
 line('gear_nose_strut',(0,-R*.4,-L*.27),(0,-R*1.60,-L*.27),.065,7)
 line('gear_nose_wheel',(-.12,-R*1.60,-L*.27),(.12,-R*1.60,-L*.27),.23,2)
 # GLB binary, one mesh per named part; material double sided to accommodate thin geometry
 mats=[]
 for name,col,metal,rough in [('Livery',C,.55,.42),('Panels',[c*.67 for c in C[:3]]+[1],.5,.55),('Engine and tires',[.045,.055,.06,1],.65,.45),('Canopy',[.065,.16,.22,1],.83,.18),('Exhaust',[.17,.12,.08,1],.75,.4),('Port light',[.9,.05,.025,1],.1,.3),('Starboard light',[.03,.85,.25,1],.1,.3),('Gear metal',[.65,.69,.72,1],.8,.35)]:
  m={'name':name,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':col,'metallicFactor':metal,'roughnessFactor':rough}}
  if name.endswith('light'):m['emissiveFactor']=col[:3]
  mats.append(m)
 binary=bytearray();views=[];access=[];meshes=[];nodes=[]
 def buffer(data,target):
  while len(binary)%4:binary.append(0)
  off=len(binary);binary.extend(data);views.append({'buffer':0,'byteOffset':off,'byteLength':len(data),'target':target});return len(views)-1
 for name,v,f,mat in parts:
  a=buffer(v.tobytes(),34962);b=buffer(f.tobytes(),34963);i=len(access);access.extend([{'bufferView':a,'componentType':5126,'count':len(v),'type':'VEC3','min':v.min(0).tolist(),'max':v.max(0).tolist()},{'bufferView':b,'componentType':5123,'count':len(f),'type':'SCALAR'}]);meshes.append({'name':name,'primitives':[{'attributes':{'POSITION':i},'indices':i+1,'material':mat}]});nodes.append({'name':name,'mesh':len(meshes)-1})
 doc={'asset':{'version':'2.0','generator':'SKY DOMINANCE original aircraft workshop'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':mats,'accessors':access,'bufferViews':views,'buffers':[{'byteLength':len(binary)}]}
 j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4);binary+=b'\0'*(-len(binary)%4);total=12+8+len(j)+8+len(binary)
 (ROOT/(key+'.glb')).write_bytes(struct.pack('<III',0x46546c67,2,total)+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary)
for k,v in specs.items():make(k,v)
