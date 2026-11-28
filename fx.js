/* Churn Story — light layer: fireflies with tails, touch trails, sparks, ripples, card tilt, magnetic buttons, glowing letters */
(function(){
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
const cv = document.getElementById('fx'); const ctx = cv.getContext('2d');
let W=0,H=0,DPR=Math.min(devicePixelRatio||1,2);
function size(){ W=innerWidth; H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0); }
size(); addEventListener('resize',size);

const hexRGB = h=>{ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; };
const spriteCache={};
function sprite(hex){ if(spriteCache[hex]) return spriteCache[hex]; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const [r,gg,b]=hexRGB(hex);
  const grd=g.createRadialGradient(32,32,0,32,32,32); grd.addColorStop(0,'rgba(255,255,255,1)'); grd.addColorStop(.18,`rgba(${r},${gg},${b},.95)`); grd.addColorStop(.45,`rgba(${r},${gg},${b},.28)`); grd.addColorStop(1,`rgba(${r},${gg},${b},0)`);
  g.fillStyle=grd; g.fillRect(0,0,64,64); return spriteCache[hex]=c; }

/* pointer state */
const P={x:W/2,y:H/2,px:W/2,py:H/2,last:-1e4,down:false,speed:0};
let now=performance.now()/1000;
function move(x,y){ P.px=P.x; P.py=P.y; P.x=x; P.y=y; P.last=now; const d=Math.hypot(P.x-P.px,P.y-P.py); P.speed=d;
  if(!RM){ trail.push({x,y,t:now}); if(d>6 && sparks.length<500){ const n=Math.min(3,d/12|0); for(let i=0;i<n;i++) spark(x,y,'#ffd88a',40,1.6,.9); } } }
addEventListener('pointermove',e=>move(e.clientX,e.clientY),{passive:true});
addEventListener('touchmove',e=>{ const t=e.touches[0]; if(t) move(t.clientX,t.clientY); },{passive:true});
addEventListener('touchstart',e=>{ const t=e.touches[0]; if(t){ P.x=P.px=t.clientX; P.y=P.py=t.clientY; P.last=now; } },{passive:true});
addEventListener('pointerdown',e=>{ P.down=true; ripple(e.clientX,e.clientY,'#ffdc94'); burst(e.clientX,e.clientY,COARSE?14:22,['#ffdc94','#fff3cf','#e9b85c']); },{passive:true});
addEventListener('pointerup',()=>P.down=false,{passive:true});
let scrollV=0,lastS=scrollY; addEventListener('scroll',()=>{ scrollV+=scrollY-lastS; lastS=scrollY; },{passive:true});

/* fireflies */
const FCOL=['#ffd27a','#fff0b8','#ffbe62','#ffe4a6','#ffcf8a','#c7a6ff','#b8f06a','#ff9a7a'];
const NF = RM?14:(COARSE?36:72);
const flies=[];
for(let i=0;i<NF;i++) flies.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*6.28,s:.35+Math.random()*.8,ph:Math.random()*6.28,c:FCOL[i%FCOL.length],dir:Math.random()<.5?-1:1,r0:50+Math.random()*120,tr:[],z:.5+Math.random()*.8});
const trail=[], sparks=[], rings=[];
function spark(x,y,c,sp,sz,life){ const a=Math.random()*6.283, v=sp*(.3+Math.random()); sparks.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.2,c,sz:sz*(.6+Math.random()*.8),t:0,life:life*(.6+Math.random()*.6)}); }
function burst(x,y,n,cols,sp){ if(RM) n=Math.min(n,8); for(let i=0;i<n;i++) spark(x,y,cols[i%cols.length],sp||260,2.4,1.1); }
function ripple(x,y,c,max){ rings.push({x,y,c,t:0,max:max||110}); }
function fireworks(cols){ const n=RM?2:7; for(let k=0;k<n;k++) setTimeout(()=>{ const x=W*(.15+Math.random()*.7), y=H*(.12+Math.random()*.4); ripple(x,y,cols[k%cols.length],180); burst(x,y,COARSE?40:70,cols,380); },k*260); }

function drawTail(pts,c,w,a){ const [r,g,b]=hexRGB(c); const n=pts.length; for(let i=1;i<n;i++){ const k=i/n; ctx.strokeStyle=`rgba(${r},${g},${b},${a*k*k})`; ctx.lineWidth=w*k; ctx.beginPath(); ctx.moveTo(pts[i-1].x,pts[i-1].y); ctx.lineTo(pts[i].x,pts[i].y); ctx.stroke(); } }

let lastT=performance.now();
function frame(t){
  const dt=Math.min(.05,(t-lastT)/1000); lastT=t; now=t/1000;
  ctx.clearRect(0,0,W,H); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  const active = now-P.last<2.2;
  const sv=scrollV; scrollV*=.85;

  /* fireflies */
  for(const f of flies){
    f.a += Math.sin(now*.7+f.ph)*.03 + (Math.random()-.5)*.22;
    let vx=Math.cos(f.a)*f.s*55*f.z, vy=Math.sin(f.a)*f.s*55*f.z - sv*.9*f.z;
    if(active){ const dx=P.x-f.x, dy=P.y-f.y, d=Math.hypot(dx,dy)||1; const R=COARSE?260:340;
      if(d<R){ const k=1-d/R; vx+=(-dy/d)*170*k*f.dir; vy+=(dx/d)*170*k*f.dir; const pull=(d-f.r0)/d; vx+=dx*pull*1.6*k; vy+=dy*pull*1.6*k; } }
    f.x+=vx*dt; f.y+=vy*dt;
    if(f.x<-40){f.x=W+40;f.tr.length=0} if(f.x>W+40){f.x=-40;f.tr.length=0} if(f.y<-40){f.y=H+40;f.tr.length=0} if(f.y>H+40){f.y=-40;f.tr.length=0}
    f.tr.push({x:f.x,y:f.y}); if(f.tr.length>(RM?4:22)) f.tr.shift();
    const blink=.45+.55*Math.pow(.5+.5*Math.sin(now*2.2*f.s+f.ph),2);
    drawTail(f.tr,f.c,3.2*f.z,.55*blink);
    const r=(10+8*blink)*f.z; ctx.globalAlpha=blink; ctx.drawImage(sprite(f.c),f.x-r,f.y-r,r*2,r*2); ctx.globalAlpha=1;
  }

  /* touch / cursor light ribbon */
  while(trail.length && now-trail[0].t>.75) trail.shift();
  if(trail.length>1){
    for(const [w,a,c] of [[18,.07,'#e9b85c'],[7,.22,'#ffd27a'],[2,.95,'#fff6dc']]){
      const [r,g,b]=hexRGB(c);
      for(let i=1;i<trail.length;i++){ const p0=trail[i-1],p1=trail[i]; const life=1-(now-p1.t)/.75; const k=i/trail.length;
        ctx.strokeStyle=`rgba(${r},${g},${b},${a*life})`; ctx.lineWidth=w*(.3+k*.7)*life+.5; ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(p1.x,p1.y); ctx.stroke(); }
    }
    const h=trail[trail.length-1]; if(now-h.t<.3){ const r=26; ctx.drawImage(sprite('#ffd27a'),h.x-r,h.y-r,r*2,r*2); }
  }

  /* sparks */
  for(let i=sparks.length-1;i>=0;i--){ const s=sparks[i]; s.t+=dt; if(s.t>s.life){ sparks.splice(i,1); continue; }
    s.px=s.x; s.py=s.y; s.vx*=.965; s.vy=s.vy*.965+220*dt; s.x+=s.vx*dt; s.y+=s.vy*dt;
    const l=1-s.t/s.life; const [r,g,b]=hexRGB(s.c);
    ctx.strokeStyle=`rgba(${r},${g},${b},${l})`; ctx.lineWidth=s.sz*l; ctx.beginPath(); ctx.moveTo(s.px-(s.x-s.px)*2,s.py-(s.y-s.py)*2); ctx.lineTo(s.x,s.y); ctx.stroke();
    const rr=s.sz*4*l; ctx.globalAlpha=l; ctx.drawImage(sprite(s.c),s.x-rr,s.y-rr,rr*2,rr*2); ctx.globalAlpha=1; }

  /* ripples */
  for(let i=rings.length-1;i>=0;i--){ const g=rings[i]; g.t+=dt; const k=g.t/.8; if(k>=1){ rings.splice(i,1); continue; }
    const [r,gg,b]=hexRGB(g.c); const e=1-Math.pow(1-k,3);
    ctx.strokeStyle=`rgba(${r},${gg},${b},${(1-k)*.8})`; ctx.lineWidth=2.5*(1-k)+.5; ctx.beginPath(); ctx.arc(g.x,g.y,g.max*e,0,6.283); ctx.stroke();
    ctx.strokeStyle=`rgba(${r},${gg},${b},${(1-k)*.25})`; ctx.lineWidth=10*(1-k); ctx.beginPath(); ctx.arc(g.x,g.y,g.max*e*.7,0,6.283); ctx.stroke(); }

  ctx.globalCompositeOperation='source-over';
  hoverLetters();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- DOM interactivity ---------- */
function decorate(el){ if(!el || el.querySelector(':scope>.edge')) return; el.classList.add('fx');
  const g=document.createElement('span'); g.className='glare'; const e=document.createElement('span'); e.className='edge'; el.append(g,e); }
function initCards(){ document.querySelectorAll(".chapter,.vow,.flavour,.scroll,.seal").forEach(el=>{ if(el.tagName!=='IMG') decorate(el); }); }
initCards();
const MAXT={scroll:2.5,seal:10,count:6};
document.addEventListener('pointermove',e=>{
  const card=e.target.closest && e.target.closest('.fx');
  document.querySelectorAll('.fx.hot').forEach(c=>{ if(c!==card){ c.classList.remove('hot'); c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); } });
  if(card && !RM){ const r=card.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    const m=card.classList.contains('scroll')?MAXT.scroll:card.classList.contains('seal')?MAXT.seal:card.classList.contains('count')?MAXT.count:8;
    card.classList.add('hot'); card.style.setProperty('--mx',x*100+'%'); card.style.setProperty('--my',y*100+'%');
    card.style.setProperty('--ry',((x-.5)*m*2).toFixed(2)+'deg'); card.style.setProperty('--rx',((.5-y)*m*2).toFixed(2)+'deg'); }
  const chip=e.target.closest && e.target.closest('.chip,.door-picker button');
  if(chip){ const r=chip.getBoundingClientRect(); chip.style.setProperty('--mx',(e.clientX-r.left)+'px'); chip.style.setProperty('--my',(e.clientY-r.top)+'px'); }
  // magnetic buttons
  const btn=e.target.closest && e.target.closest('.btn,nav.links a,.rail a');
  document.querySelectorAll('[data-mag]').forEach(b=>{ if(b!==btn){ b.style.setProperty('--bx','0px'); b.style.setProperty('--by','0px'); b.removeAttribute('data-mag'); if(!b.classList.contains('btn')) b.style.transform=''; } });
  if(btn && !RM){ const r=btn.getBoundingClientRect(); const dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); btn.setAttribute('data-mag','');
    if(btn.classList.contains('btn')){ btn.style.setProperty('--bx',dx*.25+'px'); btn.style.setProperty('--by',dy*.35+'px'); }
    else btn.style.transform=`translate(${dx*.2}px,${dy*.3}px)`; }
},{passive:true});
document.addEventListener('pointerleave',()=>document.querySelectorAll('.fx.hot').forEach(c=>c.classList.remove('hot')));
// tap feedback on interactive elements
document.addEventListener('click',e=>{ const b=e.target.closest && e.target.closest('.chip,.btn,.door-picker button,.stepper button,nav a');
  if(b){ const r=b.getBoundingClientRect(); const c=getComputedStyle(b).getPropertyValue('--c').trim()||'#ffdc94'; burst(r.left+r.width/2,r.top+r.height/2,COARSE?18:30,[c,'#fff3cf','#e9b85c'],300); ripple(r.left+r.width/2,r.top+r.height/2,c,Math.max(r.width,80)); } });

/* glowing letters */
const heads=[];
function split(el){ if(el.dataset.split) return; el.dataset.split=1; let i=0;
  const walk=n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const frag=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{ if(!w) return; if(/^\s+$/.test(w)){ frag.append(document.createTextNode(w)); return; }
        const ws=document.createElement('span'); ws.className='word';
        [...w].forEach(ch=>{ const s=document.createElement('span'); s.className='ch'; s.textContent=ch; s.style.setProperty('--i',i++); ws.append(s); }); frag.append(ws); });
      c.replaceWith(frag); } else if(c.nodeType===1) walk(c); }); };
  walk(el); heads.push(el); }
document.querySelectorAll('h1 .w>span, h2, .chapter h3, .vow h3').forEach(split);
const visible=new Set(); const vio=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)));
heads.forEach(h=>vio.observe(h));
let lettersDirty=false;
function hoverLetters(){ if(RM||COARSE) return; const active=now-P.last<.15; if(!active && !lettersDirty) return; lettersDirty=active;
  const R=150;
  visible.forEach(h=>{ const chs=h.querySelectorAll('.ch'); const rects=[...chs].map(c=>c.getBoundingClientRect());
    chs.forEach((c,i)=>{ const r=rects[i]; const dx=P.x-(r.left+r.width/2), dy=P.y-(r.top+r.height/2), d=Math.hypot(dx,dy);
      if(active && d<R){ const k=1-d/R; c.style.transform=`translateY(${-14*k*k}px) scale(${1+.12*k})`; c.style.textShadow=`0 0 ${24*k}px rgba(255,214,130,${.9*k}),0 0 ${60*k}px rgba(233,184,92,${.5*k})`; c.style.color=k>.4?'#fff4d6':''; }
      else if(c.style.transform){ c.style.transform=''; c.style.textShadow=''; c.style.color=''; } }); }); }

/* wand cursor */
let wand=null, wa=0, wx=W/2, wy=H/2;
if(!COARSE){ wand=document.createElement('div'); wand.id='wand'; wand.setAttribute('aria-hidden','true');
  wand.innerHTML='<svg viewBox="0 0 120 120" width="84" height="84"><defs><linearGradient id="wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a22"/><stop offset="1" stop-color="#2e1a0c"/></linearGradient></defs><path d="M6 6 L112 104 L104 112 L4 10 Z" fill="url(#wd)"/><path d="M78 72 L112 104 L104 112 L70 80 Z" fill="#3a2212"/><rect x="66" y="66" width="14" height="6" rx="2" transform="rotate(43 73 69)" fill="#e9b85c"/><rect x="88" y="88" width="10" height="5" rx="2" transform="rotate(43 93 90)" fill="#e9b85c"/><circle cx="5" cy="7" r="5" fill="#fff6dc"/></svg>';
  document.body.appendChild(wand); document.documentElement.classList.add('wandcursor'); }
function wandFrame(){ if(!wand) return; const tx=P.x, ty=P.y; const vx=tx-wx; wx=tx; wy=ty; wa+=((Math.max(-25,Math.min(25,vx*1.2)))-wa)*.15;
  wand.style.transform=`translate(${wx-3}px,${wy-4}px) rotate(${wa+(P.down?-18:0)}deg)`; requestAnimationFrame(wandFrame); }
wandFrame();
/* floating name label */
function toast(txt){ const d=document.createElement('div'); d.className='fxtoast'; d.textContent=txt; d.style.left=P.x+'px'; d.style.top=P.y+'px'; document.body.appendChild(d); setTimeout(()=>d.remove(),1600); }
/* golden sweep between chapters */
function whoosh(){ if(RM) return; const n=COARSE?26:50; for(let i=0;i<n;i++){ const y=H*(.15+Math.random()*.7), x=-40-Math.random()*W*.3; const c=['#ffd27a','#fff3cf','#ffb04a'][i%3];
  sparks.push({x,y,px:x,py:y,vx:900+Math.random()*900,vy:(Math.random()-.5)*120-60,c,sz:1.5+Math.random()*2.2,t:0,life:.6+Math.random()*.4}); } }
window.FX={burst,ripple,fireworks,decorate,spark,toast,whoosh};
})();
