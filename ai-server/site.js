{
const D=document,R=D.documentElement,$=s=>D.querySelector(s),$$=(s,e=D)=>[...e.querySelectorAll(s)];
const S=$$('section'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease='cubic-bezier(.2,.8,.2,1)';
let cur=0,stage=false,play=0,want=null;

/* ---- numbers count up ---- */
const NUM=/\d[\d,]*(?:\.\d+)?/g;
function count(el,delay=0,ms=1100){
  if(calm)return;
  const n=el.firstChild;if(!n||n.nodeType!==3)return;
  const end=el.dataset.t||(el.dataset.t=n.data);
  const t0=performance.now()+delay,id=el._c=(el._c||0)+1;
  const step=t=>{
    if(el._c!==id)return;
    const p=Math.min(1,Math.max(0,(t-t0)/ms)),q=1-Math.pow(1-p,4);
    n.data=p===1?end:end.replace(NUM,m=>{const d=(m.split('.')[1]||'').length,v=+m.replace(/,/g,'')*q;return m.includes(',')?Math.round(v).toLocaleString('en-US'):v.toFixed(d)});
    if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}

/* ---- chart motion: every chart is complete in the HTML, motion only plays over it ---- */
function motion(root){
  const A=[],a=(e,k,o)=>A.push(e.animate(k,{duration:900,easing:ease,fill:'backwards',...o}));
  $$('.hbs',root).forEach(h=>$$('.hb',h).forEach((r,i)=>{const d=150+i*90;
    a(r.querySelector('i'),[{transform:'scaleX(0)'},{transform:'none'}],{delay:d});
    a(r.querySelector('em'),[{opacity:0,transform:'translateX(-24px)'},{opacity:1,transform:'none'}],{delay:d+350,duration:600})}));
  $$('.cols',root).forEach(h=>$$('.col',h).forEach((c,i)=>{const d=150+i*110,b=c.querySelector('div');
    a(b,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{delay:d,duration:1000});
    a(c.querySelector('b'),[{opacity:0,transform:`translateY(${b.offsetHeight}px)`},{opacity:1,offset:.25},{opacity:1,transform:'none'}],{delay:d,duration:1000})}));
  $$('.rg',root).forEach((r,i)=>{const d=150+i*110;
    a(r.querySelector('i'),[{transform:'translateX(-60px) scaleX(0)',opacity:0},{transform:'none',opacity:1}],{delay:d});
    a(r.querySelector('em'),[{opacity:0},{opacity:1}],{delay:d+450,duration:400})});
  $$('.dots',root).forEach(d=>$$('i',d).forEach((x,i)=>a(x,[{opacity:0,transform:'scale(0)'},{opacity:1,transform:'none'}],{delay:200+i*28,duration:320})));
  $$('.fun>div',root).forEach((c,i)=>a(c,[{clipPath:'inset(0 50%)',opacity:0},{clipPath:'inset(0 0)',opacity:1}],{delay:150+i*260,duration:800}));
  $$('.score',root).forEach((r,i)=>$$('.p i',r).forEach((x,j)=>a(x,[{transform:'scaleX(0)',transformOrigin:'0 50%'},{transform:'none',transformOrigin:'0 50%'}],{delay:150+i*90+j*80,duration:350})));
  $$('.heat tbody tr',root).forEach((r,i)=>$$('td:not(:first-child)',r).forEach((x,j)=>a(x,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{delay:200+(i+j)*75,duration:450})));
  return A}

/* flow (phone): charts wait, then play when they come into view */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  (e.target._a||[]).forEach(x=>x.play());$$('.n',e.target).concat(e.target.matches('.n')?[e.target]:[]).forEach(n=>count(n))}),{threshold:.18});
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!stage){cur=S.indexOf(e.target);ui()}}),{rootMargin:'-45% 0px -50%'});
let armed=[],pks=[];
function arm(){if(calm)return;armed=$$('.box,.fun,.rgs,.tb');armed.forEach(b=>{if(b.closest('.box')!==b&&b.closest('.box'))return;b._a=motion(b.parentNode===null?b:wrap(b));b._a.forEach(x=>{x.pause();x.currentTime=0});io.observe(b)})}
const wrap=b=>({querySelectorAll:s=>{const r=[...b.querySelectorAll(s)];/* selectors that start at the box itself */
  if(b.matches('.fun')&&s==='.fun>div')return[...b.children];if(b.matches('.heat')&&s.startsWith('.heat'))return[...b.tBodies[0].rows];return r}});
function disarm(){io.disconnect();armed.forEach(b=>{(b._a||[]).forEach(x=>x.cancel());b._a=null});armed=[]}

/* ---- slide mode ---- */
function enter(s,dir){
  if(calm)return;
  const it=[s.querySelector('h2'),s.querySelector('.sub'),...$$('.bd>.box,.bd>:not(.g):not(.box),.g>*:not(.g):not(.v),.v>*:not(.g),.hero>div,.ck>*',s)].filter(Boolean);
  it.forEach((e,i)=>e.animate([{opacity:0,transform:`translate(${dir*50}px,18px)`},{opacity:1,transform:'none'}],{duration:620,delay:i*55,easing:ease,fill:'backwards'}));
  $$('.tb:not(.heat) tbody tr',s).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:450,delay:250+i*60,easing:ease,fill:'backwards'}));
  $$('.im',s).forEach(e=>e.animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:1800,easing:ease}));
  motion(s);$$('.n',s).forEach((n,i)=>count(n,200+i*60))}
function go(i,quiet){
  i=Math.max(0,Math.min(S.length-1,i));
  if(!stage){cur=i;S[i].scrollIntoView({behavior:calm||quiet?'auto':'smooth'});ui();return}
  if(i===cur&&!quiet)return;
  const old=S[cur],nw=S[i],dir=i>=cur?1:-1,chap=!quiet&&!calm&&old.dataset.s!==nw.dataset.s&&Math.abs(i-cur)===1;
  const swap=()=>{S.forEach(s=>s.classList.toggle('on',s===nw));enter(nw,dir)};
  cur=i;ui();
  if(chap){const w=$('#wipe');w.textContent=nw.dataset.s;w.style.visibility='visible';
    w.getAnimations().forEach(x=>x.cancel());
    const a=w.animate([{transform:`translateX(${dir*101}%)`},{transform:'none',offset:.36},{transform:'none',offset:.6},{transform:`translateX(${-dir*101}%)`}],{duration:1150,easing:'cubic-bezier(.7,0,.2,1)'});
    setTimeout(()=>{if(S[cur]===nw)swap()},560);a.onfinish=()=>w.style.visibility='hidden'}
  else swap()}
function ui(){
  $('#pg').textContent=`${cur+1} / ${S.length}`;
  $$('#bar a').forEach((a,i)=>{a.className=(a.dataset.b?'br ':'')+(i<cur?'on':i===cur?'now':'')});
  $('#tnow b').textContent=S[cur].dataset.t;$('#tnow span').textContent=`${cur+1} / ${S.length}`;$$('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.c===S[cur].dataset.s));
  $('#prev').disabled=!cur;$('#next').disabled=cur===S.length-1;
  try{history.replaceState(null,'','#'+S[cur].id)}catch(e){}}
function layout(){
  const w=innerWidth,h=innerHeight-52,u=Math.min(w/1920,h/1080),st=want===null?u>=.44:want;
  $('#mode').textContent=st?'捲動閱讀':'投影片';$('#mode').hidden=w<560;
  if(st){R.style.setProperty('--u',u+'px')}else R.style.removeProperty('--u');
  R.classList.toggle('ph',!st&&w<700);
  if(st===stage&&layout.done){fitPick();return}
  layout.done=1;disarm();stage=st;R.classList.toggle('stage',st);
  if(st){scrollTo(0,0);S.forEach((s,i)=>s.classList.toggle('on',i===cur));enter(S[cur],1)}
  else{S.forEach(s=>s.classList.remove('on'));arm();if(cur)S[cur].scrollIntoView()}
  fitPick();ui()}

/* ---- nav ---- */
const chap=[...new Set(S.map(s=>s.dataset.s))];
$('#bar').innerHTML=S.map((s,i)=>`<a href="#${s.id}" data-i="${i}" ${i&&S[i-1].dataset.s!==s.dataset.s?'data-b=1':''} title="${s.dataset.t}" aria-label="${s.dataset.t}" tabindex="-1"></a>`).join('');
$('#idx div').innerHTML=chap.map(c=>`<nav-group><h4>${c}</h4>${S.map((s,i)=>s.dataset.s===c?`<a href="#${s.id}" data-i="${i}">${s.dataset.t}</a>`:'').join('')}</nav-group>`).join('');
const idx=v=>{$('#idx').hidden=!v;$('#menu').setAttribute('aria-expanded',v);$('#tnow').setAttribute('aria-expanded',v)};
D.addEventListener('click',e=>{const a=e.target.closest('a[data-i]');if(a){e.preventDefault();idx(false);go(+a.dataset.i)}});
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);$('#menu').onclick=()=>idx($('#idx').hidden);
$('#mode').onclick=()=>{want=!stage;layout()};
const auto=v=>{clearInterval(play);play=v?setInterval(()=>cur<S.length-1?go(cur+1):auto(false),9000):0;$('#auto').textContent=v?'暫停':'自動播放';$('#auto').setAttribute('aria-pressed',!!v)};
$('#auto').onclick=()=>auto(!play);
if(!D.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=()=>(D.fullscreenElement?D.exitFullscreen():R.requestFullscreen()).catch(()=>{});
addEventListener('keydown',e=>{if(e.target.matches('input')||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
  if(k==='Escape')idx(false);
  if(!stage)return;
  if(k===' '&&e.target.matches('button'))return;
  if(['ArrowRight','PageDown',' ','ArrowDown'].includes(k)){e.preventDefault();go(cur+1)}
  else if(['ArrowLeft','PageUp','ArrowUp'].includes(k)){e.preventDefault();go(cur-1)}
  else if(k==='Home')go(0);else if(k==='End')go(S.length-1)});
let wl=0;addEventListener('wheel',e=>{if(!stage||!$('#idx').hidden||e.ctrlKey||Math.abs(e.deltaY)<24)return;const t=Date.now();if(t-wl<1100)return;wl=t;go(cur+Math.sign(e.deltaY))},{passive:true});
let tx=null;addEventListener('touchstart',e=>{tx=stage&&e.touches.length===1&&!e.target.closest('input,nav,#idx')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
addEventListener('touchend',e=>{if(!tx)return;const x=e.changedTouches[0].clientX-tx[0],y=e.changedTouches[0].clientY-tx[1];if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.4)go(cur-Math.sign(x))},{passive:true});
addEventListener('hashchange',()=>{const i=S.findIndex(s=>'#'+s.id===location.hash);if(i>=0&&i!==cur)go(i)});
addEventListener('resize',layout);
addEventListener('beforeprint',()=>armed.forEach(b=>(b._a||[]).forEach(x=>x.finish())));

/* ================= interactions ================= */
const put=(e,t)=>{e=typeof e==='string'?$(e):e;e._c=(e._c||0)+1;delete e.dataset.t;e.textContent=t};
const sg=(x,d=0)=>(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(d);
const cm=x=>Math.round(x).toLocaleString('en-US');
const rng=(ids,f)=>{const els=ids.map(i=>$('#'+i)),run=()=>f(...els.map(e=>+e.value));els.forEach(e=>e.addEventListener('input',run));run()};
const tip=(b,t)=>{const h=b&&b.querySelector('h3');if(h&&!h.querySelector('.tip'))h.insertAdjacentHTML('beforeend',`<span class="tip">${t}</span>`)};

/* tap a bar: every other bar is shown as a multiple of it */
$$('.hbs:not(.rgs),.cols').forEach(c=>{
  if(c.closest('.nc'))return;const box=c.closest('.box'),hb=c.matches('.hbs'),its=[...c.children],
    val=e=>+(hb?e.querySelector('i'):e.querySelector('div')).style.getPropertyValue(hb?'--w':'--h'),lab=e=>hb?e.querySelector('em'):e.querySelector('b');
  if(!c.closest('.car'))tip(box,'點選比較');let on=null;
  its.forEach(e=>{const l=lab(e);l._o=l.textContent;e.tabIndex=0;e.setAttribute('role','button');
    const tap=()=>{on=on===e?null:e;c.classList.toggle('cmp',!!on);
      its.forEach(x=>{const m=lab(x);x.classList.toggle('base',x===on);put(m,!on||x===on?m._o:(v=>(v>=10?v.toFixed(0):v.toFixed(v<.1?2:1))+' 倍')(val(x)/val(on)))})};
    e.addEventListener('click',tap);e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();k.stopPropagation();tap()}})})});

/* phone: long tables become a chooser that shows one row at a time */
let ok=new Set();try{ok=new Set(JSON.parse(localStorage.getItem('ai-ops')||'[]'))}catch(e){}
$$('table.pick').forEach(t=>{
  const rows=[...t.tBodies[0].rows],ch=D.createElement('div');ch.className='chips';
  const sel=i=>{rows.forEach((r,j)=>r.classList.toggle('sel',i===j));[...ch.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
  rows.forEach((r,i)=>{const b=D.createElement('button');b.textContent=r.cells[0].textContent;b.onclick=()=>{sel(i);if(!calm)r.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:ease})};ch.append(b)});
  ch.style.setProperty('--n',rows.length>5?3:2);t.before(ch);t.classList.add('pk');t._sel=sel;const first=0;sel(first);pks.push(t);
  if(t.matches('.chk')){const p=D.createElement('p');p.className='chkp';p.innerHTML='<b></b><i><u></u></i>';ch.before(p);
    const draw=()=>{rows.forEach((r,i)=>{const y=ok.has(i),b=r.querySelector('button');b.setAttribute('aria-pressed',y);b.textContent=y?'✓ 已準備':'標記已準備';ch.children[i].classList.toggle('done',y)});
      p.firstChild.textContent=ok.size===rows.length?'七項都已準備':`已準備 ${ok.size} / ${rows.length} 項`;p.querySelector('u').style.width=ok.size/rows.length*100+'%'};
    rows.forEach((r,i)=>{const b=D.createElement('button');b.className='ck1';r.cells[0].append(b);b.onclick=()=>{ok.has(i)?ok.delete(i):ok.add(i);try{localStorage.setItem('ai-ops',JSON.stringify([...ok]))}catch(e){}draw()}});draw()}});
function fitPick(){$$('.car').forEach(c=>c._now());pks.forEach(t=>{const b=t.tBodies[0];b.style.minHeight='';if(!R.classList.contains('ph'))return;
  t.classList.remove('pk');const h=Math.max(...[...b.rows].map(r=>r.offsetHeight));t.classList.add('pk');b.style.minHeight=h+'px'})}

/* phone: swipe cards with position marks */
$$('.car').forEach(c=>{const d=D.createElement('div'),k=[...c.children];d.className='dotsn';d.innerHTML=k.map((_,i)=>`<button aria-label="第 ${i+1} 張"></button>`).join('')+'<span></span>';c.after(d);
  const now=()=>{const x=c.scrollLeft+c.clientWidth/2,w=c.scrollLeft<4?0:c.scrollLeft+c.clientWidth>=c.scrollWidth-4?k.length-1:k.reduce((b,e,i)=>Math.abs(e.offsetLeft+e.offsetWidth/2-x)<Math.abs(k[b].offsetLeft+k[b].offsetWidth/2-x)?i:b,0);
    k.forEach((_,i)=>d.children[i].setAttribute('aria-current',i===w));d.lastChild.textContent=`${w+1} / ${k.length}`};
  c._go=i=>c.scrollTo({left:k[i].offsetLeft-(c.clientWidth-k[i].offsetWidth)/2,behavior:calm?'auto':'smooth'});
  k.forEach((_,i)=>d.children[i].onclick=()=>c._go(i));c.addEventListener('scroll',()=>requestAnimationFrame(now),{passive:true});c._now=now;now()});

const seg=(id,f)=>{const b=$$('#'+id+' button'),set=k=>{b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k));f(k)};b.forEach(x=>x.addEventListener('click',()=>set(x.dataset.k)));return set};
const bar=(h,w,t,c)=>{const i=h.querySelector('i');i.style.setProperty('--w',Math.max(0,w));if(c)i.style.background=c;put(h.querySelector('em'),t)};

/* claims: open one, or filter by verdict */
seg('ckf',k=>$$('.ac').forEach(a=>a.classList.toggle('off',!!k&&a.dataset.k!==k)));
$$('.ac button').forEach(b=>b.onclick=()=>{const a=b.parentNode,v=!a.classList.contains('open');if(stage)return;a.classList.toggle('open',v);b.setAttribute('aria-expanded',v);
  if(v&&!calm)a.querySelector('p').animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:250,easing:ease})});

/* advantages: which conditions does the company already meet */
{const b=$$('.ck2'),draw=()=>{const n=b.filter(x=>x.getAttribute('aria-pressed')==='true').length;put('#prn',n+' ／6');$('#prb').style.width=n/6*100+'%'};
 b.forEach(x=>x.onclick=()=>{const v=x.getAttribute('aria-pressed')!=='true';x.setAttribute('aria-pressed',v);x.textContent=v?'✓ 已具備':'標記為具備';x.closest('.pro').classList.toggle('on',v);draw()})}

/* drawbacks: filter by level, and change a level */
{const r=$$('.cr'),base=r.map(x=>x.dataset.s),f=$$('#csf button');let k='';
 const draw=()=>{const c=s=>r.filter(x=>x.dataset.s===s).length;f.forEach(b=>b.textContent=b.dataset.k?`${b.dataset.k} ${c(b.dataset.k)}`:'全部 30');
  r.forEach(x=>x.classList.toggle('off',!!k&&x.dataset.s!==k));
  $$('.con').forEach(x=>x.querySelector('.hd small').textContent=`高度影響 ${x.querySelectorAll('[data-s=高]').length} 項`);
  $('#crst').hidden=r.every((x,i)=>x.dataset.s===base[i])};
 seg('csf',v=>{k=v;draw()});
 r.forEach(x=>{const b=x.querySelector('.sv');b.onclick=()=>{const n={高:'中',中:'低',低:'高'}[x.dataset.s];x.dataset.s=n;b.textContent=n;if(k)k='',f.forEach(q=>q.setAttribute('aria-pressed',!q.dataset.k));draw()}});
 $('#crst').onclick=()=>{r.forEach((x,i)=>{x.dataset.s=base[i];x.querySelector('.sv').textContent=base[i]});draw()};draw()}

/* the video's own three tests */
{const V=[[85,80,'圖像理解只差 5 個百分點，是影片「已經很接近」的主要依據。'],[31.2,26.2,'兩者都偏低，本機模型再落後 5 個百分點。'],[44.8,24.7,'落後 20 個百分點，專業判斷類工作差距最大。']];
 const s=seg('vq',k=>{const h=$$('#vq + .hbs .hb'),v=V[+k];bar(h[0],v[0]/100,v[0]+'%');bar(h[1],v[1]/100,v[1]+'%');$('#vq-t').textContent=v[2]});s('2')}

/* answer speed, played at the measured rate */
{const SP=[[147,101,77],[55,32,30],[7.7]],TX='【示範文字】本合約租期共五年，自民國一一六年三月一日起算，期滿前六個月得以書面申請續約。租金採保底與抽成兩者取高計算，保底租金每年調整一次。承租人應自行負擔裝修、水電與保險費用。如提前終止，須於三個月前通知，並支付相當於兩個月租金之違約金。以上重點由人工智慧整理，仍應由法務人員核對原文。';
 let m=0,u=0,run=0;const ty=$('#ty'),ub=$$('#spu button');
 const play=()=>{const v=SP[m][u],id=++run,t0=performance.now();put('#sp-n',v);const need=TX.length/v;ty.classList.remove('end');
  const end=()=>{ty.textContent=TX;ty.classList.add('end');$('#sp-t').textContent=`${TX.length} 字約需 ${need.toFixed(1)} 秒${m===2?'；1,280 億參數，無多人實測':''}`};
  if(calm)return end();
  const step=t=>{if(id!==run)return;const s=(t-t0)/1000,n=Math.floor(s*v);if(n>=TX.length)return end();ty.textContent=TX.slice(0,Math.max(0,n));$('#sp-t').textContent=`已等待 ${Math.max(0,s).toFixed(1)} 秒，全文約需 ${need.toFixed(1)} 秒`;requestAnimationFrame(step)};requestAnimationFrame(step)};
 const su=seg('spu',k=>{u=+k;play()});
 seg('spm',k=>{m=+k;ub.forEach((b,i)=>b.disabled=SP[m][i]===undefined);if(m===2)su('0');else play()});
 $('#sp-go').onclick=play;
 new IntersectionObserver(e=>{if(e[0].isIntersecting)play();else run++},{threshold:.35}).observe($('#speed'))}

/* long documents */
{const W=[[67,151],[166,403],[460,1212]],f=s=>`${Math.floor(s/60)} 分 ${s%60} 秒`,s=seg('ldc',k=>$$('#ldoc .hb').forEach((h,i)=>bar(h,W[+k][i]/1212,f(W[+k][i]))));s('0')}

/* security: gaps the company has to close itself */
{const b=$$('.gp'),draw=()=>{const n=b.filter(x=>x.getAttribute('aria-pressed')==='true').length,e=$('#gpn');put(e,n===4?'四項齊備':`缺 ${4-n} 項`);e.classList.toggle('hot',n<4);e.classList.toggle('tc',n===4);$('#gpb').style.width=n*25+'%'};
 b.forEach(x=>x.onclick=()=>{const v=x.getAttribute('aria-pressed')!=='true';x.setAttribute('aria-pressed',v);x.textContent=v?'✓ 已有負責人':x.dataset.o;draw()})}

/* one person or a company */
{const W=[['1 人','本人自行處理','自己等待','個人'],['數十至數百人','須指派專人','部門停擺','法人與負責人']],d=$$('#wh dd');
 const s=seg('who',k=>{d.forEach((e,i)=>{e.textContent=W[+k][i];if(!calm)e.animate([{opacity:0,transform:'translateX(16px)'},{opacity:1,transform:'none'}],{duration:300,delay:i*50,fill:'backwards',easing:ease})});$('#wh').classList.toggle('co',k==='1');$('#wh-t').textContent=k==='1'?'同一台機器換成公司使用，四項條件全部不同。':'影片的經驗，建立在一個人用、一個人修。'});s('0')}

/* options: score by what matters */
{const b=$$('#pri .seg button'),op=$$('.op'),SC={初期投入:[2,2,2,0],模型能力:[2,1,0,1],多人使用:[2,2,0,1],資料不出公司:[1,0,2,2],維運負擔:[2,1,1,0],退場難度:[2,2,2,0]},rows=$$('.ot tbody tr');
 const draw=()=>{const on=b.filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.k),u=on.length?on:Object.keys(SC),t=[0,1,2,3].map(i=>u.reduce((s,k)=>s+SC[k][i],0)/(u.length*2)),mx=Math.max(...t);
  op.forEach((e,i)=>{e.querySelector('.fit u').style.width=t[i]*100+'%';e.querySelector('.fit b').textContent=`符合 ${Math.round(t[i]*100)}%`;e.classList.toggle('best',t[i]===mx)});
  rows.forEach(r=>r.classList.toggle('pk1',on.includes(r.cells[0].textContent)));return t.indexOf(mx)};
 b.forEach(x=>x.onclick=()=>{x.setAttribute('aria-pressed',x.getAttribute('aria-pressed')!=='true');const w=draw();if(R.classList.contains('ph'))$('.ops')._go(w)});draw()}

/* three questions decide where a task goes */
{const q=$$('.qz>div:not(.qr)'),a=[null,null,null],uc=$$('.uc');
 const draw=()=>{const n=a.filter(x=>x!==null).length;let r=-1,h='答完三題看結果',t='三題都答「是」，才適合放在地端';
  if(a[0]===0)r=1,h='適合雲端',t='資料可依合約交由企業版雲端處理';
  else if(n===3)a.every(x=>x===1)?(r=0,h='適合地端',t='三項條件都符合'):(r=2,h='先由人工處理',t='資料不能外送，但地端條件也不足');
  else if(n)h=`還有 ${3-n} 題`;
  put('#qz-n',h);$('#qz-t').textContent=t;uc.forEach((e,i)=>{e.classList.toggle('hit',i===r);e.classList.toggle('miss',r>=0&&i!==r)})};
 q.forEach((d,i)=>{const b=$$('button',d);b.forEach(x=>x.onclick=()=>{a[i]=+x.dataset.v;b.forEach(y=>y.setAttribute('aria-pressed',y===x));draw()})});draw()}

/* one person only: pick a machine */
{const M={36:[8.49,'可執行影片主打的模型，長文件的空間有限。'],48:[10.59,'可執行影片主打的模型，長文件較有餘裕。'],64:[11.99,'建議規格：同一個模型加上長文件，仍可同時使用其他程式。'],128:[17.59,'可執行 1,200 億參數級的模型，仍不到提案價格的四分之一。'],512:[78.79,'可執行約 4,000 億參數級的模型，對單人用途明顯過剩。']},d=$('#pd');let k='64',w=80;
 const tot=h=>h+.15*8760*5/1e4*3+2*w/250+d.value*12*w/250*3+2,draw=()=>{const[h,t]=M[k],v=tot(h),x=tot(78.79),mx=x*1.2,b=$$('#pmb .hb');
  put('#pd-o',(+d.value).toFixed(1)+' 天');put('#pm-p',h+' 萬');put('#pm-t','約 '+cm(v)+' 萬');$('#pm-d').textContent=t;
  bar(b[0],2.304/mx,'2.3');bar(b[1],v/mx,cm(v));bar(b[2],x/mx,cm(x));b[1].querySelector('small').textContent=k+'GB'};
 seg('pw',v=>{w=+v;draw()});const s=seg('pm',v=>{k=v;draw()});d.addEventListener('input',draw);s('64')}
{const b=$$('.ck3');b.forEach(x=>x.onclick=()=>{const v=x.getAttribute('aria-pressed')!=='true';x.setAttribute('aria-pressed',v);x.textContent=v?'✓ 已有對策':'標記已有對策';x.closest('.nr').classList.toggle('on',v);
  const n=b.filter(y=>y.getAttribute('aria-pressed')==='true').length;put('#nrn',n+' ／8');$('#nrn').className='n x '+(n===8?'tc':'hot');$('#nrb').style.width=n/8*100+'%'})}

/* acceptance checks the colleague signs off */
{const r=$$('.acp tbody tr'),b=r.map(x=>{const e=D.createElement('button');e.className='ck4';e.textContent='標記已驗收';e.setAttribute('aria-pressed',false);x.cells[2].append(e);return e});
 b.forEach(x=>x.onclick=()=>{const v=x.getAttribute('aria-pressed')!=='true';x.setAttribute('aria-pressed',v);x.textContent=v?'✓ 已驗收':'標記已驗收';const n=b.filter(y=>y.getAttribute('aria-pressed')==='true').length;
  put('#acn',n+' ／5');$('#acn').className='n x '+(n===5?'tc':'hot');$('#acb').style.width=n*20+'%'})}

/* calculator: same assumptions as the report, NT$ 10,000 */
const HW=78.79,EL=.385*8760*5/1e4,PER=10,DEF={lu:50,ls:20,le:80,lo:15,ly:3},LS=Object.keys(DEF).map(k=>$('#'+k));let units=1;
function model(u,seat,eng,ops,y,n){const p=[HW*n,eng*ops/100*y,eng/52*3,PER,EL*y*n],own=p.reduce((a,b)=>a+b,0),per=seat*32*12*y/1e4;return{p,own,per,cloud:per*u,be:own/per}}
function lab(){const[u,s,e,o,y]=LS.map(x=>+x.value),m=model(u,s,e,o,y,units),d=m.own-m.cloud;
  put('#lu-o',u+' 人');put('#ls-o','US$'+s);put('#le-o',e+' 萬');$$('#lw button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===e));put('#lo-o',o+'%');put('#ly-o',y+' 年');
  put('#r1',cm(m.own)+' 萬');put('#r2',cm(m.cloud)+' 萬');put('#r3',cm(m.be)+' 人');put('#r4',(d>=0?'貴 ':'省 ')+cm(Math.abs(d))+' 萬');
  $('#r4').className='n '+(d>=0?'hot':'tc');
  $('#lc-h').textContent=`使用人數與 ${y} 年總成本（NT$ 萬）`;
  $('#verdict').textContent=d>=0?`${u} 人使用時，自建 ${y} 年比雲端多花約 ${cm(d)} 萬。`:`${u} 人使用時，自建 ${y} 年比雲端省約 ${cm(-d)} 萬；每台同時使用建議在 8 人以內。`;
  const mx=Math.max(...m.p);$$('#lbd .hb').forEach((h,i)=>bar(h,[m.p[0],m.p[1],m.p[2],m.p[3],m.p[4]][i]/mx,m.p[i].toFixed(1)));
  $('#lr').hidden=units===1&&LS.every(x=>+x.value===DEF[x.id]);chart(u,m)}
function chart(u,m){const el=$('#lc'),W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
  const X=250,ymax=Math.max(m.own,m.per*X)*1.08,x=v=>8+v/X*(W-16),yy=v=>H-26-v/ymax*(H-48),c=yy(m.per*X),o=yy(m.own),b=x(m.be),f=Math.max(12,Math.min(20,W/45));
  const t=(px,py,s,col,a='start')=>`<text x="${px}" y="${py}" fill="${col}" text-anchor="${a}">${s}</text>`;
  const ux=x(u),ua=u<25?'start':u>225?'end':'middle';
  el.innerHTML=`<svg height="${H}" style="font-size:${f}px" role="img" aria-label="雲端成本隨人數增加，自建成本固定，${m.be<=X?'約 '+cm(m.be)+' 人打平':'250 人內未打平'}">
  ${m.be<X?`<path d="M${b} ${o}L${x(X)} ${c}V${o}Z" fill="#DCE8EA"/><path d="M${x(0)} ${o}H${b}L${x(0)} ${yy(0)}Z" fill="#F6E3DA"/>`:`<path d="M${x(0)} ${o}H${x(X)}V${c}L${x(0)} ${yy(0)}Z" fill="#F6E3DA"/>`}
  <path d="M${x(0)} ${yy(0)}H${x(X)}" stroke="#10212B" stroke-width="2"/>
  <path d="M${x(0)} ${o}H${x(X)}" stroke="#D4532A" stroke-width="4"/><path d="M${x(0)} ${yy(0)}L${x(X)} ${c}" stroke="#007C94" stroke-width="4"/>
  <path d="M${ux} ${yy(0)}V${Math.min(o,yy(m.per*u))}" stroke="#10212B" stroke-width="2" stroke-dasharray="5 5"/>
  <circle cx="${ux}" cy="${yy(m.per*u)}" r="6" fill="#007C94"/><circle cx="${ux}" cy="${o}" r="6" fill="#D4532A"/>
  ${m.be<X?`<circle cx="${b}" cy="${o}" r="9" fill="#fff" stroke="#10212B" stroke-width="4"/>${b>W*.62?t(b+4,o+f*1.9,cm(m.be)+' 人打平','#10212B','end'):t(b+14,o+f*1.5,cm(m.be)+' 人打平','#10212B')}`:''}
  ${t(x(0)+4,o-10,'自建 '+cm(m.own),'#C2451D')}${t(x(X)-6,m.be<X?Math.max(f,c-4):Math.min(H-34,c+f*2.6),'雲端 '+cm(m.per*X),'#006B80','end')}
  ${u>=45?t(x(0),H-6,'0','#4B5C66'):''}${u<=200?t(x(X),H-6,'250 人','#4B5C66','end'):''}${t(ux,H-6,u+' 人','#10212B',ua)}</svg>`}
LS.forEach(x=>x.addEventListener('input',lab));
const setU=seg('ln',k=>{units=+k;lab()});setU('1');
seg('lw',k=>{$('#le').value=k;lab()});
$('#lr').onclick=()=>{LS.forEach(x=>x.value=DEF[x.id]);setU('1')};
new ResizeObserver(()=>lab()).observe($('#lc'));
/* cover cards jump to their page; phone header and chapter tabs */
$$('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();go(S.findIndex(s=>s.id===a.dataset.go))});
$('#tabs').innerHTML=chap.map((c,i)=>`<button data-c="${c}">${['影片','優點','缺點','建議','安裝','個人','試算'][i]}</button>`).join('');
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){idx(false);go(S.findIndex(s=>s.dataset.s===b.dataset.c))}};
$('#tnow').onclick=()=>idx($('#idx').hidden);
addEventListener('scroll',()=>{if(!stage)$('#top i').style.transform=`scaleX(${scrollY/Math.max(1,R.scrollHeight-innerHeight)})`},{passive:true});

const h0=S.findIndex(s=>'#'+s.id===location.hash);if(h0>0)cur=h0;
layout();S.forEach(s=>io2.observe(s));
}
