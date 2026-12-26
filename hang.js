/* The way back to keith's link tree. At the top of the page only a little string shows in the corner. Press or pull it and
   this site's paper drops down; pull the paper down and let go (or tap it) and it shoots up, back to the tree page.
   The same file is used by the field guide and the plant notebook; HangBack(host, options) fills host, an empty box whose
   top edge is where the string comes from. Options: id, lang, color, big (lettering), w, h (paper size), size (lettering), right,
   bead (the string's bead, if color would not show against the page), on (told 'string', 'drop' or 'shoot' as it happens). */
function HangBack(host,o){
const HOME=o.home||'https://keithlawlpy.github.io/',{w,h}=o,REST=30,UP=-(h+60),ARM=34,say=o.on||(()=>{}); /* no words on the paper's side: a label shows only when there is no internet. REST: string above the open paper; ARM: how far to pull before it will shoot */
const still=matchMedia('(prefers-reduced-motion: reduce)');
const TEXT={en:['Back to the tree','No internet right now'],zh:['回到樹上','現在沒有網絡']};

if(!document.getElementById('hb-css')){const st=document.createElement('style');st.id='hb-css';st.textContent=`
.hb{height:0;clip-path:inset(0 -100vw -700px -100vw);-webkit-user-select:none;user-select:none}
.hb[hidden]{display:none}
.hb svg{position:absolute;width:1px;height:1px;overflow:visible;fill:none;stroke:#f7f1e3;stroke-width:1.8;stroke-linecap:round;filter:drop-shadow(0 1px 1px rgba(10,20,30,.45))}
.hb-s,.hb-a{position:absolute;top:0;transform-origin:50% 0;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:grab}
.hb-s{width:48px;height:60px;margin:0;padding:0;border:0;background:none;transition:translate .28s cubic-bezier(.3,1.4,.5,1),visibility 0s}
.hb-s svg{left:24px;top:0}
.hb-s .k{fill:var(--hb-k);stroke:none}
.hb.hb-open .hb-s,.hb.hb-away .hb-s{translate:0 -64px;visibility:hidden;transition:translate .2s cubic-bezier(.5,0,.8,.4),visibility 0s .2s}
.hb-a{color:#f7f1e3;text-decoration:none;visibility:hidden;will-change:transform}
.hb.hb-out .hb-a{visibility:visible}
.hb-a:active,.hb-s:active{cursor:grabbing}
.hb-s:focus-visible{outline:3px solid #f7f1e3;outline-offset:-3px}
.hb-a:focus-visible{outline:0}.hb-a:focus-visible .hb-p{outline:3px solid #f7f1e3;outline-offset:3px}
.hb-a>svg{left:50%;top:0;z-index:1}
.hb-p{position:absolute;inset:18px 0 0;display:flex;justify-content:center;align-items:center;padding-top:15px;background:var(--hb-c) var(--hb-grain);filter:drop-shadow(0 4px 5px rgba(10,20,30,.4))}
.hb-p::before{content:"";position:absolute;left:50%;top:7px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:rgba(15,25,30,.55)}
.hb-p i{writing-mode:vertical-rl;font:400 var(--hb-fs)/1 var(--hb-strip);letter-spacing:.06em;white-space:nowrap}
.hb-tip{position:absolute;right:calc(100% + 10px);top:46%;padding:5px 10px;background:#f7f1e3;color:#1c1915;font-size:14px;line-height:1.4;letter-spacing:0;white-space:nowrap;text-align:right;opacity:0;transition:opacity .2s;pointer-events:none}
.hb.hb-open.hb-off .hb-tip{opacity:1}
`;document.head.append(st)}
const grain="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='600'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.035 .6' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .85 0 0 0 .3 -.08'/%3E%3C/filter%3E%3Crect width='260' height='600' filter='url(%23n)'/%3E%3C/svg%3E\")";
host.classList.add('hb');
for(const [k,v] of Object.entries({'--hb-c':o.color,'--hb-k':o.bead||o.color,'--hb-grain':grain,'--hb-fs':o.size+'px'}))host.style.setProperty(k,v);
host.innerHTML=`<button class="hb-s" type="button" aria-expanded="false" style="right:${o.right+w/2-24}px"><svg aria-hidden="true"><path class="l" d="M0 -80V24"/><path d="M0 24C-5 29 -4 36 0 36S5 29 0 24"/><circle class="k" cx="0" cy="24" r="4.2"/></svg></button>
<a class="hb-a" draggable="false" href="${HOME}#back-${o.id}" style="right:${o.right}px;width:${w}px;height:${h+18}px"><svg aria-hidden="true"><path d="M0 2V-420"/><path d="M-1 28C-5 17 -4 7 0 2C4 7 5 17 1 28"/></svg><span class="hb-p" aria-hidden="true"><i></i></span><span class="hb-tip" role="status"></span></a>`;
const str=host.querySelector('button'),line=host.querySelector('.hb-s svg'),a=host.querySelector('a'),tip=a.querySelector('.hb-tip');
let lang='en';
const words=l=>{lang=l;const T=TEXT[l];tip.textContent='';host.classList.remove('hb-off');str.setAttribute('aria-label',T[0]);a.setAttribute('aria-label',T[0]);a.querySelector('i').textContent=o.big[l]};

/* ---------- motion: y is the paper's distance below the edge, r its tilt; l is how far the string is stretched, q its tilt ---------- */
let y=UP,vy=0,r=0,vr=0,l=0,vl=0,q=0,vq=0,open=false,held='',going=false,run=0,last=0,timer=0;
/* moving fast makes the paper a little longer and narrower; it is its own size again at rest */
const place=()=>{const s=held==='paper'?0:Math.min(.12,Math.abs(vy)/9000);a.style.transform=`translateY(${y}px) rotate(${r}rad) scale(${1-s*.5},${1+s})`;str.style.transform=`rotate(${q}rad)`;line.style.transform=`translateY(${l}px)`};
const wake=()=>{if(!run&&!still.matches){last=performance.now();run=requestAnimationFrame(step)}else if(still.matches){if(!held){y=open?REST:UP;r=l=q=0;host.classList.toggle('hb-out',open)}place()}};
const move=dt=>{
 if(going){vy-=9000*dt;y=Math.max(UP-200,y+vy*dt);r-=r*6*dt}
 else if(held!=='paper'){vy+=((open?REST:UP)-y)*(open?190:120)*dt-vy*(open?13:20)*dt;y+=vy*dt;vr+=(-r*38-vr*3)*dt;r+=vr*dt}
 if(held!=='string'){vl+=(-l*420-vl*16)*dt;l+=vl*dt;vq+=(-q*60-vq*4)*dt;q+=vq*dt}
};
function step(ts){
 /* small fixed steps, so a slow phone sees fewer frames and not slow motion */
 let t=Math.min(.12,Math.max(.001,(ts-last)/1000));last=ts;for(;t>0;t-=.016)move(Math.min(.016,t));
 if(!open&&!going&&y<UP+4&&host.classList.contains('hb-out'))host.classList.remove('hb-out');
 place();
 run=held||going||Math.abs(vy)+Math.abs((open?REST:UP)-y)>.6||Math.abs(vr)+Math.abs(r)+Math.abs(vq)+Math.abs(q)>.012||Math.abs(vl)+Math.abs(l)>.3?requestAnimationFrame(step):0;
}
const later=()=>{clearTimeout(timer);if(open)timer=setTimeout(()=>{if(held||going||a.matches(':hover')||document.activeElement===a)later();else shut()},9000)};
function drop(focus){if(open||going)return;open=true;setTimeout(say,170,'drop');host.classList.add('hb-open','hb-out');str.setAttribute('aria-expanded','true');vy=300;vr=.9;words(lang);if(focus)a.focus({preventScroll:true});later();wake()}
function shut(){if(!open||going)return;const f=document.activeElement===a;open=false;clearTimeout(timer);host.classList.remove('hb-open');str.setAttribute('aria-expanded','false');if(f)str.focus({preventScroll:true});wake()}
/* the paper shoots off the top, and the view follows it up to the tree (the tree page draws that move, from #back-…) */
function shoot(){
 if(going)return;if(navigator.onLine===false){tip.textContent=TEXT[lang][1];host.classList.add('hb-off');wake();return}
 going=true;clearTimeout(timer);say('shoot');vy=-500;if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}
 if(!still.matches&&'CSSViewTransitionRule' in window){const s=document.createElement('style');s.id='hb-vt';s.textContent='@view-transition{navigation:auto}';document.head.append(s)}
 wake();setTimeout(()=>{location.href=a.href},still.matches?0:230)}
function reset(){going=open=false;held='';y=UP;vy=r=vr=l=vl=q=vq=0;host.classList.remove('hb-open','hb-out');str.setAttribute('aria-expanded','false');const s=document.getElementById('hb-vt');if(s)s.remove();words(lang);place()}

/* one drag handler for both: name says which, pull gets the distance, end gets the last distance (null if it was cancelled) */
const drag=(el,name,pull,end)=>{let id=null,sx=0,sy=0;el._moved=false;
 el.addEventListener('pointerdown',e=>{if(e.button||going||id!==null)return;id=e.pointerId;sx=e.clientX;sy=e.clientY;el._moved=false});
 addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(!el._moved){if(Math.hypot(dx,dy)<7)return;el._moved=true;held=name;try{el.setPointerCapture(id)}catch(_){}}
  if(held===name)pull(dx,dy);wake()});
 const up=e=>{if(e.pointerId!==id)return;id=null;if(!el._moved||held!==name)return;held='';end(e.type==='pointerup'?e.clientY-sy:null);wake()};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('dragstart',e=>e.preventDefault())};
/* pulled past a point, the string lets the paper go */
drag(str,'string',(dx,dy)=>{l=Math.max(0,Math.min(34,dy*.8));vl=0;q=Math.max(-.6,Math.min(.6,-dx/90));vq=0;if(dy>30){held='';say('string');drop()}},()=>{});
drag(a,'paper',(dx,dy)=>{y=dy>0?REST+90*(1-Math.exp(-dy/90)):Math.max(UP,REST+dy);vy=0;const to=Math.max(-.6,Math.min(.6,-dx/(h+REST)));vr=vr*.5+(to-r)*8;r=to},
 dy=>{vr=Math.max(-4,Math.min(4,vr));if(dy===null)return;if(dy>ARM)shoot();else if(dy<-30)shut();else later()});
str.addEventListener('click',e=>{if(str._moved&&e.detail){str._moved=false;return}say('string');drop(!e.detail)});
a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(a._moved&&e.detail){a._moved=false;return}if(going)return;
 if(still.matches)shoot();else{vy=620;wake();setTimeout(shoot,130)}});
addEventListener('pointerdown',e=>{if(open&&!host.contains(e.target))shut()});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
/* only at the top of the page */
const top=()=>{const off=scrollY>12;host.classList.toggle('hb-away',off);if(off)shut()};
addEventListener('scroll',top,{passive:true});
addEventListener('pageshow',e=>{if(e.persisted)reset()});
/* a small sway after loading, so the eye finds it */
setTimeout(()=>{if(!open&&!held){vq+=2.6;vl+=90;wake()}},o.wait||1200);
words(o.lang);top();place();
return{lang:words};
}
