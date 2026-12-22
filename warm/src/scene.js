// 溫寓：樓房（窗戶對齊網頁上的按鈕）和刷牙計時的牙齒。畫面跟網頁同一個座標：1 單位＝100px，z=0 就是網頁那一層
import {T,PI,TAU,sin,cos,abs,min,max,exp,hypot,sqrt,lerp,cl,ease,ss,q,qa,RM,LITE,rng,fbm,mat,BUMP,tex,studio,gl,mesh,lathe,loft,tube,extrude,geo,boot,mergeGeometries} from '../../../high-ticket-10/_src/lib.js';
const O3=new T.Object3D(),C1=new T.Color(),back=(t,c=1.4)=>t<=0?0:t>=1?1:1+(c+1)*(t-1)**3+c*(t-1)**2;
const inst=(p,g,m,n,cast=true)=>{const e=new T.InstancedMesh(g,m,n);e.castShadow=cast;e.receiveShadow=true;e.frustumCulled=false;p.add(e);return e};
const put=(m,i,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{O3.position.set(x,y,z);O3.rotation.set(rx,ry,rz);O3.scale.set(sx,sy,sz);O3.updateMatrix();m.setMatrixAt(i,O3.matrix)};
// 鏡頭正對畫面，只平移不轉，所以 z=0 的東西永遠跟網頁元素疊在一起
const lens=(cam,ex,ey,D,l,r,t,b)=>{const n=2;cam.position.set(ex,ey,D);cam.projectionMatrix.makePerspective((l-ex)*n/D,(r-ex)*n/D,(t-ey)*n/D,(b-ey)*n/D,n,60);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()};
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const glowT=()=>canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,130,.95)');g.addColorStop(.3,'rgba(255,200,110,.42)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});

let played;const intro=new Promise(r=>played=r);
function house(hdr){
const hero=q('.hero'),cv=document.createElement('canvas');cv.className='gl';cv.setAttribute('aria-hidden','true');hero.prepend(cv);
const R=gl(cv),scene=new T.Scene(),D=16,cam=new T.PerspectiveCamera(),UT={value:0};
const sun=studio(R,scene,{hdr,hk:1,hr:.2,env:.78,sun:[[-4,8,9],2.5,'#fff2dc'],fill:[[[-9,1,6],.4,'#e6f0ff']],area:5.4,map:LITE?1024:2048,radius:LITE?3:4,far:40}),glow=glowT();
const wins=qa('.win'),n=wins.length;
// 磁磚外牆：一塊一塊的釉面磚，深淺和角度都差一點點
let K=1;const UK={value:1};
const tile=(key,uv)=>mat({color:'#23564A',roughness:.4,clearcoat:.14,clearcoatRoughness:.35,envMapIntensity:.55},{key:'tile-'+key,uni:{uk:UK},vary:'uniform float uk;',
 color:`vec2 S=vec2(.225,.074)*uk,t=${uv}/S;t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t),f=fract(t),e=min(f,1.-f)*S;float g=smoothstep(.0035*uk,.0085*uk,min(e.x,e.y)),h=ns(id*7.31+.5);diffuseColor.rgb=mix(vec3(.020,.050,.040),diffuseColor.rgb*(.72+.5*h)*(.9+.2*fb(${uv}*1.3)),g);`,
 rough:`vec2 S=vec2(.225,.074)*uk,t=${uv}/S;t.x+=.5*mod(floor(t.y),2.);roughnessFactor=.22+.34*ns(floor(t)*3.17+9.5);`,
 normal:`vec2 S=vec2(.225,.074)*uk,t=${uv}/S;t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t),f=fract(t)-.5;vec2 k=(vec2(ns(id*5.7+3.5),ns(id*9.1+7.5))-.5)*.10+sign(f)*smoothstep(vec2(.45,.38),vec2(.5),abs(f))*.35;normal=normalize(normal+${key=='f'?'vec3(k,0.)':'vec3(0.,k.y,k.x)'});`});
const M={wall:tile('f','vO.xy'),side:tile('s','vO.zy'),cream:mat({color:'#E9DFC6',roughness:.6},{key:'cream',pars:BUMP,color:'diffuseColor.rgb*=.93+.12*fb(vO.xy*9.+vO.z*5.);'}),paint:mat({color:'#1D4F43',roughness:.34,clearcoat:.6,clearcoatRoughness:.18},{key:'paint',color:'diffuseColor.rgb*=.9+.2*fb(vec2(vO.x*40.,vO.y*4.));'}),
 dark:new T.MeshPhysicalMaterial({color:'#17382F',roughness:.42,clearcoat:.4}),brass:new T.MeshPhysicalMaterial({color:'#D7A64B',metalness:1,roughness:.28}),
 roof:mat({color:'#FFFFFF',roughness:.36,clearcoat:.55,clearcoatRoughness:.2},{key:'roof',color:'diffuseColor.rgb*=.82+.34*fb(vWp.xy*3.);'}),
 door:mat({color:'#EDC868',roughness:.42,clearcoat:.4,clearcoatRoughness:.25},{key:'door',color:'diffuseColor.rgb*=.90+.16*fb(vec2(vO.x*34.,vO.y*2.4));'}),
 brick:mat({color:'#C08E70',roughness:.85},{key:'brick',uni:{uk:UK},vary:'uniform float uk;',color:'vec2 S=vec2(.12,.05)*uk,t=vec2(vO.x+vO.z,vO.y)/S;t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t),f=fract(t),e=min(f,1.-f)*S;float g=smoothstep(.003*uk,.007*uk,min(e.x,e.y));diffuseColor.rgb=mix(vec3(.62,.56,.47),diffuseColor.rgb*(.7+.55*ns(id*7.3+.5)),g);'}),
 stone:mat({color:'#CFCBB9',roughness:.85},{key:'stone',color:'diffuseColor.rgb*=.86+.24*fb(vO.xz*6.+vO.y*9.);'}),
 glass:new T.MeshPhysicalMaterial({color:'#dfeee8',transparent:true,opacity:.13,roughness:.04,envMapIntensity:3.2,depthWrite:false}),
 leaf:mat({color:'#ffffff',roughness:.55,side:T.DoubleSide},{key:'leaf',uni:{ut:UT},vary:'uniform float ut;',vert:'float sw=sin(ut*1.7+instanceMatrix[3].x*2.6+instanceMatrix[3].y*3.)*.5+sin(ut*3.1+instanceMatrix[3].x*7.)*.25;transformed.x+=sw*.18*position.y;transformed.z+=sw*.12*position.y;',color:'diffuseColor.rgb*=.72+.5*smoothstep(0.,1.,vO.y)-.14*(1.-smoothstep(0.,.05,abs(vO.x)));'}),
 ground:mat({color:'#CDD1C1',roughness:.92,transparent:true},{key:'ground',uni:{uk:UK},vary:'uniform float uk;',color:'vec2 t=vWp.xz/(vec2(1.05,.62)*uk);t.x+=.5*mod(floor(t.y),2.);vec2 f=fract(t),e=min(f,1.-f)*vec2(1.05,.62)*uk;float g=smoothstep(.006,.016,min(e.x,e.y));diffuseColor.rgb*=mix(.74,.90+.16*ns(floor(t)*5.3+.5)+.08*fb(vWp.xz*9.),g);diffuseColor.a=smoothstep(-6.4,-.6,vWp.z);'}),
 room:new T.MeshBasicMaterial({vertexColors:true}),cur:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})};
const add=(o={})=>new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,...o});
const arch=(w,h,e=0,n=22)=>{const r=w/2,P=[[-r+e,e],[r-e,e]];for(let i=0;i<=n;i++){const a=PI*i/n;P.push([cos(a)*(r-e),h-r+sin(a)*(r-e)])}return P},sh=(P,x,y)=>P.map(p=>[p[0]+x,p[1]+y]);
let root=null,S=null,W=0,H=0,ex0=0,ey0=0,lo=0;
function build(){
 if(root){scene.remove(root);root.traverse(e=>{e.geometry?.dispose();e.dispose?.()})}root=new T.Group();scene.add(root);
 const hb=hero.getBoundingClientRect(),rel=e=>{const r=e.getBoundingClientRect();return{x:(r.left-hb.left)/100,y:-(r.top-hb.top)/100,w:r.width/100,h:r.height/100}};
 const F=rel(q('.face')),Rf=rel(q('.roof')),B=rel(q('.roof b')),Dr=rel(q('.dr')),Bu=qa('.bush').map(rel),Wn=wins.map(rel),w=Wn[0].w,h=Wn[0].h,port=innerWidth<=900;K=UK.value=w/.84;const k=K;
 const gapX=Wn[1].x-Wn[0].x-w,gapY=Wn[0].y-Wn[6].y-h,x0=F.x,x1=F.x+F.w,yt=F.y,yb=F.y-F.h,yg=yb-.12*k,dep=.2*k;
 ex0=port?W/200:W/100*.05;ey0=port?-H/100*.93:-H/100*.80;lo=port?yb-1.2:yg+.35;
 const at=(x,y,z)=>[ex0+(x-ex0)*(D-z)/D,ey0+(y-ey0)*(D-z)/D,z],sc=z=>(D-z)/D;
 sun.target.position.set((x0+x1)/2,(yt+yb)/2,-.5);sun.position.set((x0+x1)/2-5,(yt+yb)/2+8.5,11);
 const box=(a,b,c)=>new T.BoxGeometry(a,b,c),lp=(p,g,m,o)=>mesh(p,g,m,o);
 // 牆、側面、牆腳
 const cx=Wn.map(r=>r.x+w/2),by=Wn.map(r=>r.y-h),dx=Dr.x+Dr.w/2;
 const wg=extrude([[x0,yb],[x1,yb],[x1,yt+.04*k],[x0,yt+.04*k]],dep,0,1,[...Wn.map((r,i)=>sh(arch(w,h),cx[i],by[i])),sh(arch(Dr.w,Dr.h),dx,yb+.002)]);wg.translate(0,0,-dep);lp(root,wg,M.wall);
 const zr=-2.4*k,ze=.42*k,ye=at(0,Rf.y-Rf.h,ze)[1],yr=at(0,Rf.y,zr)[1];
 lp(root,geo([x0,yb,0,x0,yb,2*zr,x0,yt,2*zr,x0,yr-.04*k,zr,x0,yt+.2*k,0],[0,2,1,0,3,2,0,4,3],{}).toNonIndexed(),M.side).geometry.computeVertexNormals();
 lp(root,box(F.w+.1*k,.2*k,.1*k),M.stone,{at:[(x0+x1)/2,yb-.02*k,.03*k]});lp(root,box(.1*k,.2*k,2*-zr),M.stone,{at:[x0-.02*k,yb-.02*k,zr]});
 // 窗：石框、兩扇可以推開的窗、玻璃、窗台、窗簾、房間
 const tt=min(.055*k,gapX*.42),tr=extrude(sh(arch(w+2*tt,h+2*tt),0,-tt),dep+.05*k,.008*k,2,[arch(w,h,.022*k)]);tr.translate(0,0,-dep);
 const trim=inst(root,tr,M.cream,n),sill=inst(root,box(w+.13*k,min(.05*k,gapY*.4),.17*k),M.cream,n);wins.forEach((_,i)=>{put(trim,i,cx[i],by[i],0);put(sill,i,cx[i],by[i]-min(.028*k,gapY*.2),.06*k)});
 const e=.024*k,f=.04*k,r=w/2,m=h*.42,half=s=>{const arcP=(rr,x)=>{const a1=Math.acos(min(1,x/rr));return Array.from({length:13},(_,i)=>{const a=a1*i/12;return[cos(a)*rr,h-r+sin(a)*rr]})},X=P=>P.map(p=>[p[0]*s-s*(r-e),p[1]]),o=[[.004*k,e],[r-e,e],...arcP(r-e,.004*k)],a=e*.6+f*.8;
  const g=extrude(X(o),.05*k,.007*k,2,[X([[a,e+f],[r-e-f,e+f],[r-e-f,m-f*.4],[a,m-f*.4]]),X([[a,m+f*.4],[r-e-f,m+f*.4],...arcP(r-e-f,a)])]);g.translate(0,0,-.025*k);return[g,new T.ShapeGeometry(new T.Shape(X(o).map(p=>new T.Vector2(...p))))]};
 const sash=[-1,1].map(s=>{const[g,p]=half(s);return{s,f:inst(root,g,M.paint,n),g:inst(root,p,M.glass,n,false),k:inst(root,new T.SphereGeometry(.018*k,10,8),M.brass,n,false)}});
 // 房間：頂點先算好燈光，再用一個亮度去乘，所以十八間只要畫四次
 const rw=min(w*1.3,w+gapX*.96),rh=h*1.03,rd=1.05*k,L0=[0,h*.80,-.5*k],PT=(g,c,o=1)=>{g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,A=new Float32Array(P.count*3);C1.set(c);for(let i=0;i<P.count;i++){const d=[L0[0]-P.getX(i),L0[1]-P.getY(i),L0[2]-P.getZ(i)],l=hypot(...d),nl=(N.getX(i)*d[0]+N.getY(i)*d[1]+N.getZ(i)*d[2])/(l||1),v=o*(.46+1.12*exp(-((l/(.62*k))**2))*(.55+.45*max(0,nl))+.12*max(0,nl));A[i*3]=C1.r*v;A[i*3+1]=C1.g*v;A[i*3+2]=C1.b*v}g.setAttribute('color',new T.BufferAttribute(A,3));for(const a of Object.keys(g.attributes))if(!['position','color'].includes(a))g.deleteAttribute(a);return g};
 const bx=(a,b,c,x,y,z,col,o)=>PT(box(a*k,b*k,c*k).translate(x*k,y*k,z*k),col,o),cy=(a,b,l,x,y,z,col,o)=>PT(new T.CylinderGeometry(a*k,b*k,l*k,12).translate(x*k,y*k,z*k),col,o),sp=(a,x,y,z,col,o,s=[1,1,1])=>PT(new T.SphereGeometry(a*k,12,9).scale(...s).translate(x*k,y*k,z*k),col,o);
 const pl=(a,b,rx,ry,x,y,z,c)=>PT(new T.PlaneGeometry(a,b,9,9).rotateX(rx).rotateY(ry).translate(x,y,z),c),shell=[pl(rw,rh,0,0,0,rh/2,-rd,'#FFDf9a'),pl(rw,rd,-PI/2,0,0,.001,-rd/2,'#B98148'),pl(rw,rd,PI/2,0,0,rh,-rd/2,'#FFEBC2'),pl(rd,rh,0,PI/2,-rw/2,rh/2,-rd/2,'#F7D290'),pl(rd,rh,0,-PI/2,rw/2,rh/2,-rd/2,'#F7D290')];
 const hh=h/k,pend=[cy(.006,.006,.2,0,hh*.93,-.5,'#6a4a20',1),PT(lathe([[.012,.07],[.05,.055],[.11,-.02],[.104,-.024],[.045,.045],[.01,.055]],20).scale(k,k,k).translate(0,hh*.80*k,-.5*k),'#2E6A5A',1.5),sp(.045,0,hh*.775,-.5,'#FFF6DC',2.2)];
 const plant=(x,z,s=1)=>[cy(.07*s,.05*s,.12*s,x,.06*s,z,'#E9DDC4',1.2),...[0,1,2,3,4,5,6].map(i=>sp(.10*s,x+sin(i*2.4)*.075*s,(.22+.055*(i%4))*s,z+cos(i*2.4)*.06*s,i%2?'#5E8F62':'#7DA873',1.3,[.42,1.1,.42]))];
 const chair=(x,z,c)=>[bx(.24,.05,.22,x,.20,z,c,1.3),bx(.24,.26,.04,x,.34,z-.10,c,1.3),...[-1,1].map(s=>bx(.02,.18,.2,x+s*.10,.09,z,'#8a5a2c',1.2))];
 const V=[[...pend,bx(.52,.022,.12,-.06,.62,-.96,'#A8713B',1.3),...[0,1,2,3,4].map(i=>bx(.05,.12+.03*(i%3),.08,-.25+i*.062,.69+.012*(i%3),-.95,['#2E6A5A','#E6B85A','#C96F4A','#EFE3C8','#7DA873'][i],1.3)),bx(.12,.15,.02,.16,.71,-.97,'#FFF3DA',1.4),...chair(-.18,-.62,'#D9855B'),...plant(.30,-.55,1.1)],
  [cy(.007,.007,.62,.24,.31,-.62,'#6a4a20',1.2),PT(new T.CylinderGeometry(.07*k,.12*k,.15*k,18,1,true).translate(.24*k,.68*k,-.62*k),'#FFF1CC',2),sp(.05,0,hh*.86,-.5,'#FFF6DC',2.2),bx(.4,.12,.26,-.12,.14,-.66,'#3F7A68',1.3),bx(.4,.26,.07,-.12,.30,-.80,'#3F7A68',1.3),bx(.06,.2,.26,-.33,.18,-.66,'#356B5B',1.3),bx(.06,.2,.26,.09,.18,-.66,'#356B5B',1.3),bx(.24,.18,.02,-.12,.70,-1.02,'#F9ECD0',1.4),bx(.18,.12,.022,-.12,.70,-1.015,'#8FB59A',1.4)],
  [...pend,...chair(-.22,-.66,'#7DA88C'),...chair(.10,-.66,'#7DA88C'),PT(new T.CylinderGeometry(.085*k,.085*k,.02*k,28).rotateX(PI/2).translate(-.05*k,.68*k,-1.02*k),'#FFF7E4',1.5),bx(.006,.06,.01,-.05,.705,-1.0,'#1d2b26',1),bx(.045,.006,.01,-.03,.68,-1.0,'#1d2b26',1),...plant(.33,-.8,1.3)],
  [...pend,bx(.62,.03,.28,0,.32,-.72,'#A8713B',1.3),bx(.03,.32,.26,-.28,.16,-.72,'#8a5a2c',1.2),bx(.03,.32,.26,.28,.16,-.72,'#8a5a2c',1.2),bx(.24,.16,.02,-.08,.48,-.80,'#24443B',1.2),bx(.03,.07,.02,-.08,.36,-.80,'#24443B',1.2),cy(.03,.025,.07,.17,.37,-.66,'#F3E8D0',1.4),bx(.5,.02,.12,0,.80,-.97,'#A8713B',1.2),...plant(-.30,-.22,.8)]];
 const rooms=V.map((v,j)=>inst(root,mergeGeometries([...shell.map(g=>g.clone()),...v]),M.room,wins.filter((_,i)=>(i*5+(i/6|0))%4==j).length,false));const slot=[0,0,0,0],rm=wins.map((_,i)=>{const j=(i*5+(i/6|0))%4,s=slot[j]++;put(rooms[j],s,cx[i],by[i],-dep+.01*k);return[rooms[j],s]});
 const cg=s=>{const g=new T.PlaneGeometry(r*1.02,h*.99,LITE?20:36,4);const P=g.attributes.position,A=[];for(let i=0;i<P.count;i++){const u=(P.getX(i)/(r*1.02)+.5),v=P.getY(i)/h+.5,a=u*TAU*4.5;P.setXYZ(i,s*-u*r*1.02,P.getY(i)+h*.5,sin(a)*.022*k*(1.2-.4*v));const c=(.74+.22*cos(a+.6))*(.86+.2*v);A.push(c,c*.95,c*.82)}g.setAttribute('color',new T.Float32BufferAttribute(A,3));return inst(root,g,M.cur,n,false)};const cur=[-1,1].map(cg);
 // 屋頂：一片一片疊上去的瓦、屋脊、天溝、落水管
 const a0=at(Rf.x,0,ze)[0],a1=at(Rf.x+Rf.w,0,ze)[0],SL=hypot(yr-ye,ze-zr),al=Math.atan2(yr-ye,ze-zr),rx=al-PI/2,tw=.235*k,th=.24*k,nc=Math.ceil((a1-a0)/tw),nr=Math.ceil(SL/th),TW=(a1-a0)/nc;
 const tg=new T.PlaneGeometry(TW*1.04,th*1.4,LITE?8:12,3);{const P=tg.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/TW,v=P.getY(i)/(th*1.4)+.5,row=Math.round(v*3);P.setXYZ(i,P.getX(i),row==0?0:(v-.333)/.667*th*1.4,.042*k*cos(u*TAU)+(row==0?-.045*k:0))}tg.computeVertexNormals()}
 const tiles=inst(root,tg,M.roof,nc*nr),rn=rng(5);let ti=0;for(let j=0;j<nr;j++)for(let i=0;i<nc;i++){const s=j*th;put(tiles,ti,a0+(i+.5)*TW,ye+sin(al)*s+.05*k*cos(al),ze-cos(al)*s+.05*k*sin(al),rx+.07,0,(rn()-.5)*.02);tiles.setColorAt(ti++,C1.set(['#1F5145','#24594C','#1A473C','#2A6354'][(rn()*4)|0]))}
 {const g=box(a1-a0,SL,.05*k);lp(root,g,M.dark,{at:[(a0+a1)/2,(ye+yr)/2,(ze+zr)/2],rot:[rx,0,0]});lp(root,box(.06*k,SL+.1*k,.16*k),M.cream,{at:[a0-.02*k,(ye+yr)/2,(ze+zr)/2],rot:[rx,0,0]});
 const rc=inst(root,new T.CylinderGeometry(.075*k,.08*k,.33*k,14).rotateZ(PI/2),M.roof,Math.ceil((a1-a0)/(.3*k)));for(let i=0;i<rc.count;i++){put(rc,i,a0+(i+.5)*(a1-a0)/rc.count,yr+.05*k,zr+.02*k);rc.setColorAt(i,C1.set(i%3?'#1F5145':'#286052'))}
 lp(root,new T.CylinderGeometry(.06*k,.06*k,a1-a0,14,1,true,PI/2,PI).rotateZ(PI/2),new T.MeshPhysicalMaterial({color:'#1A4238',roughness:.35,clearcoat:.5,side:T.DoubleSide}),{at:[(a0+a1)/2,ye-.03*k,ze+.05*k]});
 lp(root,box(F.w+.06*k,.11*k,.16*k),M.cream,{at:[(x0+x1)/2,yt-.04*k,.07*k]});const nd=Math.round(F.w/(.24*k)),de=inst(root,box(.07*k,.075*k,.1*k),M.cream,nd);for(let i=0;i<nd;i++)put(de,i,x0+(i+.5)*F.w/nd,yt-.12*k,.05*k);
 const px=x0+.075*k;lp(root,tube([[px,ye-.05*k,ze],[px,ye-.16*k,ze*.7],[px,yt-.22*k,.09*k],[px,yt-.5*k,.06*k],[px,yb+1*k,.06*k],[px,yg+.05*k,.06*k]],.03*k,10,60),M.dark);for(const t of[.2,.5,.8])lp(root,new T.CylinderGeometry(.04*k,.04*k,.035*k,12),M.dark,{at:[px,lerp(yt,yb,t),.06*k]})}
 // 煙囪、招牌
 {const z=-1.5*k,p=at(Rf.x+Rf.w*.84,Rf.y+.24,z),cw=Rf.w*.07,g=new T.Group();g.position.set(p[0],p[1],z);root.add(g);lp(g,box(cw,1.7*k,cw*.9).translate(0,-.85*k,0),M.brick);lp(g,box(cw*1.22,.07*k,cw*1.12),M.stone);lp(g,box(cw*1.1,.05*k,cw),M.stone,{at:[0,-.09*k,0]});lp(g,lathe([[.10,0],[.085,.2],[.1,.22],[.1,.25],[.07,.25],[.06,0]].map(a=>[a[0]*k,a[1]*k]),20),M.brick,{at:[0,.03*k,0]})}
 const z=ze+.16*k,bw=(B.w+.62*k)*sc(z),bh=(B.h+.30*k)*sc(z),bp=at(B.x+B.w/2,B.y-B.h/2,z),bd=new T.Group();bd.position.set(...bp);root.add(bd);
 const rr=(a,b,q)=>{const P=[];for(const[sx,sy,s]of[[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]])for(let i=0;i<=6;i++){const t=s+i/6*PI/2;P.push([sx*(a/2-q)+cos(t)*q,sy*(b/2-q)+sin(t)*q])}return P};
 lp(bd,extrude(rr(bw,bh,.09*k),.09*k,.012*k,3),M.dark);lp(bd,extrude(rr(bw-.05*k,bh-.05*k,.07*k),.02*k,.005*k,2,[rr(bw-.085*k,bh-.085*k,.06*k)]),M.brass,{at:[0,0,.085*k]});for(const s of[-1,1])lp(bd,new T.CylinderGeometry(.018*k,.018*k,.5*k,10),M.dark,{at:[s*bw*.36,-bh*.35,-.12*k],rot:[-.7,0,0]});
 const px2=LITE?3:4,sg=canvasTex(bw*100*px2|0,bh*100*px2|0,(x,a,b)=>{x.font=`400 ${parseFloat(getComputedStyle(q('.roof b')).fontSize)*px2}px "Warmhouse Hand"`;x.textAlign='center';x.textBaseline='middle';const s=parseFloat(getComputedStyle(q('.roof b')).fontSize)*px2*.68,T1=()=>{x.fillText('溫',a/2-s,b*.53);x.fillText('寓',a/2+s,b*.53)};x.fillStyle='rgba(255,176,60,.8)';x.filter=`blur(${7*px2}px)`;T1();x.filter='none';x.fillStyle='#FFD98A';T1()}),sgM=new T.MeshBasicMaterial({map:sg,transparent:true,depthWrite:false,toneMapped:false});lp(bd,new T.PlaneGeometry(bw,bh),sgM,{at:[0,0,.108*k],cast:false,recv:false});
 // 大門：外框、半掩的門、門裡的燈、兩盞壁燈、門牌、台階
 const dw=Dr.w,dh=Dr.h;{const t=.075*k,g=extrude(sh(arch(dw+2*t,dh+t+.08*k),0,-.08*k),dep+.08*k,.012*k,2,[arch(dw,dh,.004)]);g.translate(dx,yb,-dep);lp(root,g,M.cream)}
 const lob=inst(root,mergeGeometries([...shell.map(g=>g.clone()),...pend.map(g=>g.clone()),...plant(-.26,-.8,1.5)]),M.room,1,false);put(lob,0,dx,yb,-dep,0,0,0,dw/w*1.05,dh/h,1.1);
 const dg=new T.Group();dg.position.set(dx+dw/2-.02*k,yb+.015*k,-.10*k);dg.scale.x=-1;root.add(dg);{const ro=dw*.23,yo=dh*.63,c=Array.from({length:32},(_,i)=>[cos(i/32*TAU)*ro,yo+sin(i/32*TAU)*ro]),g=extrude(arch(dw-.05*k,dh-.04*k),.06*k,.008*k,2,[c]);g.translate(dw/2-.02*k,0,0);lp(dg,g,M.door);
  const ring=new T.TorusGeometry(ro,.022*k,10,40);lp(dg,ring,M.brass,{at:[dw/2-.02*k,yo,.06*k]});lp(dg,new T.CircleGeometry(ro,32),M.glass,{at:[dw/2-.02*k,yo,.03*k],cast:false});for(const a of[0,PI/2])lp(dg,box(ro*2,.02*k,.02*k),M.door,{at:[dw/2-.02*k,yo,.04*k],rot:[0,0,a]});
  for(const s of[-1,1])lp(dg,extrude(rr(dw*.33,dh*.27,.03*k),.03*k,.012*k,3),M.door,{at:[dw/2-.02*k+s*dw*.20,dh*.21,.052*k]});lp(dg,new T.SphereGeometry(.036*k,18,14),M.brass,{at:[dw*.86,dh*.40,.115*k]});lp(dg,new T.CylinderGeometry(.014*k,.03*k,.05*k,14).rotateX(PI/2),M.brass,{at:[dw*.86,dh*.40,.08*k]})}
 for(const[i,d]of[.34,.68].entries())lp(root,box(dw*(1.4+i*.35),.062*k,d*k),M.stone,{at:[dx,yb-.03*k-i*.06*k,d*k/2]});
 const lamps=[-1,1].map(s=>{const g=new T.Group();g.position.set(dx+s*(dw/2+.27*k),yb+dh*.66,0);root.add(g);lp(g,new T.CylinderGeometry(.045*k,.045*k,.025*k,20).rotateX(PI/2),M.brass,{at:[0,0,.012*k]});lp(g,tube([[0,0,.02*k],[0,-.03*k,.10*k],[0,.03*k,.14*k]],.011*k,8,20),M.brass);const b=new T.MeshBasicMaterial({color:'#fff'});lp(g,new T.SphereGeometry(.065*k,22,16),b,{at:[0,.10*k,.14*k],cast:false,recv:false});lp(g,new T.CylinderGeometry(.045*k,.03*k,.025*k,18),M.brass,{at:[0,.037*k,.14*k]});const h=add();lp(g,new T.PlaneGeometry(1.5*k,1.5*k),h,{at:[0,.08*k,.02*k],cast:false,recv:false});return{b,h}});
 {const t=canvasTex(192,120,(x,a,b)=>{x.fillStyle='#F6EFDC';x.fillRect(0,0,a,b);x.strokeStyle='#23564A';x.lineWidth=7;x.strokeRect(8,8,a-16,b-16);x.fillStyle='#1D2B26';x.font='700 66px "Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('115',a/2,b*.54)}),m=new T.MeshPhysicalMaterial({map:t,roughness:.3,clearcoat:.8});lp(root,box(.32*k,.2*k,.02*k),m,{at:[dx+dw/2+.72*k,yb+dh*.72,.012*k]})}
 // 樹叢
 const lg=geo([0,0,0,-.24,.24,.05,-.30,.52,.07,-.17,.82,.05,0,1,.02,.17,.82,.05,.30,.52,.07,.24,.24,.05,0,.5,-.02],[8,1,0,8,2,1,8,3,2,8,4,3,8,5,4,8,6,5,8,7,6,8,0,7]);lg.computeVertexNormals();const N=LITE?1700:4600,lv=inst(root,lg,M.leaf,N),col=['#6E9A7E','#86AC90','#5C8A70','#A3C2A6','#4F7D64'],BL=[];Bu.forEach((b,j)=>{const c=5;for(let i=0;i<c;i++){const R1=(.30+.10*rn())*k;BL.push([b.x+R1*.8+(b.w-R1*1.6)*(i+.5)/c+(rn()-.5)*.1*k,yg+R1*(.7+.4*rn()),(.34+.18*rn())*k,R1])}});
 for(let i=0;i<N;i++){const b=BL[i%BL.length],u=rn()*1.8-.8,a=rn()*TAU,s=sqrt(1-u*u),nx=cos(a)*s,ny=u,nz=abs(sin(a)*s),R1=b[3]*(.86+.2*rn());O3.position.set(b[0]+nx*R1,b[1]+ny*R1,b[2]+nz*R1*.8);O3.up.set(rn()-.5,1,rn()-.5);O3.lookAt(O3.position.x+nx+(rn()-.5)*.9,O3.position.y+ny+.35+(rn()-.5)*.8,O3.position.z+nz+(rn()-.5)*.9);O3.scale.setScalar((.075+.05*rn())*k);O3.updateMatrix();lv.setMatrixAt(i,O3.matrix);lv.setColorAt(i,C1.set(col[(rn()*col.length)|0]))}O3.up.set(0,1,0);
 for(const b of BL)lp(root,new T.SphereGeometry(b[3]*.86,14,10),new T.MeshStandardMaterial({color:'#3F6E58',roughness:1}),{at:[b[0],b[1],b[2]]});
 if(!port)lp(root,new T.PlaneGeometry(60,12).rotateX(-PI/2),M.ground,{at:[10,yg,-2],cast:false});
 S={k,cx,by,r,e,sash,rm,rooms,cur,sgM,lamps,dg,lob};paint(true)}
// 每扇窗的狀態：亮度、窗簾、推開多少（有彈性）
const seed=rng(21),ord=wins.map((_,i)=>i).sort(()=>seed()-.5),st=wins.map((w,i)=>({l:0,o:0,v:0,c:0,go:0,d:.3+ord.indexOf(i)*.085}));let T0=-.3,hov=-1;
const goalL=w=>w.disabled?0:w.classList.contains('live')?1.16:w.classList.contains('past')?.5:1,flick=t=>t<=0?0:t<.05?.75:t<.12?.08:t<.18?.9:t<.27?.3:min(1,.55+(t-.27)*1.3);
const lampC=(l,c)=>c.setRGB(.05+1.02*l,.075+.86*l,.07+.55*l);
let dirty=9,moving=true;
function paint(first){const{k,cx,by,r,e,sash,rm,rooms,cur,sgM,lamps,dg,lob}=S,t=RM?99:T0;
 st.forEach((s,i)=>{const w=wins[i],g=goalL(w),on=flick(t-s.d);s.l=g*on*(1+.14*s.o);lampC(s.l,C1);rm[i][0].setColorAt(rm[i][1],C1);const op=w.disabled?0:back(cl((t-s.d+.12)/.85),1.1);s.c=op;
  C1.setRGB(.20+.95*s.l,.27+.78*s.l,.245+.5*s.l);cur.forEach((m,j)=>{const q=j?1:-1;put(m,i,cx[i]+q*r*1.02,by[i],-.27*k,0,0,0,lerp(1,.25,op),1,1);m.setColorAt(i,C1)});
  for(const p of sash){const a=p.s*(s.o*1.05),hx=cx[i]+p.s*(r-e);put(p.f,i,hx,by[i],-.05*k,0,a,0);put(p.g,i,hx,by[i],-.05*k,0,a,0);const c=cos(a),n=sin(a),lx=-p.s*(r-e-.028*k),lz=.045*k;put(p.k,i,hx+lx*c+lz*n,by[i]+.40*r*2,-.05*k-lx*n+lz*c)}});
 for(const m of[...rooms,...cur]){m.instanceColor.needsUpdate=true}for(const m of[...cur,...sash.flatMap(p=>[p.f,p.g,p.k])])m.instanceMatrix.needsUpdate=true;
 const sl=flick(t-1.95);sgM.color.setScalar(.35+.75*sl);lamps.forEach((l,j)=>{const v=flick(t-2.15-j*.13);l.b.color.setRGB(.5+.9*v,.5+.72*v,.45+.35*v);l.h.opacity=.62*v});const d=back(cl((t-2.35)/1.25),1.7);dg.rotation.y=.62*d;lampC(.12+.95*sl,C1);lob.setColorAt(0,C1);lob.instanceColor.needsUpdate=true}
let raf=0,on=true,last=0,mx=0,my=0,px=0,py=0,dpr=min(devicePixelRatio||1,2),slow=0;
function frame(now){raf=0;if(!on||!S)return;const dt=min(.05,(now-last)/1000||.016);last=now;T0+=dt;if(T0>4.2)played();UT.value=RM?0:T0;let mv=T0<4.2&&!RM,sw=dirty>0||!RM&&T0>2.3&&T0<3.8;
 st.forEach((s,i)=>{const g=i==hov?1:0;s.v+=((g-s.o)*130-s.v*13)*dt;s.o+=s.v*dt;if(abs(g-s.o)+abs(s.v)>.004)mv=sw=true;else{s.o=g;s.v=0}});
 if(mv||dirty>0)paint();if(sw)R.shadowMap.needsUpdate=true;
 px+=(mx-px)*(1-exp(-dt*5));py+=(my-py)*(1-exp(-dt*5));lens(cam,ex0+px*2.2,max(lo,ey0+py*.7-(LITE?0:cl(scrollY/innerHeight)*1.6)),D,0,W/100,0,-H/100);R.render(scene,cam);dirty>0&&dirty--;
 if(dt>.024){if(++slow>14&&dpr>1){dpr=max(1,dpr*.82);slow=0;R.setPixelRatio(dpr);R.setSize(W,H,false)}}else slow=max(0,slow-.5);
 if(!RM&&!LITE||mv||dirty>0)kick()}
const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(frame)};
let bt=0;const fit=()=>{const r=hero.getBoundingClientRect();if(!r.width||r.width==W&&abs(r.height-H)<1)return;W=r.width;H=r.height;R.setPixelRatio(dpr);R.setSize(W,H,false);build();dirty=6;kick()};
new ResizeObserver(()=>{clearTimeout(bt);bt=setTimeout(fit,S?140:0)}).observe(hero);new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){last=performance.now();dirty=3;kick()}}).observe(hero);
new MutationObserver(()=>{dirty=4;kick()}).observe(q('#grid'),{subtree:true,attributes:true,attributeFilter:['class','aria-pressed']});
if(!RM){const h=e=>{const w=e.target.closest?.('.win');hov=w&&!w.disabled?wins.indexOf(w):-1;kick()};q('#grid').addEventListener('pointerover',h);q('#grid').addEventListener('pointerleave',()=>hov=-1);q('#grid').addEventListener('focusin',h);q('#grid').addEventListener('focusout',()=>hov=-1);
 addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&on){mx=e.clientX/innerWidth-.5;my=.5-e.clientY/innerHeight}},{passive:true})}
fit();document.documentElement.classList.add('g3')}

// ── 刷牙計時：二十八顆會亮的牙齒，一支竹牙刷一顆一顆刷過去
// 趁空檔分幾段準備刷牙那一區，捲過去才不會卡一下
const nap=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:500}):setTimeout(r,30));
async function mouth(hdr){
const box=q('.brush'),mw=q('.mw'),cv=document.createElement('canvas');cv.className='gl2';cv.setAttribute('aria-hidden','true');box.prepend(cv);
const R=gl(cv),scene=new T.Scene(),cam=new T.PerspectiveCamera(),D=15;let X0=-3,X1=3,Y0=-3,Y1=3;
await nap();const sun=studio(R,scene,{hdr,hk:1.05,hr:.12,env:.82,boxes:[[70,70,[0,0,-7],.8,'#f3e6da']],sun:[[-5,7,10],2.1,'#fff3e0'],area:4,map:LITE?1024:2048,radius:5,far:40});
const N=14,P=[],up=i=>i<N;for(let j=0;j<28;j++){const i=j%N,t=PI*(i+.5)/N,u=up(j);P.push({x:-cos(t)*1.96,y:(u?1:-1)*(.18+sin(t)*2.14),a:u?PI/2-t:t+PI/2,k:min(i,N-1-i)})}
const order=[...Array(14).keys(),...Array.from({length:14},(_,i)=>27-i)],LV={value:new Float32Array(28)};
// 牙冠：七種形狀，臼齒有四個尖和十字溝，門牙是一道薄邊
const W0=[.47,.465,.42,.41,.40,.385,.43],D0=[.46,.47,.44,.42,.38,.30,.30],crown=k=>{const w=W0[k]*.98,d=D0[k],n=k<2?3.4:k<4?2.7:k==4?2.2:2.7,rows=[[.80,0],[.93,.10],[1.0,.21],[1.01,.30],[.975,.375],[.90,.425],[.78,.45],[.60,.455],[.40,.455],[.20,.455],[.04,.455]],m=LITE?28:40,g=(x,y,a,b,s)=>exp(-(((x-a)/s)**2+((y-b)/s)**2));
 return loft(rows.map(([s,z],r)=>Array.from({length:m},(_,j)=>{const a=j/m*TAU,c=cos(a),v=sin(a),q=(abs(c)**n+abs(v)**n)**(-1/n),x=c*q*s,y=v*q*s,f=ss(1.02,.72,s);let h=0;if(r>2){if(k<2)h=.075*(g(x,y,.45,.45,.36)+g(x,y,-.45,.45,.36)+g(x,y,.45,-.45,.36)+g(x,y,-.45,-.45,.36))-.055*(exp(-((x/.13)**2))+exp(-((y/.13)**2)))*(1-.5*s);else if(k<4)h=.09*(g(x,y,0,.5,.42)+g(x,y,0,-.5,.38))-.05*exp(-((y/.14)**2));else if(k==4)h=.17*g(x,y,0,.12,.42);else h=.17*exp(-(((y-.1)/.27)**2))-.06*ss(.2,-.7,y);h*=f}return[x*w/2,y*d/2,z*(k>3?1.05:1)+h]})),{crease:0,caps:true})};
const tm=mat({color:'#F6F3EA',roughness:.30,clearcoat:.8,clearcoatRoughness:.12,sheen:.3,sheenColor:'#ffffff'},{key:'tooth',vary:'varying float vL;',vpars:'attribute float aL;',vert:'vL=aL;',color:'float l=clamp(vL,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(.93,.86,.76),vec3(1.),smoothstep(.02,.26,vO.z)),vec3(1.,.57,.07),l*.93);',
 light:'float c=.55+.65*pow(max(dot(normal,normalize(vViewPosition)),0.),1.5);totalEmissiveRadiance+=vec3(1.,.47,.035)*vL*c*.62*smoothstep(-.05,.3,vO.z);'});
await nap();const TM=[],slot=[];for(let k=0;k<7;k++){const L=P.map((p,j)=>j).filter(j=>P[j].k==k),g=crown(k);g.setAttribute('aL',new T.InstancedBufferAttribute(new Float32Array(L.length),1));const m=inst(scene,g,tm,L.length);L.forEach((j,i)=>{put(m,i,P[j].x,P[j].y,.05,0,0,P[j].a);slot[j]=[g.attributes.aL,i]});TM.push(m)}
// 牙齦：每兩顆之間微微鼓起；旁邊的牙亮了，這裡也會映到一點光
for(const u of[1,-1]){await nap();const Q=[],I=[],A=[],m=LITE?150:240,c=16,g0=-.02,g1=1.02;for(let i=0;i<=m;i++){const s=lerp(g0,g1,i/m),t=PI*s,en=sqrt(max(0,1-(1-cl(min(i,m-i)/(m*.055)))**2)),x=-cos(t)*1.96,y=.18+sin(t)*2.14;let nx=-cos(t)*2.14,ny=sin(t)*1.96,l=hypot(nx,ny);nx/=l;ny/=l;const id=s*N-.5,b=.5-.5*cos(id*TAU),wd=lerp(.295,.245,sin(t)**2)*(1+.05*(1-b));for(let j=0;j<=c;j++){const v=j/c*2-1,o=v*wd*en*(1.0+.0*b),z=(.19+.075*b*(1-.3*v*v))*sqrt(max(0,1-abs(v)**2.6))*en;Q.push(x+nx*o,u*(y+ny*o),z);A.push(cl(id,0,13)+(u>0?0:14))}}
 for(let i=0;i<m;i++)for(let j=0;j<c;j++){const a=i*(c+1)+j,b=a+c+1;u>0?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1)}const g=geo(Q,I,{aT:[A,1]});g.computeVertexNormals();if(g.attributes.normal.getZ((m/2|0)*(c+1)+8)<0){I.reverse();g.setIndex(I);g.computeVertexNormals()}
 mesh(scene,g,mat({color:'#E8B1A2',roughness:.38,clearcoat:.55,clearcoatRoughness:.22},{key:'gum',uni:{lv:LV},vary:'varying float vG;',vpars:'attribute float aT;uniform float lv[28];',vert:'float i0=floor(aT),lim=aT<13.5?13.:27.;vG=mix(lv[int(i0)],lv[int(min(i0+1.,lim))],fract(aT));',pars:BUMP,color:'diffuseColor.rgb*=.92+.16*fb(vO.xy*7.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.52,.26),clamp(vG,0.,1.)*.45);',normal:'normal=bump(normal,fb(vO.xy*16.)*.006,1.);',light:'totalEmissiveRadiance+=vec3(1.,.42,.06)*vG*.24;'}))}
mesh(scene,new T.PlaneGeometry(40,24),new T.ShadowMaterial({color:'#6b5138',opacity:.14}),{at:[0,0,-.01],cast:false});
// 亮起來的牙齒在紙面上映出一圈光
const hm=new T.MeshBasicMaterial({map:glowT(),color:'#FFD257',transparent:true,opacity:.34,depthWrite:false,toneMapped:false}),halo=inst(scene,new T.PlaneGeometry(1.5,1.5),hm,28,false);halo.renderOrder=-1;
await nap();
// 竹牙刷：刷頭在原點，柄往 +y；刷毛朝 -z，刷的時候會彎
const brush=new T.Group(),UB={value:new T.Vector2()};scene.add(brush);const BL=.25;{
 const sec=[[-.33,.02,.03],[-.325,.09,.05],[-.29,.135,.058],[-.2,.155,.06],[0,.16,.06],[.2,.153,.06],[.31,.125,.06],[.40,.085,.06],[.52,.066,.06],[.68,.07,.064],[.9,.092,.072],[1.2,.108,.078],[1.5,.112,.078],[1.78,.106,.074],[1.88,.085,.064],[1.92,.045,.04],[1.93,.01,.012]];
 mesh(brush,loft(sec.map(([y,w,h])=>Array.from({length:28},(_,j)=>{const a=j/28*TAU,c=cos(a),s=sin(a),q=(abs(c)**2.8+abs(s)**2.8)**(-1/2.8);return[c*q*w,y,s*q*h+.06]})),{crease:0}),mat({color:'#DDBB82',roughness:.52,clearcoat:.25,clearcoatRoughness:.4},{key:'bamboo',color:'float f=ns(vec2(vO.x*95.+vO.z*60.,vO.y*3.));float d=fb(vec2(vO.x*30.,vO.y*1.6));diffuseColor.rgb*=.80+.18*f+.26*d;float nd=min(abs(vO.y-1.02+.02*sin(vO.x*20.)),abs(vO.y-1.62-.02*sin(vO.x*17.)));diffuseColor.rgb*=1.-.34*(1.-smoothstep(.004,.022,nd));'}));
 const fil=LITE?9:16,g=new T.CylinderGeometry(.0052,.0085,BL,5,4,true).rotateX(-PI/2).translate(0,0,-BL/2),r=rng(8),c=4,l=10,m=new T.InstancedMesh(g,mat({color:'#ffffff',roughness:.5,sheen:.5},{key:'bristle',uni:{ub:UB},vary:'uniform vec2 ub;',vert:`float q=position.z/${BL.toFixed(2)};transformed.xy+=(ub+vec2(sin(instanceMatrix[3].x*40.),sin(instanceMatrix[3].y*37.))*.012)*q*q;`,color:'diffuseColor.rgb*=.74+.30*smoothstep(0.,-.2,vO.z);'}),c*l*fil);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;let i=0;for(let a=0;a<c;a++)for(let b=0;b<l;b++)for(let k=0;k<fil;k++){const t=r()*TAU,d=sqrt(r())*.026,x=(a-1.5)*.066,y=(b-4.5)*.058;put(m,i,x+cos(t)*d,y+sin(t)*d,.012,(y*.10+(r()-.5)*.09),-(x*.35+(r()-.5)*.09),0,1,1,.95+r()*.09+(b<2||b>7?.05:0));m.setColorAt(i++,C1.set(b<3||b>6?'#8DB9A2':'#FFFDF6'))}brush.add(m)}
const st=Array.from({length:28},()=>({l:0,v:0})),pos=new T.Vector3(-.9,-1.13,.16),vel=new T.Vector3(),E=new T.Euler(0,1.25,-PI/2-.05,'ZXY'),ev=[0,0,0],Qt=new T.Quaternion(),V=new T.Vector3(),tip=new T.Vector3();let ang=[0,1.25,-PI/2-.05],near=0,tf=-9,was=false,ph=0;
const REST=[-.9,-1.13,.17],RA=[.02,1.25,-PI/2-.05];
let raf=0,on=false,last=0,mx=0,px=0,dpr=min(devicePixelRatio||1,LITE?1.75:2),W=0,Hh=0,dirty=6;
function frame(now){raf=0;if(!on||!W)return;const dt=min(.04,(now-last)/1000||.016);last=now;const b=window.brushing?.()||{s:-1},id=b.s<0?-1:b.s/120*28;let mv=b.run&&!RM;
 if(was&&!b.run&&b.s>=120)tf=now;was=b.run;const wv=(now-tf)/1000;
 st.forEach((s,j)=>{const o=order.indexOf(j),g=id<0?0:o<Math.floor(id)?1:o<id?.5*(id-o):0;if(RM)s.l=g;else{s.v+=((g-s.l)*150-s.v*13)*dt;s.l+=s.v*dt;if(abs(g-s.l)+abs(s.v)>.004)mv=true;else{s.l=g;s.v=0}}const l=s.l+(wv<2.4?.55*exp(-((wv*16-o)**2)/7):0);LV.value[j]=l;put(halo,j,P[j].x,P[j].y,.005,0,0,0,cl(l,.001,1.3));slot[j][0].array[slot[j][1]]=l});for(const m of TM)m.geometry.attributes.aL.needsUpdate=true;halo.instanceMatrix.needsUpdate=true;if(wv<2.4)mv=true;
 // 牙刷要去的地方：正在刷的那一顆，刷完再滑到下一顆
 let G=REST,A=RA,work=0;if(b.run&&!RM){const i=min(27,Math.floor(id)),n=min(27,i+1),t=ss(.80,1,id-i),p=P[order[i]],q=P[order[n]],un=(a,r)=>{while(a-r>PI)a-=TAU;while(a-r<-PI)a+=TAU;return a},ln=o=>o.a-Math.sign(o.x)*1.4*ss(1.2,1.78,abs(o.x)),a=un(lerp(ln(p),un(ln(q),ln(p)),t),ang[2]);A=[.24,.52,a];E.set(...A,'ZXY');tip.set(0,0,BL-.012).applyEuler(E);G=[lerp(p.x,q.x,t)+tip.x,lerp(p.y,q.y,t)+tip.y,.53+tip.z];work=1}
 const ds=hypot(G[0]-pos.x,G[1]-pos.y),li=min(1.1,max(0,ds-.35)*1.1);[0,1,2].forEach(i=>{const g=G[i]+(i==2?li:0),x=pos.getComponent(i);let v=vel.getComponent(i);v+=((g-x)*62-v*12.5)*dt;vel.setComponent(i,v);pos.setComponent(i,x+v*dt);ev[i]+=((A[i]-ang[i])*55-ev[i]*12)*dt;ang[i]+=ev[i]*dt});if(ds>.004||vel.length()>.004||hypot(...ev)>.004)mv=true;
 near+=((work&&ds<.35?1:0)-near)*(1-exp(-dt*7));ph+=dt*TAU*2.4;const c=cos(ph)*near,s=sin(ph)*near,sk=wv>.25&&wv<.95?sin(wv*44)*.07*sin((wv-.25)/.7*PI):0;brush.position.set(pos.x+c*.062,pos.y+s*.062+sk,pos.z+s*.008);brush.rotation.set(ang[0]+s*.03,ang[1]+c*.05,ang[2]+c*.02,'ZXY');UB.value.set(s*.075,-c*.075).rotateAround({x:0,y:0},-ang[2]);
 brush.visible=!(RM&&b.s>=0);px+=(mx-px)*(1-exp(-dt*5));if(abs(mx-px)>.002)mv=true;if(mv||dirty>0)R.shadowMap.needsUpdate=true;lens(cam,px*3,-3.2,D,X0,X1,Y1,Y0);R.render(scene,cam);dirty>0&&dirty--;if(mv||dirty>0)kick()}
const kick=()=>{if(!raf&&on)raf=requestAnimationFrame(frame)};
lens(cam,0,-3.2,D,X0,X1,Y1,Y0);try{await R.compileAsync(scene,cam)}catch{}await nap();
new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),m=mw.getBoundingClientRect(),u=m.width/5.2,cx=m.left+m.width/2-r.left,cy=m.top+m.height/2-r.top;if(!r.width||r.width==W&&r.height==Hh)return;W=r.width;Hh=r.height;X0=-cx/u;X1=(W-cx)/u;Y1=cy/u;Y0=(cy-Hh)/u;R.setPixelRatio(dpr);R.setSize(r.width,r.height,false);dirty=5;if(!on){on=true;last=performance.now();frame(last);on=false}else kick()}).observe(cv);new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){last=performance.now();dirty=4;kick()}}).observe(cv);
window.brushKick=()=>{dirty=max(dirty,2);kick()};if(!RM)addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&on){mx=e.clientX/innerWidth-.5;kick()}},{passive:true});
document.documentElement.classList.add('g3m')}

async function start(){const[hdr]=await Promise.all([tex('light'),document.fonts.load('400 60px "Warmhouse Hand"','溫寓').catch(()=>{})]);house(hdr);
 let go=()=>{go=()=>{};o.disconnect();mouth(hdr).catch(x=>{q('.brush .gl2')?.remove();console.warn('牙齒 3D 沒有啟動',x)})};const o=new IntersectionObserver(([e])=>e.isIntersecting&&go(),{rootMargin:'150% 0px'});o.observe(q('#brush'));intro.then(()=>go());setTimeout(()=>go(),RM?300:9000)}
boot(start,()=>q('.hero .gl')?.remove());
