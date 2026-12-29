// 熱氣：掀開鍋蓋才有，對著鍋口往上飄，越高越散；先把座標揉開再取雜訊的脊線，才會一縷一縷。畫面很柔，用一半的解析度就夠。開了「減少動態」就不畫
const fog=(()=>{const c=$('#fog'),box=$('#mv'),g=!RM&&c.getContext('webgl',{antialias:false});if(!g){c.remove();return()=>{}}
  const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[g.FRAGMENT_SHADER,`precision highp float;uniform vec2 r;uniform vec3 p;uniform float t,a;
float h(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*7.13);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float f(vec2 q){return n(q)*.54+n(q*2.03+7.1)*.27+n(q*4.1+3.7)*.13+n(q*8.3+1.9)*.06;}
void main(){vec2 q=(gl_FragCoord.xy-p.xy)/p.z;float y=q.y,s=t*.54;
  vec2 u=vec2(q.x*1.25+sin(y*1.3-t*.5)*.10*max(y,0.),y*.62-s);vec2 w=vec2(f(u*1.1+vec2(3.1,t*.06)),f(u*1.1+vec2(9.7,-t*.05)))-.5;
  float d=f(u*1.5+w*2.1),k=1.-abs(f(u*1.05+w*2.8+5.)*2.-1.);d=smoothstep(.34,.86,d*.62+pow(k,3.)*.42);
  float e=length(vec2(q.x,(y-.02)/.46)),b=smoothstep(1.0,.45,e),m=smoothstep(.98+.10*y,.12,abs(q.x-.05*y))*smoothstep(-.30,.30,y);
  float z=max(b*.72,m)*smoothstep(1.,.50,gl_FragCoord.y/r.y);d=1.-exp(-d*z*a*1.55);gl_FragColor=vec4(vec3(1.,.995,.985)*d,d);}`]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.getShaderParameter(o,g.COMPILE_STATUS)||console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const U=n=>g.getUniformLocation(p,n),[ur,up,ut,ua]=['r','p','t','a'].map(U);
  let lv=0,to=0,on=false,raf=0,t=20,last=0;
  const fit=()=>{const k=cover(box,SM?.896:1.6,box.clientWidth<box.clientHeight?.82:innerWidth<1301&&!SM?.15:.5),rx=(SM?.328:.184)*k.W,x=k.x+(SM?.510:.646)*k.W,y=k.y+.36*k.H,W=rx*2.7,b=y+rx*.62,T=Math.max(0,y-rx*2.5);Object.assign(c.style,{left:box.offsetLeft+x-W/2+'px',top:box.offsetTop+T+'px',width:W+'px',height:b-T+'px'});c.width=W*.5;c.height=(b-T)*.5;g.viewport(0,0,c.width,c.height);g.uniform2f(ur,c.width,c.height);g.uniform3f(up,c.width/2,rx*.31,rx*.5)};
  const tick=n=>{const d=Math.min(.05,(n-last)/1e3);last=n;t+=d;lv+=(to-lv)*(1-Math.exp(-d*(to>lv?2.2:3.2)));g.uniform1f(ut,t);g.uniform1f(ua,lv);g.drawArrays(g.TRIANGLES,0,3);raf=on&&(lv>.004||to>0)?requestAnimationFrame(tick):0},run=()=>{if(on&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  new ResizeObserver(fit).observe(box);fit();seen(box,v=>{on=v;run()});return v=>{to=v;run()}})();

// 首屏：往右拉掀開鍋蓋，往左拉蓋回去。影片前半段是掀開，後半段是同一段倒著放
{const box=$('#mv'),btn=$('#tg'),V=clip('m/h'),T=2.5;box.append(V);load(V);let open=false,goal=null,drag=null,raf=0,want=0;
  const u=()=>{const t=V.currentTime;return clamp((t<=T?t:2*T-t)/T)},label=()=>btn.textContent=open?'蓋上鍋蓋':'掀開鍋蓋',air=()=>fog(clamp((u()-.16)/.5));
  const tick=()=>{air();if(goal!=null&&V.currentTime>=goal-.02){V.pause();if(goal>=2*T-.03)V.currentTime=0;goal=null}raf=goal!=null||drag?requestAnimationFrame(tick):0},run=()=>{raf||(raf=requestAnimationFrame(tick))};
  const go=o=>{open=o;label();const k=u();if(RM){V.currentTime=o?T-.02:0;return}goal=o?T-.02:2*T-.02;const t=o?k*T:2*T-k*T;if(Math.abs(V.currentTime-t)>.03)V.currentTime=t;play(V);run()};
  V.addEventListener('seeked',()=>{air();if(drag&&Math.abs(V.currentTime-want)>.03)V.currentTime=want});
  box.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,u:u(),m:0};want=drag.u*(T-.02);V.pause();goal=null;if(e.pointerType=='mouse')box.setPointerCapture(e.pointerId);run()});
  box.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));want=clamp(drag.u+d/(innerWidth*(SM?.6:.34)))*(T-.02);if(!V.seeking)V.currentTime=want});
  // 手指上下滑動捲頁面時瀏覽器會送 pointercancel，那不算點一下
  const end=e=>{if(!drag)return;const m=drag.m,k=want/(T-.02);drag=null;go(m<6&&e.type=='pointerup'?!open:k>.5)};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);btn.addEventListener('click',()=>go(!open));
  const st=()=>setTimeout(()=>go(true),RM?0:700);V.readyState>1?st():V.addEventListener('loadeddata',st,{once:true})}

// 食材：捲到哪一樣，就倒那一樣
steps($('#food'),$('#pour'),$$('#cap li'),i=>'m/'+'gdr'[i]);

// 日期都用當地時間的中午算，避開時區和換日
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const noon=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const md=d=>`${d.getMonth()+1} 月 ${d.getDate()} 日`,W='日一二三四五六';
const due=$('#due');due.value=iso(add(new Date(),60));
let text='';const write=slip(()=>text);
function draw(e){
  if(!due.value)return;
  const s=add(noon(due.value),+$('[name=off]:checked').value),z=add(s,29);
  text=`您好，想詢問月子餐。\n預產期：${noon(due.value).getFullYear()} 年 ${md(noon(due.value))}\n希望送餐：${md(s)}到 ${md(z)}，共 30 天`+(picked('q').length?`\n\n想先請問：\n${picked('q').map(x=>'・'+x).join('\n')}`:'')+'\n\n再麻煩您回覆，謝謝！';write();
  if(e?.target.name=='q')return;
  $('#span').innerHTML=`<em>${md(s)}</em>開始，<br>吃到 ${md(z)}`;
  $('#cal').innerHTML=[...W].map(w=>`<small>${w}</small>`).join('')+'<div class="n"></div>'.repeat(s.getDay())+Array.from({length:30},(_,i)=>{const d=add(s,i);return`<div style="--i:${i}"${i?'':' class="f"'}>${d.getDate()}${!i||d.getDate()==1?`<span>${d.getMonth()+1} 月</span>`:''}</div>`}).join('');lids.lay();
}

// 日曆：一天一個小盅，蓋子一顆一顆蓋上。l＝青瓷，lr＝第一天的紅釉；30 格排成 6 欄 5 列，影子在這裡畫
const lids=(()=>{const c=$('#lids'),x=c.getContext('2d'),cal=$('#cal'),IM=['lr','l'].map(()=>new Image());let P=[],t0=0,raf=0,live=false,due_=false;
  const sh=document.createElement('canvas');sh.width=sh.height=128;{const q=sh.getContext('2d'),g=q.createRadialGradient(64,64,8,64,64,64);[[0,.54],[.52,.40],[.72,.17],[.88,.04],[1,0]].forEach(([k,a])=>g.addColorStop(k,`rgba(38,54,45,${a})`));q.fillStyle=g;q.fillRect(0,0,128,128)}
  const paint=now=>{raf=0;let busy=false;x.clearRect(0,0,c.clientWidth,c.clientHeight);const F=P.map((_,i)=>RM?29:clamp(Math.floor((now-t0)*.06-i*1.56),0,29));
    P.forEach((p,i)=>{const z=F[i]?1-Math.min(1,F[i]/10.5)**2:0,s=p.s*.98;x.globalAlpha=1;x.drawImage(sh,p.x-s*.42,p.y-s*.36,s,s);if(z){x.globalAlpha=(1-z)*.6;const o=s*z*.55;x.drawImage(sh,p.x-s*.45+o,p.y-s*.40+o,s,s)}});x.globalAlpha=1;
    P.forEach((p,i)=>{const f=F[i],m=IM[i?1:0],q=m.width/6;busy||=f<29;x.drawImage(m,f%6*q,(f/6|0)*q,q,q,p.x-p.s/2,p.y-p.s/2,p.s,p.s)});if(busy)raf=requestAnimationFrame(paint)};
  const place=()=>{const d=Math.min(devicePixelRatio||1,2);P=$$('div:not(.n)',cal).map(e=>({x:e.offsetLeft+e.offsetWidth/2-c.offsetLeft,y:e.offsetTop+e.offsetHeight/2-c.offsetTop,s:e.offsetWidth*1.30}));c.width=c.clientWidth*d;c.height=c.clientHeight*d;x.setTransform(d,0,0,d,0,0)};
  const start=()=>{if(!due_||!IM.every(m=>m.complete&&m.width))return;live=true;cal.classList.add('go');place();t0=performance.now();raf||paint(t0)};
  near(cal,()=>IM.forEach((m,i)=>{m.onload=start;m.src=`m/${i?'l':'lr'}.webp`}));
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();due_=true;start()}},{threshold:.3}).observe(cal);
  new ResizeObserver(()=>{if(live){place();raf||paint(performance.now())}}).observe(cal);
  return{lay:()=>live&&start()}})();
due.addEventListener('change',draw);$$('[name=off],#qs input').forEach(i=>i.addEventListener('change',draw));draw();
