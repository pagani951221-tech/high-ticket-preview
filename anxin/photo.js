// 照片版的月子餐。換場：三十張日曆紙從 1 蓋到 30，再一張一張掀開，底下就是下一張
function SWAP({box,a,b,W,H,copy,mv,el}){
  const nx=W>H?6:5,ny=30/nx,w=W/nx,h=(H-60)/ny,R=d=>({transform:`perspective(900px) rotateX(${d}deg)`}); // 最下面 60px 被說明擋住，不算在格子裡
  // 全部蓋住的那一刻才換照片
  mv(copy(b,box),[{opacity:0,offset:0},{opacity:0,offset:.495},{opacity:1,offset:.5},{opacity:1,offset:1}]);
  for(let i=0;i<30;i++){const y=i/nx|0,t=i/29*.26,s=el(i?'sh':'sh r',box,`left:${i%nx*w}px;top:${y*h}px;width:${w+.5}px;height:${h+(y==ny-1?60:.5)}px;font-size:${Math.min(w,h)*.62}px;line-height:${h}px`);s.textContent=i+1;
    mv(s,[{...R(90),offset:0},{...R(90),offset:t,easing:'cubic-bezier(.2,.75,.3,1)'},{...R(0),offset:t+.2},{...R(0),offset:t+.54,easing:'cubic-bezier(.45,0,.8,.45)'},{...R(90),offset:t+.74},{...R(90),offset:1}])}
  return a}
SWAP.d=1600;

// 日期都用當地時間的中午算，避開時區和換日
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,noon=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)},plus=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x},md=d=>`${d.getMonth()+1} 月 ${d.getDate()} 日`;
const OFF={生產當天:0,'第 4 天':3,'第 6 天':5},due=$('#due');due.value=iso(plus(new Date(),60));$('#c1').innerHTML=chips('off',Object.keys(OFF));
const first=()=>plus(noon(due.value),OFF[picked('off')[0]]);
const write=slip(()=>{const v=due.value,q=picked('q');return`您好，想詢問月子餐。${v?`\n預產期：${noon(v).getFullYear()} 年 ${md(noon(v))}\n希望送餐：${md(first())}到 ${md(plus(first(),29))}，共 30 天`:''}${q.length?`\n\n想先請問：\n${q.map(x=>'・'+x).join('\n')}`:''}\n\n再麻煩您回覆，謝謝！`});
const lay=()=>{if(!due.value)return write();const s=first();$('#when').innerHTML=`<span><em>${md(s)}</em>開始，</span><span>吃到 ${md(plus(s,29))}</span>`;
  $('#cal').innerHTML=[...'日一二三四五六'].map(w=>`<small>${w}</small>`).join('')+'<div class="n"></div>'.repeat(s.getDay())+Array.from({length:30},(_,i)=>{const d=plus(s,i);return`<div style="--i:${i}" class="${i?i==29?'z':'':'f'}">${d.getDate()}${!i||d.getDate()==1?`<span>${d.getMonth()+1} 月</span>`:''}</div>`}).join('');write()};lay();
$('#f').addEventListener('input',lay);$('#g').addEventListener('input',write);
// 捲到日曆才翻，不然在畫面外就翻完了
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();lay()}},{threshold:.25}).observe($('#cal'));
console.assert(iso(plus(noon('2028-02-28'),2))=='2028-03-01'&&iso(plus(noon('2027-12-31'),29))=='2028-01-29','日期算錯');
