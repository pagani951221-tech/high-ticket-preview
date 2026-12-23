// 首屏：平面圖立起來變成房子，播一次停在最後一格，點一下重播
{const box=$('#mv'),V=clip('m/h'),go=()=>{V.currentTime=0;play(V)};box.append(V);load(V);if(RM)V.addEventListener('loadedmetadata',()=>{V.currentTime=1e3},{once:true});else play(V);[box,$('#re')].forEach(e=>e.addEventListener('click',go))}

// 服務
const sb=[...document.querySelectorAll('#svl button')],si=[...document.querySelectorAll('#pics img')];
sb.forEach((b,i)=>{const on=()=>{sb.forEach((x,j)=>x.setAttribute('aria-pressed',j==i));si.forEach((x,j)=>x.classList.toggle('on',j==i))};b.addEventListener('click',on);b.addEventListener('pointerenter',e=>e.pointerType=='mouse'&&on())});

// 四段小模型：捲到就播一次，停在最後一格；點一下再看一次
document.querySelectorAll('.cs').forEach((b,i)=>{const v=clip('m/x'+(i+1));v.setAttribute('aria-hidden','true');b.append(v);near(b,()=>load(v));let done=RM;if(RM)v.addEventListener('loadedmetadata',()=>{v.currentTime=1e3},{once:true});
  new IntersectionObserver(([e])=>{if(e.isIntersecting&&!done){done=true;play(v)}else if(!e.isIntersecting&&!v.paused){v.pause();done=false}},{threshold:.6}).observe(b);b.addEventListener('click',()=>{load(v);v.currentTime=0;play(v)})});

// 轉盤：m/t/ 是繞房子一圈的 120 張圖，一張 3 度；w1–w5 是走進五個房間，前 1 秒走進去，後 1 秒倒著走出來
const ROOMS=[["客廳", 112, "客廳靠窗，沙發背後留一條走道，從玄關進來不用繞。"],
  ["餐廳", 8, "餐桌放在廚房和客廳中間，端菜、聊天都順。"],
  ["廚房", 117, "水槽、爐台、冰箱排在一起，轉身就拿得到。"],
  ["臥室", 4, "床頭不靠浴室的牆，晚上用水不會吵。"],
  ["浴室", 113, "洗手台和淋浴分開，早上兩個人可以同時用。"]];
{const N=120,box=$('#box'),cv=$('#tb'),x=cv.getContext('2d'),I=[],TB=$$('#tabs button'),mod=i=>(i%N+N)%N;let f=112,v=0,raf=0,last=0,px=null,far=0,to=null,shown=-1,at=null,want=null,busy=false;
  // 還沒載到的角度，先用最近的一張
  const pick=i=>{for(let d=0;d<=N/2;d++)for(const j of[mod(i+d),mod(i-d)])if(I[j])return j;return-1},paint=()=>{const j=pick(Math.round(f));if(j<0||j==shown)return;shown=j;const k=cover(cv,4/3);x.drawImage(I[j],k.x,k.y,k.W,k.H)};
  new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,1.5);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;x.setTransform(d,0,0,d,0,0);x.imageSmoothingQuality='high';shown=-1;paint()}).observe(cv);
  const tick=n=>{const dt=Math.min(.05,(n-last)/1e3);last=n;if(to){const k=clamp((n-to.t)/to.d);f=to.a+to.b*ease(k);if(k==1)stop()}else if(px==null){f+=v*dt;v*=Math.exp(-dt*3);if(Math.abs(v)<1)v=0}paint();raf=to||v||px!=null?requestAnimationFrame(tick):0},run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  // 轉 d 格；轉到一半又被打斷，也要讓等在後面的動作往下走
  const stop=()=>{const r=to?.r;to=null;f=mod(f);r?.()},spin=d=>new Promise(r=>{stop();v=0;if(RM||Math.abs(d)<.5){f=mod(f+d);paint();return r()}to={a:f,b:d,t:performance.now(),d:clamp(380+Math.abs(d)*26,420,1700),r};run()}),short=d=>{d=mod(d);return d>N/2?d-N:d};
  // 房間影片：第一格和轉盤那一張是同一個畫面，有畫面了才蓋上去
  const VS=ROOMS.map((_,i)=>{const V=clip('m/w'+(i+1),{poster:''});V.setAttribute('aria-hidden','true');box.append(V);return V});
  const until=(V,t)=>new Promise(r=>{const w=()=>V.currentTime>=t||V.ended||V.error?(V.pause(),r()):requestAnimationFrame(w);w()}),ready=V=>new Promise(r=>{if(V.readyState>1||V.error)return r();V.addEventListener('loadeddata',r,{once:true});V.addEventListener('error',r,{once:true})});
  const walk=async(i,out)=>{const V=VS[i];load(V);await ready(V);if(V.error)return true;if(out){if(!RM){play(V);await until(V,1.98)}V.classList.remove('on');V.currentTime=0;return}
    if(want!==i)return false;V.currentTime=RM?.98:0;await new Promise(r=>V.seeking?V.addEventListener('seeked',r,{once:true}):r());V.classList.add('on');if(!RM){play(V);await until(V,.98)}return true};
  const ui=()=>{TB.forEach((b,i)=>b.setAttribute('aria-pressed',i===want));box.classList.toggle('in',want!=null||at!=null);const t=want==null?'整間':ROOMS[want][0];if($('#rt').textContent!=t){$('#rt').textContent=t;$('#rd').textContent=want==null?'選一間走進去看。':ROOMS[want][2]}};
  // 要去哪一間：先走出來，再轉過去，再走進去；中途改主意就照最後一次按的
  const go=async i=>{want=i;ui();if(busy)return;busy=true;while(at!=want){if(at!=null){const o=at;await walk(o,true);at=null;continue}const k=want;await spin(short(ROOMS[k][1]-f));if(want!==k)continue;if(await walk(k))at=k}busy=false;ui()};
  TB.forEach((b,i)=>{b.addEventListener('click',()=>go(i));b.addEventListener('pointerenter',()=>nr&&load(VS[i]))});$('#back').addEventListener('click',()=>{go(null);box.focus({preventScroll:true})});
  const step=d=>{if(want!=null||at!=null)return;spin((to?to.a+to.b-f:Math.round(f)-f)+d)};$$('.rot button').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.r)));box.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d&&e.target==box){e.preventDefault();step(d)}});
  box.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||want!=null||at!=null)return;stop();v=0;px=e.clientX;box.classList.add('drag');box.setPointerCapture(e.pointerId);run()});
  box.addEventListener('pointermove',e=>{if(px==null)return;const d=(px-e.clientX)*73/cover(cv,4/3).W,n=performance.now();px=e.clientX;f+=d;v=lerp(v,d/Math.max(.008,(n-far)/1e3),.35);far=n});
  const end=()=>{if(px==null)return;px=null;box.classList.remove('drag');f=mod(f);if(RM||performance.now()-far>90)v=0;v=clamp(v,-150,150)};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  // 快捲到才載：先載每 4 格一張，再補齊，最後載房間影片
  let nr=false;const get=i=>new Promise(r=>{const m=new Image();m.onload=()=>{I[i]=m;paint();r()};m.onerror=r;m.src=`m/t/${SM?'s':''}${i}.webp`});
  near(box,async()=>{nr=true;const L=Array.from({length:N},(_,i)=>i),Q=[112,...L.filter(i=>i%4==0&&i!=112),...L.filter(i=>i%4)],w=async()=>{while(Q.length)await get(Q.shift())};await get(Q.shift());await Promise.all(Array.from({length:6},w));for(const V of VS){load(V);await ready(V)}},'1200px');ui()}

// 丈量
let text='';
function ask(){const n=+$('#ping').value,v=q=>[...document.querySelectorAll(q+':checked')].map(x=>x.value);$('#n').textContent=n;
  const c=Math.ceil(Math.sqrt(n*1.5));$('#mat').style.gridTemplateColumns=`repeat(${c},1fr)`;$('#mat').style.width=`min(100%,${c*52}px)`;$('#mat').innerHTML='<i></i>'.repeat(n);
  const w=v('[name=w]');text=`您好，想預約丈量。\n空間：${v('[name=t]')}，約 ${n} 坪（${Math.round(n*3.3058)} 平方公尺）\n狀況：${v('[name=h]')}${w.length?`\n想先解決：${w.join('、')}`:''}\n請問什麼時候方便？謝謝！`;$('#slip').textContent=text}
$('#ping').addEventListener('input',ask);$('#f').addEventListener('change',ask);ask();
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);$('#ok').textContent='已複製，到 LINE 貼上就可以。'}catch{getSelection().selectAllChildren($('#slip'));$('#ok').textContent='請按住已選取的文字複製。'}});
