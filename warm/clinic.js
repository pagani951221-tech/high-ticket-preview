const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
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
$('#grid').innerHTML='<span></span>'+DAY.map(d=>`<span class="d">${d}</span>`).join('')+SES.map(([n,a],s)=>`<span class="h">${n}<br>${a}</span>`+DAY.map((d,i)=>`<button class="win" data-d="${i+1}" data-s="${s}" ${open(i+1,s)?`aria-label="星期${d}${n}，約這個時段"`:`disabled aria-label="星期${d}${n}休診"`}></button>`).join('')).join('');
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

// 電梯按鈕：直接到那一層停住的位置（對應 CSS ride 的停留點）
const STOP=[.03,.22,.41,.60,.79,.98];
// 樓層面板：到哪一層，哪一顆亮；移動時箭頭跑
{const L=$('#lift'),P=$('.panel'),B=$$('.panel button'),dir=$('.dir');let r=0,py=0;const f=()=>{r=0;const b=L.getBoundingClientRect(),h=innerHeight;if(b.top>h||b.bottom<0)return;const u=((-b.top)/(b.height-h)-.08)/.92,i=STOP.reduce((m,s,j)=>Math.abs(s-u)<Math.abs(STOP[m]-u)?j:m,0);
  B.forEach(x=>{const on=x.dataset.f==i;x.classList.toggle('at',on);on?(x.setAttribute('aria-current','true'),x.classList.remove('to')):x.removeAttribute('aria-current')});P.classList.toggle('mv',u>0&&u<1&&Math.abs(STOP[i]-u)>.045);dir.classList.toggle('dn',-b.top<py);py=-b.top};
  addEventListener('scroll',()=>{r||=requestAnimationFrame(f)},{passive:true});f()}
$$('.panel button').forEach(a=>a.addEventListener('click',()=>{$$('.panel .to').forEach(x=>x.classList.remove('to'));if(!a.classList.contains('at'))a.classList.add('to');const L=$('#lift'),y=L.getBoundingClientRect().top+scrollY,r=L.offsetHeight-innerHeight,to=y+r*(.08+.92*STOP[a.dataset.f]);window.lenis?lenis.scrollTo(to,{duration:1.6}):scrollTo({top:to})}));

// 刷牙：上下各 14 顆，四區各 30 秒
const N=14,teeth=[];
for(const up of[1,0])for(let i=0;i<N;i++){const t=Math.PI*(i+.5)/N,x=260-Math.cos(t)*196,y=up?262-Math.sin(t)*214:298+Math.sin(t)*214,w=[46,44,40,34,30,28,32][Math.min(i,N-1-i)],a=(up?-1:1)*(90-t*180/Math.PI);
  teeth.push({z:up?(i<N/2?0:1):(i<N/2?3:2),h:`<rect class="tooth" x="${(x-w/2).toFixed(1)}" y="${(y-24).toFixed(1)}" width="${w}" height="48" rx="13" transform="rotate(${a.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`})}
$('#mouth').innerHTML=teeth.map(t=>t.h).join('')+'<text x="260" y="292" font-size="64" id="sec">2:00</text><text x="260" y="326" font-size="20" id="zt">準備好就開始</text>';
const els=$$('.tooth'),Z=['左上','右上','右下','左下'];
const order=[0,1,2,3].flatMap(z=>{const a=teeth.map((t,i)=>t.z==z?i:-1).filter(i=>i>=0);return z==2||z==3?a.reverse():a});
let t0=0,tm=0,sec=-1;window.brushing=()=>({s:tm?Math.min(120,(Date.now()-t0)/1000):sec,run:!!tm}); // 給 scene.js 知道刷到哪裡
function beat(){const s=sec=Math.min(120,(Date.now()-t0)/1000),z=Math.min(3,Math.floor(s/30)),lit=Math.floor(s/120*order.length),r=Math.ceil(120-s);
  order.forEach((k,i)=>els[k].classList.toggle('on',i<lit));$('#sec').textContent=`${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`;$('#zt').textContent=s<120?`現在刷${Z[z]}`:'四區都刷到了';
  if($('#zone').dataset.z!=z||s>=120){$('#zone').dataset.z=z;$('#zone').textContent=s<120?`現在刷畫面上的${Z[z]}這一區`:'兩分鐘到了。'}
  if(s>=120)stop();window.brushKick?.()}
function stop(){clearInterval(tm);tm=0;$('#go').textContent='再刷一次';window.brushKick?.()}
$('#go').addEventListener('click',()=>{if(tm){stop();$('#zone').textContent='先停在這裡。';return}t0=Date.now();delete $('#zone').dataset.z;$('#go').textContent='停下來';tm=setInterval(beat,250);beat()});
