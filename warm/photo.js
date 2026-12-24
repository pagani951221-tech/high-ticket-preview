// 照片版的牙醫。換場：一支牙刷來回刷，刷過的地方就是下一張
const TBR=(()=>{let t='';for(let r=0;r<11;r++)for(let c=0;c<4;c++)t+=`<circle cx="${23+c*18}" cy="${26+r*19.2}" r="9.500" fill="#C9DDD6"/><circle cx="${22+c*18}" cy="${24+r*19.2}" r="8" fill="${r<2||r>8?'#8FD0C4':'#fff'}"/>`;
  return`<path d="M50 224C40 250 39 284 41 326C44 398 29 452 29 590C29 668 38 700 50 700S71 668 71 590C71 452 56 398 59 326C61 284 60 250 50 224Z" fill="#23564A"/><path d="M41 470C38 520 38 560 40 640" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="6" stroke-linecap="round"/><path d="M50 400C46 420 44 440 43 462H57C56 440 54 420 50 400Z" fill="#FFCF6B"/><rect x="9" y="3" width="82" height="232" rx="38" fill="#1B473C"/><rect x="9" y="3" width="82" height="226" rx="38" fill="#2E6A5B"/>${t}`})();
const FOAM='<svg viewBox="0 0 84 200" preserveAspectRatio="xMidYMid slice">'+[[40,14,22],[22,40,17],[54,46,24],[34,74,25],[62,86,16],[20,104,16],[48,118,25],[28,146,20],[60,152,18],[42,184,24]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#CFE3DC" stroke-width="1.500"/><circle cx="${x-r*.34}" cy="${y-r*.36}" r="${r*.18}" fill="#DDF0EA"/>`).join('')+'</svg>';
function SWAP({box,a,b,W,H,copy,mv,el}){
  // 橫的畫面刷三下、直的刷四下。m＝牙刷要刷出畫面外多少
  const n=W>H?3:4,h=H/n,m=h*.42,R=W+2*m,tu=.04,st=(.96-tu*(n-1))/n,E='cubic-bezier(.45,0,.45,1)',X=v=>({transform:`translateX(${v.toFixed(1)}px)`}),K=[],s=h*1.14/232;
  for(let i=0;i<n;i++){const d=i%2?1:-1,t0=i*(st+tu),t1=t0+st,p=d<0?-m:W+m,q=W-p,top=i*h;
    // 外框滑進來，裡面的照片反方向走一樣多，所以照片不動、只有邊界在動
    const l=el('leaf',box,`left:${-m}px;top:${top}px;width:${R}px;height:${h+1}px`),c=copy(b,l,m,-top);mv(l,X(d*R),X(0),t0,t1,E);mv(c,X(-d*R),X(0),t0,t1,E);
    // 這一條的下緣也是泡泡，下一刷刷過才消掉
    if(i<n-1){const r=el('leaf row',box,`left:${-m}px;top:${top+h-h*.13}px;width:${R}px;height:${h*.26}px`),u=document.createElement('i');r.append(u);mv(r,X(d*R),X(0),t0,t1,E);mv(u,X(-d*R),X(0),t0,t1,E);mv(r,{opacity:1},{opacity:0},t1+tu+st*.35,t1+tu+st,'linear')}
    const f=el('foam',box,`left:${-h*.23}px;top:${top-h*.04}px;width:${h*.46}px;height:${h*1.08}px`);f.innerHTML=FOAM;mv(f,X(p),X(q),t0,t1,E);
    for(let k=0;k<4;k++){const x=(.14+k*.24+(i%2)*.06)*W,g=clamp(t0+st*(d<0?x/W:1-x/W)+.02,0,.8),z=h*(.1+(k*5+i*3)%4*.035),T=(o,y,v)=>({opacity:o,transform:`translateY(${y}px) scale(${v})`});
      mv(el('bub',box,`left:${x-z/2}px;top:${top+h*(.2+(k*7+i*5)%5*.13)}px;width:${z}px;height:${z}px`),[{...T(0,0,.3),offset:0},{...T(0,0,.3),offset:g},{...T(1,-4,1),offset:g+.05},{...T(0,-h*.24,1.12),offset:Math.min(1,g+.3)},{...T(0,-h*.24,1.12),offset:1}])}
    const Y=(x,z)=>({transform:`translate(${x.toFixed(1)}px,${(top+h/2).toFixed(1)}px) rotate(${z}deg)`});K.push({...Y(p,-d*9),offset:t0,easing:E},{...Y(q,-d*9),offset:t1,easing:'ease-in-out'});if(i==n-1)K.push({...Y(q+(q>p?1:-1)*m*2.4,-d*9),offset:1})}
  const g=el('tb',box,`left:${-50*s}px;top:${-118*s}px;width:${100*s}px;height:${700*s}px`);g.innerHTML=`<svg viewBox="0 0 100 700">${TBR}</svg>`;mv(g,K);
  return a}
SWAP.d=innerWidth>innerHeight?1900:1800;

// 門診時段：週日休診，週六沒有晚上
const DAY=['一','二','三','四','五','六'],SES=[['早上','09:30','12:00'],['下午','13:30','17:00'],['晚上','18:00','21:00']],isOpen=(d,s)=>d>=1&&d<=6&&!(d==6&&s==2),mins=t=>{const[h,m]=t.split(':');return h*60+ +m};
// 台灣現在是星期幾、幾點 → 正在看診，或下一個時段
function slot(d,m){for(let s=0;s<3;s++)if(isOpen(d,s)&&m>=mins(SES[s][1])&&m<mins(SES[s][2]))return{on:true,d,s};
  for(let k=0;k<8;k++){const x=(d+k)%7;for(let s=0;s<3;s++)if(isOpen(x,s)&&(k||m<mins(SES[s][1])))return{on:false,d:x,s,k}}}
console.assert(slot(1,600).on&&slot(1,750).s==1&&slot(6,1100).d==1&&slot(0,600).k==1&&slot(3,1300).k==1,'門診狀態算錯');
const taipei=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),p.hour*60+ +p.minute]};
const tell=()=>{const x=slot(...taipei());$('#now').textContent=x.on?`現在是看診時段，到 ${SES[x.s][2]}`:`下一個時段：${x.k==0?'今天':x.k==1?'明天':'星期'+DAY[x.d-1]} ${SES[x.s][1]}`;return x},first=tell();setInterval(tell,30000);
$('#wins').innerHTML=SES.map(([n,a,b],s)=>`<div role="group" aria-label="${n} ${a} 到 ${b}"><p><b>${n}</b> ${a}–${b}</p>${DAY.map((d,i)=>isOpen(i+1,s)?`<label><input type="radio" name="t" value="${i+1}-${s}" aria-label="星期${d}${n}"${first.d==i+1&&first.s==s?' checked':''}><i>${d}</i></label>`:`<span aria-label="星期${d}${n}休診"><i>休</i></span>`).join('')}</div>`).join('');
$('#c1').innerHTML=chips('w',['洗牙、檢查','牙齒痛','矯正諮詢','植牙諮詢','假牙']);$('#c2').innerHTML=chips('o',['第一次來','來過']);
$('#f').addEventListener('change',slip(()=>{const[d,s]=picked('t')[0].split('-'),[n,a,b]=SES[s];return`您好，想約看診。\n時間：星期${DAY[d-1]}${n}（${a}–${b}）\n項目：${picked('w')[0]}\n${picked('o')[0]}\n請問這個時段可以嗎？謝謝！`}));

// 刷牙計時：上下各 14 顆，從左上開始繞一圈回到左下，每顆約 4.3 秒
{const N=28,TT=120,Z=['左上','右上','右下','左下'],w=[46,45,38,36,34,30,37],wd=[...w,...w.slice().reverse()],dp=[54,54,47,44,42,37,38],dd=[...dp,...dp.slice().reverse()];
 // 牙弓是 U 字形：兩邊直、前面半個橢圓；照弧長把牙齒排上去
 const rx=146,ry=156,L=84,Q=[];for(let i=0;i<=60;i++)Q.push([-rx,-26-L*i/60]);for(let i=1;i<=240;i++){const t=Math.PI*i/240;Q.push([-rx*Math.cos(t),-26-L-ry*Math.sin(t)])}for(let i=1;i<=60;i++)Q.push([rx,-26-L+L*i/60]);
 const D=[0];for(let i=1;i<Q.length;i++)D.push(D[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const k=D.at(-1)/wd.reduce((a,b)=>a+b),P=[];let s=0;
 for(let i=0;i<14;i++){const c=(s+wd[i]/2)*k;s+=wd[i];const j=Math.min(Q.length-2,Math.max(1,D.findIndex(v=>v>=c))),tx=Q[j+1][0]-Q[j-1][0],ty=Q[j+1][1]-Q[j-1][1],l=Math.hypot(tx,ty);P.push({x:Q[j][0],y:Q[j][1],nx:ty/l,ny:-tx/l,w:wd[i]*k-3.5,d:dd[i]})}
 P.push(...P.slice().reverse().map(p=>({...p,y:-p.y,ny:-p.ny}))); // 下排：上下翻過來、由右往左
 const arch=f=>'M'+Q.filter((_,i)=>i%6==0||i==Q.length-1).map(([x,y])=>`${x.toFixed(1)} ${(y*f).toFixed(1)}`).join('L');let last=0;
 P.forEach(p=>{let r=Math.atan2(-p.nx,p.ny)*180/Math.PI;while(r<last-90)r+=360;p.r=last=r});
 $('#mouth').innerHTML=`<g fill="none" stroke="#E98F7B" stroke-width="94" stroke-linecap="round" stroke-linejoin="round"><path d="${arch(1)}"/><path d="${arch(-1)}"/></g><g fill="none" stroke="#F0AE9B" stroke-width="78" stroke-linecap="round" stroke-linejoin="round"><path d="${arch(1)}"/><path d="${arch(-1)}"/></g>`
  +P.map(p=>`<g class="t" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.r+180).toFixed(1)})"><rect x="${(-p.w/2).toFixed(1)}" y="${-p.d/2}" width="${p.w.toFixed(1)}" height="${p.d}" rx="${p.d>45?16:p.d>40?18:13}"/>${p.d>45?'<path d="M-10 0H10M0 -9V9"/>':p.d>40?'<path d="M-9 0H9"/>':''}</g>`).join('')
  +`<text id="sec" y="30">2:00</text><text id="at" y="92"></text><g id="br"><g class="sc"><g transform="scale(.36) translate(-50 -118)">${TBR}</g></g></g>`;
 const T=$$('#mouth .t'),box=$('#brush'),run=$('#run');let t0=0,id=0,zn=-1,lock;
 const put=t=>{const i=Math.min(N-1,Math.floor(t/TT*N)),r=Math.ceil(TT-t),z=Math.min(3,Math.floor(t/30)),p=P[i];$('#sec').textContent=`${r/60|0}:${String(r%60).padStart(2,'0')}`;T.forEach((e,j)=>{e.classList.toggle('c',j<i||t>=TT);e.classList.toggle('n',!!id&&j==i)});$('#br').style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg)`;
  if(id&&z!=zn){zn=z;$('#at').textContent=Z[z];$('#zone').textContent=`現在刷${Z[z]}這一區`}};
 const stop=m=>{clearInterval(id);id=0;box.classList.remove('on');$('#at').textContent='';T.forEach(e=>e.classList.remove('n'));run.textContent='再刷一次';$('#zone').textContent=m;lock?.then(l=>l?.release())};
 const step=()=>{const t=Math.min(TT,(Date.now()-t0)/1000);put(t);if(t>=TT)stop('兩分鐘到了，四區都刷到了。')};
 run.addEventListener('click',()=>{if(id)return stop('先停在這裡。');t0=Date.now();zn=-1;id=setInterval(step,250);step();box.classList.add('on');run.textContent='停下來';lock=navigator.wakeLock?.request('screen').catch(()=>{}); // 兩分鐘內螢幕不要自己關掉
  if(innerWidth<=innerHeight)$('#mouth').scrollIntoView({block:'end',behavior:RM?'auto':'smooth'})});
 put(0)}
