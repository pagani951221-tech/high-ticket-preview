// 門診時段
const DAY=['一','二','三','四','五','六'],SES=[['早上','09:30','12:00'],['下午','13:30','17:00'],['晚上','18:00','21:00']];
const open=(d,s)=>d>=1&&d<=6&&!(d==6&&s==2); // 週日休診，週六沒有晚上
const min=t=>{const[h,m]=t.split(':');return h*60+ +m};

// 台灣現在是星期幾、幾點 → 正在看診，或下一個時段
function status(d,m){
  for(let s=0;s<3;s++)if(open(d,s)&&m>=min(SES[s][1])&&m<min(SES[s][2]))return{on:true,d,s};
  for(let k=0;k<8;k++){const x=(d+k)%7;for(let s=0;s<3;s++)if(open(x,s)&&(k||m<min(SES[s][1])))return{on:false,d:x,s,k}}
}
console.assert(status(1,600).on&&status(1,750).s==1&&status(6,1100).d==1&&status(0,600).k==1&&status(3,1300).k==1,'門診狀態算錯');
function taipei(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),p.hour*60+ +p.minute]}

let pick=null;
// 樓房：影片播完停在最後一格；窗戶上的按鈕位置由場景算好（geo.js）
const C=SM?[.42,.55]:[0,1],film=$('#film'),V=clip('m/h',{poster:RM?`m/e${SM}.webp`:`m/h${SM}.webp`}),px=(x,y)=>[(x-C[0])/C[1],y];
$('.v',film).append(V);
$('#grid').innerHTML=SES.map(([n,a,b],s)=>DAY.map((d,i)=>`<button class="win" data-d="${i+1}" data-s="${s}" ${open(i+1,s)?`aria-label="星期${d}${n} ${a} 到 ${b}，約這個時段"`:`disabled aria-label="星期${d}${n}休診"`}><i class="dk"></i><i class="rg"></i></button>`).join('')).join('')+DAY.map(d=>`<span class="lb d">${d}</span>`).join('')+SES.map(([n])=>`<span class="lb h">${n}</span>`).join('')+'<div class="tip" aria-hidden="true"></div>';
// 場景裡的編號順序：WIN[s*6+d] 由上往下、由左往右
const WB=WIN.map(q=>{const p=q.map(v=>px(...v)),x=p.map(v=>v[0]),y=p.map(v=>v[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]});
const ROW=[0,1,2].map(s=>s).sort((a,b)=>WB[a*6][1]-WB[b*6][1]),box=(s,i)=>WB[ROW[s]*6+i];
function lay(){const W=film.clientWidth,H=film.clientHeight,dx=(box(0,1)[0]-box(0,0)[0]),dy=box(1,0)[1]-box(0,0)[1];
  $$('.win').forEach(w=>{const s=+w.dataset.s,i=w.dataset.d-1,[x0,y0,x1,y1]=box(s,i),cx=(x0+x1)/2,cy=(y0+y1)/2,l=(cx-dx/2)*W,t=(cy-dy/2)*H;Object.assign(w.style,{left:l+'px',top:t+'px',width:dx*W+'px',height:dy*H+'px'});
    $$('i',w).forEach(e=>{const X=x0*W-l,Y=y0*H-t;Object.assign(e.style,{left:X+'px',top:Y+'px',width:(x1-x0)*W+'px',height:(y1-y0)*H+'px'});if(e.className=='dk'){e.style.backgroundImage=`url(m/x${SM}.webp)`;e.style.backgroundSize=`${W}px ${H}px`;e.style.backgroundPosition=`${-x0*W}px ${-y0*H}px`}})});
  $$('.lb.d').forEach((e,i)=>{const b=box(0,i);e.style.left=(b[0]+b[2])/2*W+'px';e.style.top=b[1]*H-Math.max(9,H*.0185)+'px'});
  $$('.lb.h').forEach((e,s)=>{const b=box(s,0);e.style.left=b[0]*W-(b[2]-b[0])*W*.52+'px';e.style.top=(b[1]+b[3])/2*H+'px'})}
lay();new ResizeObserver(lay).observe(film);
const done=()=>film.classList.add('end');V.addEventListener('ended',done);V.addEventListener('error',done);
if(RM)done();else{load(V);play(V);setTimeout(done,6000);seen(film,on=>{if(on&&V.paused&&!V.ended)play(V)})}
const tip=$('.tip'),say=w=>{if(!w||w.disabled){tip.classList.remove('on');return}const s=+w.dataset.s,i=w.dataset.d-1,[n,a,b]=SES[s];tip.innerHTML=`星期${DAY[i]}${n}　${a}–${b}`;const W=film.clientWidth,H=film.clientHeight,q=box(s,i),h=tip.offsetWidth/2+8;tip.style.left=Math.min(W-h,Math.max(h,(q[0]+q[2])/2*W))+'px';tip.style.top=q[1]*H-10+'px';tip.classList.add('on')};
$('#grid').addEventListener('pointerover',e=>e.pointerType=='mouse'&&say(e.target.closest('.win')));$('#grid').addEventListener('pointerleave',()=>say());$('#grid').addEventListener('focusin',e=>say(e.target.closest('.win')));$('#grid').addEventListener('focusout',()=>say());
function tick(){const[d,m]=taipei(),x=status(d,m);
  $('#now').classList.toggle('on',x.on);$('#now span').textContent=x.on?`現在是看診時段，到 ${SES[x.s][2]}`:`下一個時段：${x.k==0?'今天':x.k==1?'明天':'星期'+DAY[x.d-1]} ${SES[x.s][1]}`;
  $$('.win').forEach(w=>{const wd=+w.dataset.d,s=+w.dataset.s;w.classList.toggle('live',x.on&&wd==x.d&&s==x.s);w.classList.toggle('past',d>0&&(wd<d||wd==d&&m>=min(SES[s][2])))});
  return x}
const first=tick();pick={d:first.d,s:first.s};setInterval(tick,30000);

// 約時間
$('#sd').innerHTML=DAY.map((d,i)=>`<label><input type="radio" name="d" value="${i+1}">${d}</label>`).join('');
$('#sh').innerHTML=SES.map(([n,a],s)=>`<label><input type="radio" name="s" value="${s}">${n} ${a}</label>`).join('');
let text='';
function book(){if(!open(pick.d,pick.s))pick.s=1;
  $(`[name=d][value="${pick.d}"]`).checked=true;$(`[name=s][value="${pick.s}"]`).checked=true;
  const no=$('[name=s][value="2"]');no.disabled=pick.d==6;no.parentNode.style.opacity=pick.d==6?.45:1;
  $$('.win').forEach(w=>w.setAttribute('aria-pressed',w.dataset.d==pick.d&&w.dataset.s==pick.s&&!!pick.by));
  const[n,a,b]=SES[pick.s];text=`您好，想約看診。\n時間：星期${DAY[pick.d-1]}${n}（${a}–${b}）\n項目：${$('[name=w]:checked').value}\n${$('[name=o]:checked').value}\n請問這個時段可以嗎？謝謝！`;$('#slip').textContent=text}
$('#grid').addEventListener('click',e=>{const w=e.target.closest('.win');if(!w)return;pick={d:+w.dataset.d,s:+w.dataset.s,by:1};book();const t=$('#book');window.lenis?lenis.scrollTo(t,{offset:-40,duration:1.4}):t.scrollIntoView()});
$('#f').addEventListener('change',e=>{if(e.target.name=='d')pick.d=+e.target.value;if(e.target.name=='s')pick.s=+e.target.value;book()});book();
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);$('#ok').textContent='已複製，到 LINE 貼上就可以。'}catch{getSelection().selectAllChildren($('#slip'));$('#ok').textContent='請按住已選取的文字複製。'}});


// 四扇窗：捲到就輪流播一次，停在最後一格；點一下（或滑鼠移上去）重播
$$('.arch').forEach((b,i)=>{const v=clip('m/w'+(i+1));v.setAttribute('aria-hidden','true');b.append(v);let go=false;near(b,()=>film.classList.contains('end')?load(v):V.addEventListener('ended',()=>load(v),{once:true}));const again=()=>{if(RM||!go||!(v.ended||v.currentTime>1.2))return;v.currentTime=0;play(v)};
  const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;o.disconnect();load(v);if(RM){const f=()=>v.currentTime=1e3;v.readyState?f():v.addEventListener('loadedmetadata',f,{once:true});return}setTimeout(()=>{go=true;play(v)},innerWidth>1100?i*380:0)},{threshold:.35});o.observe(b);
  b.addEventListener('click',()=>{if(RM)return;go=true;load(v);v.currentTime=0;play(v)});b.addEventListener('pointerenter',e=>e.pointerType=='mouse'&&again())});

// 刷牙：上下各 14 顆，由左上開始繞一圈回到左下，每顆約 4.3 秒
{const Z=['左上','右上','右下','左下'],TT=120,n=28,im=s=>Object.assign(new Image,{src:s}),A=im('m/t0.webp'),B=im('m/t1.webp'),K=im('m/b.webp'),cv=$('#mouth'),fl=$('#fly'),sec=$('#brush');
 const P=TEETH.map(q=>{const c=[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/4),e=[q[1][0]-q[0][0],q[1][1]-q[0][1]],f=[q[3][0]-q[0][0],q[3][1]-q[0][1]];return{c,e,f}});
 let t0=0,on=false,s=-1,W=0,H=0,fin=-1,sh=null,cur=null,ok=false,dirty=true,raf=0,last=0,vis=false;
 const x=cv.getContext('2d'),y=fl.getContext('2d'),dp=Math.min(devicePixelRatio||1,SM?2:1.6);
 const fit=()=>{const m=cv.parentNode,r=sec.getBoundingClientRect(),q=m.getBoundingClientRect();W=q.width;H=q.height;cv.width=W*dp;cv.height=H*dp;fl.width=r.width*Math.min(dp,1.6);fl.height=r.height*Math.min(dp,1.6);fl._k=Math.min(dp,1.6);fl._o=[q.left-r.left,q.top-r.top];dirty=true;kick()};
 const hole=(g,p,k)=>{const a=Math.atan2(p.e[1]*H,p.e[0]*W);g.ellipse(p.c[0]*W,p.c[1]*H,Math.hypot(p.e[0]*W,p.e[1]*H)*.5*k,Math.hypot(p.f[0]*W,p.f[1]*H)*.5*k,a,0,7)};
 // 牙齒：先畫沒刷的，再把刷過的那幾顆換成乾淨的
 const mouth=()=>{if(!A.naturalWidth||!B.naturalWidth)return;x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H);x.globalAlpha=1;x.drawImage(A,0,0,W,H);const f=s<0?0:s/TT*n,k=Math.floor(f);if(k>0){x.save();x.beginPath();for(let i=0;i<Math.min(n,k);i++){const p=P[i];x.moveTo(p.c[0]*W+9999,0);hole(x,p,1.2)}x.clip();x.drawImage(B,0,0,W,H);x.restore()}
  if(k<n&&f>k){x.save();x.beginPath();hole(x,P[k],1.16);x.clip();x.globalAlpha=ease(f-k);x.drawImage(B,0,0,W,H);x.restore()}};
 // 牙刷：圖上柄朝上、刷毛朝右；mm＝一公釐是幾 px
 const rest=()=>innerWidth>900?{x:.985,y:.71,a:.16,f:1}:{x:.905,y:.62,a:.05,f:1};
 const goal=()=>{if(!on||RM)return{...rest(),w:0};const f=s/TT*n,i=Math.min(n-1,Math.floor(f)),j=Math.min(n-1,i+1),t=ease(clamp((f-i-.8)/.2)),p=P[i].c,q=P[j].c,X=lerp(p[0],q[0],t),Y=lerp(p[1],q[1],t),nx=(X-.5)*2,up=Y<.5;return{x:X,y:Y,a:up?nx*.42:Math.PI-nx*.42,f:(X<.5?1:-1)*(up?1:-1),w:1}};
 const brush=now=>{const k=fl._k;y.setTransform(k,0,0,k,0,0);y.clearRect(0,0,fl.width/k,fl.height/k);if(!K.naturalWidth||RM&&on)return;if(!sh){sh=document.createElement('canvas');sh.width=20;sh.height=120;const g=sh.getContext('2d');g.drawImage(K,3,3,14,114);g.globalCompositeOperation='source-in';g.fillStyle='#3a2f1a';g.fillRect(0,0,20,120)}
  const G=goal(),dt=Math.min(.05,(now-last)/1000);last=now;if(!cur||RM)cur={...G,n:0};const e=1-Math.exp(-dt*7),mv=1-Math.exp(-dt*9);cur.x+=(G.x-cur.x)*mv;cur.y+=(G.y-cur.y)*mv;cur.a+=(G.a-cur.a)*e;cur.f+=(G.f-cur.f)*(1-Math.exp(-dt*11));cur.w+=(G.w-cur.w)*e;
  const mm=W/75.6,c=now/1000*Math.PI*2*2.3,o=cur.w,X=fl._o[0]+cur.x*W+Math.cos(c)*mm*1.5*o,Y=fl._o[1]+cur.y*H+Math.sin(c)*mm*2.1*o,h=138*mm,w=h/6,sx=(Math.abs(cur.f)<.22?.22*Math.sign(cur.f||1):cur.f),cx=-6.5*mm*o;
  const put=(im,dx,dy,al,g=0)=>{y.save();y.globalAlpha=al;y.translate(X+dx,Y+dy);y.rotate(cur.a+Math.sin(c)*.02*o);y.scale(sx,1);y.drawImage(im,cx-w/2-g,-h*.8623-g,w+2*g,h+2*g);y.restore()};
  y.imageSmoothingQuality='high';put(sh,mm*2.6,mm*4.2,.26,mm*2.2);put(K,0,0,1);
  return on||Math.abs(G.x-cur.x)+Math.abs(G.y-cur.y)+Math.abs(G.a-cur.a)+Math.abs(G.f-cur.f)+Math.abs(G.w-cur.w)>.004};
 const tick=now=>{raf=0;if(on){s=Math.min(TT,(Date.now()-t0)/1000);say2();if(s>=TT)stop()}const f=s<0?0:s/TT*n;if(dirty||f!=fin){mouth();fin=f;dirty=!(A.naturalWidth&&B.naturalWidth)}const go=brush(now);if(vis&&(go||dirty||on))kick()};
 const kick=()=>{if(!raf&&vis){if(performance.now()-last>200)last=performance.now();raf=requestAnimationFrame(tick)}};
 let zn=-1,sc='';const say2=()=>{const z=Math.min(3,Math.floor(s/30)),r=Math.ceil(TT-s),t=`${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`;if(t!=sc)$('#sec').textContent=sc=t;if(z!=zn){zn=z;$('#zone').textContent=`現在刷${Z[z]}這一區`}if(s>=TT)$('#zone').textContent='兩分鐘到了，四區都刷到了。'};
 function stop(){on=false;$('#go').textContent='再刷一次'}
 $('#go').addEventListener('click',()=>{if(on){stop();$('#zone').textContent='先停在這裡。';kick();return}t0=Date.now();zn=-1;on=true;$('#go').textContent='停下來';if(innerWidth<=900)sec.scrollIntoView({behavior:RM?'auto':'smooth'});kick()});
 window.brushAt=v=>{on=true;t0=Date.now()-v*1000;zn=-1;kick()}; // 檢查用
 [A,B,K].forEach(i=>i.addEventListener('load',()=>{dirty=true;kick()}));new IntersectionObserver(([e])=>{vis=e.isIntersecting;kick()}).observe(sec);new ResizeObserver(fit).observe(sec);fit()}
