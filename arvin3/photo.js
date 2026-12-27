// 照片版：換一間房，就像真的開一次門。整個畫面（照片和牆上的字）切成幾片門板，只動 transform，手機才順
const show=$('.show'),wall=$('.wall'),SC=$$('.scene',wall),SAY=$$('.say>*'),TB=$$('.rooms button'),LAST=SC.length-1;
const DOORS={
  pair:{n:2,x:1,d:1000,to:i=>`translateX(${i?102:-102}%)`},            // 對開拉門
  link:{n:4,x:1,d:1150,to:i=>`translateX(${-(i+1)*102}%)`},             // 連動拉門：四片疊到左邊，右邊的走得比較遠
  slat:{n:9,x:0,d:720,gap:42,to:()=>'scaleY(0)'},                       // 百葉窗：葉片一片一片轉開
  roll:{n:1,x:0,d:1000,to:()=>'translateY(-102%)'}};                    // 捲簾：往上捲
const EASE='cubic-bezier(.7,0,.2,1)';
let cur=0,want=0,busy=false,hold=null,ht=0;

// 把上面那間切成門板
function leaves(top){
  const D=DOORS[top.dataset.door],W=wall.clientWidth,H=wall.clientHeight,box=document.createElement('div');box.className='leaves '+top.dataset.door;box.setAttribute('aria-hidden','true');
  for(let i=0;i<D.n;i++){const l=document.createElement('div'),c=top.cloneNode(true),s=(D.x?W:H)/D.n;l.className='leaf';c.classList.add('on');
    l.style.cssText=D.x?`left:${i*s}px;width:${s+1}px;height:100%`:`top:${i*s}px;height:${s+1}px;width:100%`;
    c.style.cssText=`width:${W}px;height:${H}px;inset:auto;${D.x?'left':'top'}:${-i*s}px;${D.x?'top':'left'}:0`;l.append(c);box.append(l)}
  return box}
// 開門：門板滑走，露出下面那間；往回捲就倒著關
function swing(top,under,back){
  const D=DOORS[top.dataset.door],box=leaves(top);
  under.classList.add('on');wall.append(box);top.classList.remove('on');
  const o=d=>({duration:d,easing:EASE,fill:'both',direction:back?'reverse':'normal'});
  const A=[...box.children].map((l,i)=>l.animate([{transform:'none'},{transform:D.to(i)}],{...o(D.d),delay:(D.gap||0)*(back?D.n-1-i:i)}));
  under.animate([{transform:'scale(1.07)'},{transform:'none'}],{...o(D.d+260),fill:'none'});
  return Promise.all(A.map(a=>a.finished)).then(()=>{if(back)top.classList.add('on');box.remove()})}

const ready=s=>{const m=$('img',s);m.loading='eager';return Promise.race([m.decode().catch(()=>{}),new Promise(r=>setTimeout(r,900))])};
const ui=i=>{SAY.forEach((e,k)=>e.classList.toggle('on',k==i));TB.forEach((e,k)=>e.setAttribute('aria-pressed',k+1==i))};
async function go(i){want=i;ui(i);if(busy)return;busy=true;
  while(cur!=want){const a=cur,b=want;await ready(SC[b]);cur=b;if(!RM)await swing(SC[Math.min(a,b)],SC[Math.max(a,b)],b<a);SC.forEach((s,k)=>s.classList.toggle('on',k==b))}
  busy=false}

const span=()=>show.offsetHeight-innerHeight*2,at=()=>Math.round(clamp((scrollY-show.offsetTop)/span())*LAST);
addEventListener('scroll',()=>{if(hold!=null){if(Math.abs(scrollY-hold)<3)hold=null;return}const i=at();if(i!=want)go(i)},{passive:true});
['wheel','touchstart'].forEach(e=>addEventListener(e,()=>{hold=null},{passive:true}));
// 按服務名稱：直接開到那一間，捲動位置跟著對齊，中間的房間不用一間一間經過
TB.forEach((b,k)=>b.addEventListener('click',()=>{const i=k+1;hold=show.offsetTop+span()*i/LAST;clearTimeout(ht);ht=setTimeout(()=>{hold=null},1800);window.lenis?lenis.scrollTo(hold,{duration:.8}):scrollTo({top:hold,behavior:RM?'instant':'smooth'});go(i)}));
// 門板第一次畫會頓一下：載入後先用幾乎全透明畫一次，真的開門時就順了
addEventListener('load',async()=>{for(const s of SC)await ready(s);if(RM||busy||cur)return;const b=leaves(SC[0]),u=SC[1].cloneNode(true);u.classList.add('on');b.prepend(u);b.style.opacity=.004;wall.append(b);[...b.children].forEach(e=>e.animate([{transform:'scale(1.07)'},{transform:'none'}],1e3).pause());setTimeout(()=>b.remove(),300)});
ui(0);if(at())go(at());

// 小坪數案例：捲到就自己示範一次，按鈕再開關
const hex=$('.hex');{const N=[];for(let r=0;r<9;r++)for(let c=0;c<7;c++){const x=c+(r%2?.5:0);if(x>3.1+[.2,1.1,.4,1.6,.3,.9,1.4,.1,.8][r])continue;N.push(`<i style="--c:${x};--r:${r};--p:${(c*37+r*61)%100}% ${(c*53+r*29)%100}%;--d:${Math.round((x+r*.35)*110)}ms"></i>`)}hex.innerHTML=N.join('')}
$('.lou').innerHTML='<i></i>'.repeat(13);
$$('.plan figure').forEach(f=>{const b=$('button',f),t=b.dataset.t?.split(',');const set=v=>{f.classList.toggle('on',v);if(t)b.textContent=t[v?0:1]};let light=0;
  b.addEventListener('click',()=>{if(f.matches('.r1')){set(false);f.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>set(true)))}else if(f.matches('.r3'))$('.lamp',f).dataset.l=light=(light+1)%3;else set(!f.classList.contains('on'))});
  if(RM)return set(true);new IntersectionObserver(([e],o)=>{if(e.isIntersecting){set(true);o.disconnect()}},{threshold:.5}).observe($('.pic',f))});
