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
  $$('.cash>div',root).forEach((c,i)=>{
    a(c.querySelector('i'),[{transform:'scaleY(0)',transformOrigin:'50% 0'},{transform:'none',transformOrigin:'50% 0'}],{delay:200+i*110,duration:700});
    a(c.querySelector('em'),[{opacity:0},{opacity:1}],{delay:550+i*110,duration:300})});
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

/* ---- store model: same assumptions as the report ---- */
const F={s:{inv:36,va:.25,fix:12.5,v:70,t:900},m:{inv:200,va:.28,fix:45,v:200,t:1250},l:{inv:400,va:.28,fix:84,v:450,t:1100}};
function calc(f,v,t,share){const inv=f.inv*(1-share/100),c=[-inv],cum=[-inv],rev=v*t*360/1e6,e=rev*(1-f.va)-f.fix;let pb=null;
  for(let y=1;y<=10;y++){const x=(rev*({1:.6,2:.8}[y]||1)*(1-f.va)-f.fix)*Math.pow(1.02,y-1),p=cum[y-1];c.push(x);cum.push(p+x);if(pb===null&&p<0&&p+x>=0)pb=y-1-p/x}
  let lo=-.95,hi=3;const npv=q=>c.reduce((s,x,i)=>s+x/Math.pow(1+q,i),0);
  let irr=null;if(npv(lo)>0){for(let i=0;i<80;i++){const q=(lo+hi)/2;npv(q)>0?lo=q:hi=q}irr=lo*100}
  return{rev,e,cum,pb,irr}}
const neg=s=>s.replace('-','−');
function cash(el,cum){
  const hi=Math.max(0,...cum),lo=Math.min(0,...cum),r=hi-lo||1,z=hi/r;el.style.setProperty('--z',z);
  if(!el.children.length)el.innerHTML=cum.map((_,i)=>`<div><i></i><em></em><span>${i?`<s>第</s>${i}年`:'投入'}</span></div>`).join('');
  cum.forEach((c,i)=>{const d=el.children[i],b=d.children[0],m=d.children[1];
    b.className=c>=0?'p':'';b.style.setProperty('--t',c>=0?(hi-c)/r:z);b.style.setProperty('--h',Math.abs(c)/r);
    m.style.setProperty('--e',(hi-c)/r);m.style.setProperty('--o',c>=0?'calc(var(--u)*-32)':'calc(var(--u)*4)');m.textContent=neg(Math.round(c).toLocaleString('en-US'))})}
const wan=x=>neg(Math.abs(x)>=100?(x/100).toFixed(2)+' 億':Math.round(x*100).toLocaleString('en-US')+' 萬');

/* cash-flow page: three scenarios */
const SC={c:[300,950],b:[450,1100],o:[600,1250]},TXT={c:'十年內無法回本',b:'約 9.9 年',o:'約 4.5 年'};
const scen=k=>{const r=calc(F.l,...SC[k],0);cash($('#cf'),r.cum);const p=$('#cfp');p.textContent=TXT[k];delete p.dataset.t;p._c=(p._c||0)+1;
  $$('#cfs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
  $$('#cft tbody tr').forEach((tr,i)=>{const y=i+1,g=Math.pow(1.02,i),rv=SC[k][0]*SC[k][1]*360/1e6*({1:.6,2:.8}[y]||1)*g,e=r.cum[y]-r.cum[y-1];tr.cells[1].textContent=(rv/100).toFixed(2)+' 億';tr.cells[2].textContent=neg(Math.round(e*100).toLocaleString('en-US'))+' 萬';tr.cells[2].className=e<0?'L':''})};
$('#cfs').onclick=e=>{const b=e.target.closest('button');if(b)scen(b.dataset.k)};scen('b');

/* live calculator */
const iv=$('#in-visits'),it=$('#in-ticket'),is=$('#in-share');let fm='l';
function lab(){const f=F[fm],r=calc(f,+iv.value,+it.value,+is.value);
  $('#ov').textContent=iv.value+' 人';$('#ot').textContent='NT$'+(+it.value).toLocaleString('en-US');$('#os').textContent=is.value+'%';
  const set=(id,t,bad)=>{const e=$(id);e._c=(e._c||0)+1;e.textContent=t;delete e.dataset.t;e.classList.toggle('hot',!!bad)};
  set('#r1',wan(r.rev));set('#r2',wan(r.e),r.e<0);set('#r3',r.pb===null?'逾 10 年':r.pb.toFixed(1)+' 年',r.pb===null);
  set('#r4',r.irr===null?'虧損':neg(r.irr.toFixed(1))+'%',r.irr===null||r.irr<10);
  cash($('#lc'),r.cum);
  hint();
  $('#verdict').textContent=r.e<0?'客流未達損益兩平，持續虧損。':r.irr!==null&&r.irr>=10?'達到 10% 報酬門檻，可進一步評估。':'營運有盈餘，但未達 10% 報酬門檻。'}
function size(k){fm=k;$$('#lf button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))}
[iv,it,is].forEach(x=>x.addEventListener('input',lab));
function hint(){const n=need(F[fm],+it.value,+is.value);$('#need').disabled=!n||n===+iv.value}
function need(f,t,s){for(let v=20;v<=800;v+=10){const r=calc(f,v,t,s);if(r.irr!==null&&r.irr>=10)return v}return 0}
$('#lf').onclick=e=>{const b=e.target.closest('button');if(!b)return;size(b.dataset.k);iv.value=F[fm].v;it.value=F[fm].t;is.value=0;lab()};
size('l');lab();
/* ---- cover water: only teal pixels of the photo ripple ---- */
function water(){
  const im=$('.hero img'),cv=$('.hero canvas'),gl=cv.getContext('webgl',{antialias:false});if(!gl||calm)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D i;uniform float t;uniform vec2 c;
  void main(){vec2 q=vec2((v.x-.5)*c.x+.5,(.5-v.y)*c.y+.5);vec3 b=texture2D(i,q).rgb;
  float w=smoothstep(.02,.14,b.g-b.r)*smoothstep(.42,.6,q.y);
  vec2 d=vec2(sin(q.y*90.+t*1.7)+sin(q.y*47.-t*1.1+q.x*18.),cos(q.x*38.+t*1.3)+sin(q.x*21.-t*.9+q.y*60.))*vec2(.0032,.0022);
  vec3 r=texture2D(i,q+d*w).rgb;float k=pow(.5+.5*sin(q.x*70.+sin(q.y*95.+t*1.2)*2.+t),6.);
  gl_FragColor=vec4(r+w*k*vec3(.07,.13,.12),1.);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,...x));
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}catch(e){return}
  const ut=gl.getUniformLocation(p,'t'),uc=gl.getUniformLocation(p,'c');let last=0;
  const draw=t=>{requestAnimationFrame(draw);if(cur!==0||t-last<30||D.hidden)return;last=t;
    const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const k=Math.min(1.5,devicePixelRatio||1),W=Math.round(w*k),H=Math.round(h*k);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
    const a=w/h,b=im.naturalWidth/im.naturalHeight,z=1-.04*(.5-.5*Math.cos(t/9000));
    gl.uniform2f(uc,(a<b?a/b:1)*z,(a<b?1:b/a)*z);gl.uniform1f(ut,t/1000);gl.drawArrays(gl.TRIANGLES,0,3)};
  requestAnimationFrame(draw)}
{const im=$('.hero img');im.complete&&im.naturalWidth?water():im.addEventListener('load',water)}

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
  if(!c.closest('.car'))tip(box,'點長條比較');let on=null;
  its.forEach(e=>{const l=lab(e);l._o=l.textContent;e.tabIndex=0;e.setAttribute('role','button');
    const tap=()=>{on=on===e?null:e;c.classList.toggle('cmp',!!on);
      its.forEach(x=>{const m=lab(x);x.classList.toggle('base',x===on);put(m,!on||x===on?m._o:(v=>(v>=10?v.toFixed(0):v.toFixed(v<.1?2:1))+' 倍')(val(x)/val(on)))})};
    e.addEventListener('click',tap);e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();k.stopPropagation();tap()}})})});

/* phone: long tables become a chooser that shows one row at a time */
let ok=new Set();try{ok=new Set(JSON.parse(localStorage.getItem('chk')||'[]'))}catch(e){}
$$('table.pick').forEach(t=>{
  const rows=[...t.tBodies[0].rows],ch=D.createElement('div');ch.className='chips';
  const sel=i=>{rows.forEach((r,j)=>r.classList.toggle('sel',i===j));[...ch.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
  rows.forEach((r,i)=>{const b=D.createElement('button');b.textContent=r.cells[0].textContent;b.onclick=()=>{sel(i);if(!calm)r.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:ease})};ch.append(b)});
  ch.style.setProperty('--n',rows.length===6?3:2);t.before(ch);t.classList.add('pk');t._sel=sel;const first=Math.max(0,rows.findIndex(r=>r.cells[0].textContent==='台灣'));sel(first);pks.push(t);
  if(t.matches('.chk')){const p=D.createElement('p');p.className='chkp';p.innerHTML='<b></b><i><u></u></i>';ch.before(p);
    const draw=()=>{rows.forEach((r,i)=>{const y=ok.has(i),b=r.querySelector('button');b.setAttribute('aria-pressed',y);b.textContent=y?'✓ 已確認':'標記確認';ch.children[i].classList.toggle('done',y)});
      p.firstChild.textContent=ok.size===rows.length?'六項都已確認':`已確認 ${ok.size} / ${rows.length} 項`;p.querySelector('u').style.width=ok.size/rows.length*100+'%'};
    rows.forEach((r,i)=>{const b=D.createElement('button');b.className='ck1';r.cells[0].append(b);b.onclick=()=>{ok.has(i)?ok.delete(i):ok.add(i);try{localStorage.setItem('chk',JSON.stringify([...ok]))}catch(e){}draw()}});draw()}});
function fitPick(){$$('.car').forEach(c=>c._now());pks.forEach(t=>{const b=t.tBodies[0];b.style.minHeight='';if(!R.classList.contains('ph'))return;
  t.classList.remove('pk');const h=Math.max(...[...b.rows].map(r=>r.offsetHeight));t.classList.add('pk');b.style.minHeight=h+'px'})}

/* phone: swipe cards with position marks */
$$('.car').forEach(c=>{const d=D.createElement('div'),k=[...c.children];d.className='dotsn';d.innerHTML=k.map((_,i)=>`<button aria-label="第 ${i+1} 張"></button>`).join('')+'<span></span>';c.after(d);
  const now=()=>{const x=c.scrollLeft+c.clientWidth/2,w=c.scrollLeft<4?0:c.scrollLeft+c.clientWidth>=c.scrollWidth-4?k.length-1:k.reduce((b,e,i)=>Math.abs(e.offsetLeft+e.offsetWidth/2-x)<Math.abs(k[b].offsetLeft+k[b].offsetWidth/2-x)?i:b,0);
    k.forEach((_,i)=>d.children[i].setAttribute('aria-current',i===w));d.lastChild.textContent=`${w+1} / ${k.length}`};
  c._go=i=>c.scrollTo({left:k[i].offsetLeft-(c.clientWidth-k[i].offsetWidth)/2,behavior:calm?'auto':'smooth'});
  k.forEach((_,i)=>d.children[i].onclick=()=>c._go(i));c.addEventListener('scroll',()=>requestAnimationFrame(now),{passive:true});c._now=now;now()});

/* which format fits the space */
{const A=[[500,1000],[80,400],[50,280],[600,700],[2000,1e9]],N=['大型共浴館','引導式桑拿','修復與包廂店','會籍制會所','目的地溫泉'],c=$('#formats .car');let last='';
 rng(['fa'],v=>{put('#fa-o',v+' 坪');const m=A.map((a,i)=>v>=a[0]&&v<=a[1]?i:-1).filter(i=>i>=0);
  [...c.children].forEach((e,i)=>{e.classList.toggle('fits',m.includes(i));e.classList.toggle('nofit',!m.includes(i))});
  $('#fit-t').innerHTML=m.length?`落在常見面積內：<b class="tc">${m.map(i=>N[i]).join('、')}</b>`:'<b class="hot">介於小型店與大型館之間</b>，可縮小做引導式桑拿，或擴大做共浴館。';
  const k=m.join();if(k!==last&&last!==''&&m.length&&R.classList.contains('ph'))c._go(m[0]);last=k||'-'})}

/* operating leverage of the 500-ping base case */
rng(['lv'],d=>{const r=178.2*(1+d/100),e=r*.72-84,b=178.2*.72-84,p=(e/b-1)*100,h=$$('#lev .hb');put('#lv-o',sg(d)+'%');
  [[d,C1(d)],[p,p<0?'#8C9AA0':'var(--hot)']].forEach(([x,c],i)=>{const q=h[i].querySelector('i');q.style.setProperty('--w',Math.min(1,Math.abs(x)/118));q.style.background=c;put(h[i].querySelector('em'),sg(x)+'%')});
  $('#lev-t').textContent=`日客流 ${Math.round(450*(1+d/100))} 人，年營收 ${wan(r)}，年盈餘 ${wan(e)}`});
function C1(d){return d<0?'#8C9AA0':'var(--cold)'}

/* construction budget */
rng(['ca','cu'],(a,u)=>{put('#ca-o',a+' 坪');put('#cu-o',u+' 萬');const t=a*u/1e4;put('#cst-n','NT$'+(t>=1?t.toFixed(1)+' 億':cm(a*u)+' 萬'));
  $('#cst-t').textContent=u<52?'低於 Bathhouse Flatiron 的 52 萬，需確認機電規格。':u>119?'已高於 AIRE 倫敦的 119 萬。':'參考範圍：Bathhouse Flatiron 52 萬、AIRE 倫敦 119 萬。'});

/* first-year cash */
rng(['ra'],a=>{const e=178.2*a/100*.72-84;put('#ra-o',a+'%');put('#rmp-n',wan(e));$('#rmp-t').textContent=e<0?`基準客流的 ${a}%，全年營運現金為負，需由週轉金補足。`:`基準客流的 ${a}%，第 1 年即可收支平衡。`});

/* global forecast by year */
{const sp=[184,205.3,219.1,235.6,252.6,270.1],th=[77.9,86,93.9,103.6,113.7,124.5],c=$$('#gro .col'),g=$('#gy');
 rng(['gy'],y=>{const i=y-2025,t=k=>((sp[k]+th[k])*.032);c.forEach((e,j)=>e.classList.toggle('dim',j!==i));put('#gy-o',y+' 年');
  $('#gro-t').innerHTML=`合計 <b class="hot">${t(i).toFixed(1)} 兆</b>，Spa ${(sp[i]*.032).toFixed(1)}、溫泉 ${(th[i]*.032).toFixed(1)}${i?`，比 2025 年多 <b>${((t(i)/t(0)-1)*100).toFixed(0)}%</b>`:''}`});
 c.forEach((e,j)=>e.addEventListener('click',()=>{g.value=2025+j;g.dispatchEvent(new Event('input'))}))}

/* capital: a year picks out its deals */
{const c=$$('#cap .col'),r=$$('#capital .dl tbody tr');let on=-1;tip($('#cap'),'點年份看交易');
 c.forEach((e,i)=>{e.tabIndex=0;e.setAttribute('role','button');const f=()=>{on=on===i?-1:i;c.forEach((x,j)=>x.classList.toggle('dim',on>=0&&j!==on));r.forEach(x=>{const m=x.cells[1].textContent.startsWith(''+(2023+on));x.classList.toggle('hit',on>=0&&m);x.classList.toggle('dim',on>=0&&!m)})};
  e.onclick=f;e.onkeydown=k=>{if(k.key==='Enter')f()}})}

/* japan: whole population or heavy users only */
{const T=[2857,2747,2824,2584,1574,1682,1779,1648,1500],V=[388,339,335,339,256,288,219,187,250],c=$$('#jp .col');
 $('#jp .seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const h=b.dataset.k==='h';$$('#jp .seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  c.forEach((x,i)=>{const d=x.querySelector('div');d.style.setProperty('--h',h?V[i]/388:T[i]/2857);d.children[0].style.setProperty('--p',h?0:1-V[i]/T[i]);d.children[1].style.setProperty('--p',h?1:V[i]/T[i]);put(x.querySelector('b'),h?V[i]:i<8?cm(T[i]):'約1,500')})}}

/* ticket price against rivals */
{const P=[['紐約 Othership',1472,2048],['新加坡 Capybara',1350,1403],['紐約 Bathhouse',928,1248],['台北 Chill',650,1400],['台北 天龍',680,720],['曼谷 PALM HOUSE',631,679]],g=$$('#twprice .rgs .rg>div');
 rng(['tp'],v=>{put('#tp-o','NT$'+cm(v));g.forEach((d,i)=>{d.style.setProperty('--m',(v-400)/2150);d.classList.toggle('in',v>=P[i][1]&&v<=P[i][2])});
  const m=P.filter(p=>v>=p[1]&&v<=p[2]).map(p=>p[0]),lo=P.filter(p=>v>p[2]).length;$('#tp-t').innerHTML=m.length?`同價位：<b class="tc">${m.join('、')}</b>`:lo===6?'<b class="hot">高於表中所有場館</b>':lo===0?'低於表中所有場館':`沒有直接同價位對手，高於其中 ${lo} 家`})}

/* taipei market size */
rng(['c1','c2','c3'],(p,n,t)=>{put('#c1-o',p+'%');put('#c2-o',n+' 次');put('#c3-o','NT$'+cm(t));const u=71.6*p/100,v=u*n,m=v*t/1e4,k=v/16.2,f=$$('#twcapacity .fun>div');
  put(f[2].querySelector('.n'),u.toFixed(1)+' 萬人');put(f[2].querySelector('small'),`參與率 ${p}%`);put(f[3].querySelector('.n'),v.toFixed(1)+' 萬人次');put(f[3].querySelector('small'),`每年 ${n} 次`);
  $('#cpc-t').innerHTML=`年市場約 <b class="hot">NT$${m.toFixed(1)} 億</b>，${k<1?'不足 1 家':'約可容納 '+Math.floor(k)+' 家'}主場`;put('#cpc-n',k<1?`不足 1 家（${Math.round(k*100)}%）`:`約 ${Math.floor(k)} 家`)});

/* payback table: tap a cell */
{const t=$('#sensitivity .heat'),Q=[300,400,450,500,550,600],K=[900,1000,1100,1200,1300];
 const f=(i,j)=>{$$('td.on',t).forEach(x=>x.classList.remove('on'));t.tBodies[0].rows[i].cells[j+1].classList.add('on');const r=calc(F.l,Q[i],K[j],0);
  $('#hd').innerHTML=`<b>${Q[i]} 人 × NT$${cm(K[j])}</b>　年營收 ${wan(r.rev)}，盈餘 ${wan(r.e)}，10 年報酬率 <b class="${r.irr!==null&&r.irr>=10?'tc':'hot'}">${r.irr===null?'虧損':neg(r.irr.toFixed(1))+'%'}</b>`};
 [...t.tBodies[0].rows].forEach((r,i)=>[...r.cells].slice(1).forEach((c,j)=>{c.tabIndex=0;c.onclick=()=>f(i,j);c.onkeydown=e=>{if(e.key==='Enter')f(i,j)}}));f(2,2);
 t.previousElementSibling.insertAdjacentHTML('beforeend','<span class="tip">點格子看明細</span>')}

/* calculator: remember one plan, jump to the 10% line */
$('#keep').onclick=()=>{const k=$('#kept');k.hidden=false;k.innerHTML=`<b>已記住</b>　${{s:60,m:250,l:500}[fm]} 坪、${iv.value} 人、NT$${cm(it.value)}、分攤 ${is.value}%：回本 ${$('#r3').textContent}，報酬率 ${$('#r4').textContent}`};
$('#need').onclick=()=>{const n=need(F[fm],+it.value,+is.value);if(n){iv.value=n;lab()}};

/* scorecard */
{const r=$$('#score .score'),base=r.map(x=>+x.dataset.s),v=[...base];
 const draw=()=>{let t=0;r.forEach((x,i)=>{const s=v[i];t+=s*x.dataset.w;$$('.p i',x).forEach((e,j)=>e.style.background=j<s?s>3?'var(--cold)':s===3?'#7D8F96':'var(--hot)':'');put(x.querySelector('.n'),s)});t=Math.round(t)/100;
  const same=v.every((s,i)=>s===base[i]);put('#st',t.toFixed(1)+' ／5');$('#sv').textContent=t>=3.8?'可積極推進':t>=3?'條件式可行':'建議暫緩';
  $('#sd').textContent=same?'市場吸引力高，單店回收偏弱':`報告預設為 3.2 分，目前${t.toFixed(1)==='3.2'?'相同':t>3.2?'高 '+(t-3.2).toFixed(1):'低 '+(3.2-t).toFixed(1)}${t.toFixed(1)==='3.2'?'':' 分'}`;$('#srst').hidden=same};
 r.forEach((x,i)=>$$('.p button',x).forEach((b,j)=>b.onclick=()=>{v[i]=j+1;draw()}));$('#srst').onclick=()=>{base.forEach((s,i)=>v[i]=s);draw()}}

/* cover cards jump to their page; phone header and chapter tabs */
$$('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();go(S.findIndex(s=>s.id===a.dataset.go))});
$('#tabs').innerHTML=chap.map((c,i)=>`<button data-c="${c}">${['市場','獲利','分析','台灣','評估'][i]}</button>`).join('');
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){idx(false);go(S.findIndex(s=>s.dataset.s===b.dataset.c))}};
$('#tnow').onclick=()=>idx($('#idx').hidden);
addEventListener('scroll',()=>{if(!stage)$('#top i').style.transform=`scaleX(${scrollY/Math.max(1,R.scrollHeight-innerHeight)})`},{passive:true});

const h0=S.findIndex(s=>'#'+s.id===location.hash);if(h0>0)cur=h0;
layout();S.forEach(s=>io2.observe(s));
}
