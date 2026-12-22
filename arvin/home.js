const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
// 格局：座標就是平面圖上的位置
const ROOMS={
  living:['客廳',0,180,330,240,'#D8B78F','客廳靠窗，沙發背後留一條走道，從玄關進來不用繞。'],
  dining:['餐廳',0,0,200,180,'#E3C8A4','餐桌放在廚房和客廳中間，端菜、聊天都順。'],
  kitchen:['廚房',200,0,130,180,'#CFD5D6','水槽、爐台、冰箱排在一起，轉身就拿得到。'],
  bedroom:['臥室',330,0,270,230,'#D3AE86','床頭不靠浴室的牆，晚上用水不會吵。'],
  bath:['浴室',330,230,270,190,'#C5D2D4','洗手台和淋浴分開，早上兩個人可以同時用。']};
// 牆：[x1,y1,x2,y2,高]，門洞就是留空的地方；靠近看的人的那面外牆做矮，才看得到客廳
const WALLS=[[0,0,600,0],[600,0,600,420],[600,420,0,420,26],[0,420,0,330],[0,260,0,0],[200,0,200,90],[0,180,70,180],[330,0,330,130],[330,185,330,290],[330,345,330,420],[330,230,600,230]];
// 家具：[x,y,寬,深,高,色]
const BOX=[[70,340,170,46,30,'#5E6B86'],[70,386,170,14,50,'#4C5873'],[115,282,80,40,18,'#8A5E3A'],[100,192,120,14,26,'#B98E62'],[52,62,96,56,30,'#8A5E3A'],[34,70,12,14,20,'#24503F'],[34,96,12,14,20,'#24503F'],[154,70,12,14,20,'#24503F'],[154,96,12,14,20,'#24503F'],[206,8,118,30,38,'#EDEEEC'],[294,38,30,86,38,'#EDEEEC'],[440,14,120,130,22,'#F3F1EA'],[440,8,120,8,46,'#7A543A'],[564,20,26,28,22,'#8A5E3A'],[340,12,34,104,74,'#B98E62'],[500,340,92,72,24,'#FBFBF9'],[345,238,90,26,36,'#FBFBF9']];
const shade=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function wall([a,b,c,d,H=92]){
  const L=Math.hypot(c-a,d-b),r=Math.atan2(d-b,c-a)*180/Math.PI,h=Math.abs(b-d)<1,T=8;
  return`<div class="wall" style="left:${a}px;top:${b}px;transform:rotateZ(${r}deg)">`+
   [[-T/2,h?'#F4F4F1':'#DADDDC'],[T/2,h?'#E4E6E4':'#CDD1D1']].map(([o,k])=>`<i style="left:${-T/2}px;top:0;width:${L+T}px;height:${H}px;background:${k};transform-origin:0 0;transform:translateY(${o}px) rotateX(90deg)"></i>`).join('')+
   `<i style="left:${-T/2}px;top:${-T/2}px;width:${L+T}px;height:${T}px;background:#15181E;transform:translateZ(${H}px)"></i></div>`}
function box([x,y,w,d,h,c]){const f=(s,k)=>`<i style="background:${shade(c,k)};transform-origin:0 0;${s}"></i>`;
  return`<div class="b" style="left:${x}px;top:${y}px">`+f(`width:${w}px;height:${d}px;transform:translateZ(${h}px)`,1)+f(`width:${w}px;height:${h}px;transform:translateY(${d}px) rotateX(90deg)`,.86)+f(`width:${w}px;height:${h}px;transform:rotateX(90deg)`,.86)+f(`width:${d}px;height:${h}px;transform:rotateZ(90deg) rotateX(90deg)`,.74)+f(`width:${d}px;height:${h}px;transform:translateX(${w}px) rotateZ(90deg) rotateX(90deg)`,.74)+'</div>'}
const svgFill=`<svg class="fills" viewBox="0 0 600 420">${Object.entries(ROOMS).map(([k,r])=>`<rect data-k="${k}" x="${r[1]}" y="${r[2]}" width="${r[3]}" height="${r[4]}" fill="${r[5]}"/>`).join('')}</svg>`;
const svgLine=`<svg class="lines" viewBox="0 0 600 420"><g fill="none" stroke="#1C3FC4" stroke-linecap="square"><g stroke-width="8">${WALLS.map(w=>`<path d="M${w[0]} ${w[1]}L${w[2]} ${w[3]}"/>`).join('')}</g><g stroke-width="1.5">${BOX.map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>`).join('')}<path d="M0 260H70A70 70 0 0 1 0 330M330 130H275A55 55 0 0 0 330 185M330 290H275A55 55 0 0 0 330 345M0-30H600M0-38V-22M600-38V-22M200-36V-24M330-36V-24M632 0V420M624 0H640M624 420H640M626 230H638"/></g></g><g fill="#1C3FC4" font-family="Archivo,sans-serif" font-size="15" font-weight="600" text-anchor="middle"><text x="100" y="-40">400</text><text x="265" y="-40">260</text><text x="465" y="-40">540</text><text x="654" y="120">460</text><text x="654" y="330">380</text></g></svg>`;
const plan=()=>`<div class="world"><div class="plan">${svgFill}${svgLine}<div class="up">${WALLS.map(wall).join('')}${BOX.map(box).join('')}</div></div></div>`;
// 立體畫面在 scene.js；手機或瀏覽器跑不動時才用這個 CSS 版
window.flat=()=>{$('#fit1').innerHTML=plan();$('#fit2').innerHTML=plan();$('#fit2 .lines').remove();room(T3.room,false)};
function fit(){const w=innerWidth,h=innerHeight,m=w<=900,e=$('.eye').style;
  e.setProperty('--k',m?w*.86/690:Math.min(w*.49/690,h*.64/470));e.setProperty('--ox',m?'-2%':'21%');e.setProperty('--oy',m?'2%':'11%');
  const b=$('#box').getBoundingClientRect();$('#box').style.setProperty('--k2',Math.min(b.width/830,b.height/640))}
fit();addEventListener('resize',fit);

// 服務
const sb=[...document.querySelectorAll('#svl button')],si=[...document.querySelectorAll('#pics img')];
sb.forEach((b,i)=>{const on=()=>{sb.forEach((x,j)=>x.setAttribute('aria-pressed',j==i));si.forEach((x,j)=>x.classList.toggle('on',j==i))};b.addEventListener('click',on);b.addEventListener('pointerenter',e=>e.pointerType=='mouse'&&on())});

// 四張圖：線畫完就動一次；點一下再看一次
const fio=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');fio.unobserve(e.target)}}),{threshold:.72});
document.querySelectorAll('.draw figure').forEach(f=>{fio.observe(f);f.addEventListener('click',()=>{f.classList.remove('go');f.offsetWidth;f.classList.add('go')})});

// 轉一轉：拖曳，放手後帶一點慣性；選房間時轉過去
const bx=$('#box');let rz=-34,vz=0,tz=null,raf=0,px=null;
const T3=window.T3={rz,room:'living'},put=()=>{bx.style.setProperty('--rz',rz+'deg');T3.rz=rz;T3.kick?.()};bx.style.setProperty('--rx','56deg');put();
const loop=()=>{raf=0;if(tz!=null){const d=tz-rz;rz+=d*.09;if(Math.abs(d)<.1){rz=tz;tz=null}}else{rz+=vz;vz*=.94}put();if(tz!=null||Math.abs(vz)>.04)raf=requestAnimationFrame(loop)};
const go=()=>{if(RM){if(tz!=null)rz=tz;tz=null;vz=0;put()}else if(!raf)raf=requestAnimationFrame(loop)};
bx.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;px=e.clientX;vz=0;tz=null;bx.setPointerCapture(e.pointerId);bx.classList.add('drag')});
bx.addEventListener('pointermove',e=>{if(px==null)return;const d=(e.clientX-px)*-.35;px=e.clientX;rz+=d;vz=d;put()});
const end=()=>{if(px==null)return;px=null;bx.classList.remove('drag');go()};bx.addEventListener('pointerup',end);bx.addEventListener('pointercancel',end);
document.querySelectorAll('.rot button').forEach(b=>b.addEventListener('click',()=>{tz=(tz??rz)+ +b.dataset.r;go()}));
const ANG={living:-20,dining:-150,kitchen:160,bedroom:140,bath:34};
$('#rp').innerHTML=Object.entries(ROOMS).map(([k,r])=>`<img data-k="${k}" src="img/${k}-m.webp" alt="${r[0]}（示意照片）" loading="lazy">`).join('');
$('#tabs').innerHTML=Object.entries(ROOMS).map(([k,r])=>`<button data-k="${k}">${r[0]}</button>`).join('');
function room(k,turn=true){const r=ROOMS[k];if(T3.room!=k){T3.room=k;T3.at=performance.now()}
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));
  document.querySelectorAll('#rp img').forEach(i=>i.classList.toggle('on',i.dataset.k==k));
  document.querySelectorAll('#fit2 .fills rect').forEach(q=>q.setAttribute('fill',q.dataset.k==k?'#1C3FC4':ROOMS[q.dataset.k][5]));
  $('#rt').textContent=r[0];$('#rd').textContent=r[6];
  if(turn){tz=ANG[k]+360*Math.round((rz-ANG[k])/360);vz=0;go()}}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');b&&room(b.dataset.k)});room('living',false);

// 丈量
let text='';
function ask(){const n=+$('#ping').value,v=q=>[...document.querySelectorAll(q+':checked')].map(x=>x.value);$('#n').textContent=n;
  const c=Math.ceil(Math.sqrt(n*1.5));$('#mat').style.gridTemplateColumns=`repeat(${c},1fr)`;$('#mat').style.width=`min(100%,${c*52}px)`;$('#mat').innerHTML='<i></i>'.repeat(n);
  const w=v('[name=w]');text=`您好，想預約丈量。\n空間：${v('[name=t]')}，約 ${n} 坪（${Math.round(n*3.3058)} 平方公尺）\n狀況：${v('[name=h]')}${w.length?`\n想先解決：${w.join('、')}`:''}\n請問什麼時候方便？謝謝！`;$('#slip').textContent=text}
$('#ping').addEventListener('input',ask);$('#f').addEventListener('change',ask);ask();
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);$('#ok').textContent='已複製，到 LINE 貼上就可以。'}catch{getSelection().selectAllChildren($('#slip'));$('#ok').textContent='請按住已選取的文字複製。'}});
