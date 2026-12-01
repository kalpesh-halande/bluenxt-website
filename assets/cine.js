/* bluenxt cinematic scenes — one dominant motion per viewport, paused off-screen and by the Pause motion control */
(function(){
'use strict';
const D=document,H=D.documentElement,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const on=()=>H.classList.contains('motion-on');
const vis=new WeakMap();
const vio=new IntersectionObserver(es=>es.forEach(e=>vis.set(e.target,e.isIntersecting)),{threshold:.25});
const watch=el=>{vis.set(el,false);vio.observe(el)};
const live=el=>vis.get(el)&&on()&&!D.hidden;
/* a ticking loop that only advances while its scene is visible and motion is on */
function ticker(el,ms,fn){watch(el);let n=0;fn(n,true);setInterval(()=>{if(live(el)){n++;fn(n,false)}},ms)}

/* ---------- headline words ---------- */
$$('.c-words').forEach(h=>{let i=0;
  const walk=node=>{[...node.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const f=D.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.appendChild(D.createTextNode(' '));return}
        const w=D.createElement('span');w.className='w';const s=D.createElement('span');s.textContent=p;s.style.setProperty('--i',i++);w.appendChild(s);f.appendChild(w)});
      c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};
  walk(h)});
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.18,rootMargin:'0px 0px -5% 0px'});
$$('.c-rv,.c-words,.rul').forEach(el=>rio.observe(el));

/* ---------- count-ups ---------- */
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,goal=+el.dataset.n,suf=el.dataset.s||'';
  const fmt=v=>Math.round(v).toLocaleString('en-GB')+suf;if(!on()){el.textContent=fmt(goal);return}
  const t0=performance.now(),d=1800;(function f(t){const p=Math.min(1,(t-t0)/d),k=1-Math.pow(1-p,4);el.textContent=fmt(goal*k);if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.5});
$$('[data-n]').forEach(el=>cio.observe(el));

/* ---------- hero trace: measure path length ---------- */
$$('.c-trace path').forEach(p=>p.style.setProperty('--len',Math.ceil(p.getTotalLength())));

/* ---------- handoff: today (waits) vs with digital colleagues ---------- */
$$('[data-ho]').forEach(box=>{
  const ho=$('.ho',box),tok=$('.ho-tok',ho),sts=$$('.ho-st',ho),ticks=$$('.ho-ticks span',ho),end=$('.ho-end',ho),cap=$('.ho-cap',box),btns=$$('.c-tog button',box);
  let mode='a',auto=true,step=0;
  const X=()=>[0.07,...sts.map(s=>parseFloat(s.style.left)/100),0.93];
  function setMode(m){mode=m;step=0;ho.dataset.mode=m;btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
    sts.forEach(s=>s.classList.remove('wait','done'));ticks.forEach(t=>t.classList.remove('on'));end.classList.remove('on');
    end.textContent=m==='a'?end.dataset.a:end.dataset.b;cap.textContent='';place(0.07,false)}
  function place(x,anim){tok.style.transition=anim?'left 1s cubic-bezier(.22,1,.36,1)':'none';tok.style.left=(x*100)+'%'}
  btns.forEach(b=>b.addEventListener('click',()=>{auto=false;setMode(b.dataset.m)}));
  setMode('a');
  ticker(box,1100,(n,first)=>{if(first)return;const xs=X();
    if(mode==='a'){const k=step%(sts.length*2+3);
      if(k<sts.length*2){const i=Math.floor(k/2);if(k%2===0){place(xs[i+1],true);sts.forEach((s,j)=>s.classList.toggle('wait',j===i))}else{sts[i].classList.remove('wait');sts[i].classList.add('done')}
        cap.textContent=k%2===0?'Waiting on '+$('b',sts[i]).textContent+'…':'';}
      else if(k===sts.length*2){place(xs[xs.length-1],true);end.classList.add('on');cap.textContent=box.dataset.capa||''}
      else if(k===sts.length*2+2){if(auto)setMode('b');else setMode('a');return}
      step++}
    else{const k=step%(ticks.length+4);
      if(k===0)place(0.5,true);
      else if(k<=ticks.length)ticks[k-1].classList.add('on');
      else if(k===ticks.length+1){place(0.93,true);end.classList.add('on');cap.textContent=box.dataset.capb||''}
      else if(k===ticks.length+3){if(auto)setMode('a');else setMode('b');return}
      step++}
  });
});

/* ---------- live console ---------- */
$$('[data-con]').forEach(box=>{
  const lis=$$('.con-steps li',box),done=$('.con-done',box),bar=$('.con-bar .trk i',box),btn=$('.con-bar button',box);let paused=false,k=0;const N=lis.length*2+4;
  function render(){lis.forEach((li,i)=>{li.classList.toggle('run',k===i*2+1);li.classList.toggle('ok',k>i*2+1)});done.classList.toggle('on',k>=lis.length*2+1);bar.style.width=Math.min(100,k/(N-1)*100)+'%'}
  btn.addEventListener('click',()=>{paused=!paused;btn.textContent=paused?'▶':'Ⅱ';btn.setAttribute('aria-label',paused?'Play the example':'Pause the example')});
  ticker(box,900,(n,first)=>{if(first){render();return}if(paused)return;const li=lis[Math.floor((k-1)/2)];
    if(li&&li.classList.contains('human')&&k%2===1&&!li.dataset.hold){li.dataset.hold=1;return}if(li)delete li.dataset.hold;
    k=(k+1)%N;render()});
  if(!on()){k=lis.length*2+1;render()}
});

/* ---------- control dial ---------- */
$$('[data-ctl]').forEach(box=>{const rows=$$('.ctl-row',box),fill=$('.ctl-fill',box);
  const set=i=>{rows.forEach((r,j)=>r.classList.toggle('on',j===i));const r=rows[i];fill.style.height=(r.offsetTop+26-12)+'px'};
  ticker(box,2600,n=>set(n%rows.length))});

/* ---------- sprint track ---------- */
$$('[data-spr]').forEach(box=>{const bar=$('.spr-trk i',box),days=$$('.spr-days div',box),stops=days.map(d=>+d.dataset.at);
  let p=0;watch(box);
  const draw=()=>{bar.style.width=p+'%';days.forEach((d,i)=>d.classList.toggle('on',p>=stops[i]))};
  if(!on()){p=100;draw()}
  let last=performance.now();(function f(t){const dt=t-last;last=t;if(live(box)){p+=dt/110;if(p>112)p=0;draw()}requestAnimationFrame(f)})(last);
});

/* ---------- managed ring ---------- */
$$('[data-ring]').forEach(box=>{const lbl=$$('.ring-lbl',box),R=150,C=180;
  lbl.forEach((l,i)=>{const a=-Math.PI/2+i*2*Math.PI/lbl.length;l.style.left=((C+R*Math.cos(a))/360*100)+'%';l.style.top=((C+R*Math.sin(a))/360*100)+'%'});
  ticker(box,2400,n=>lbl.forEach((l,i)=>l.classList.toggle('on',i===n%lbl.length)))});

/* ---------- bars morph (two states) ---------- */
$$('[data-mx2]').forEach(box=>{const btns=$$('.c-tog button',box),rows=$$('[data-state]',box);let auto=true;
  const set=m=>{btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
    $$('.mx2-bar span',box).forEach(s=>{const v=s.dataset[m];s.style.flexBasis=v+'%';s.style.background=s.dataset['c'+m];$('em',s).textContent=s.dataset['l'+m];$('b',s).textContent=v+'%'});
    $$('[data-cap]',box).forEach(c=>c.textContent=c.dataset[m])};
  btns.forEach(b=>b.addEventListener('click',()=>{auto=false;set(b.dataset.m)}));set('a');
  ticker(box,4200,(n,first)=>{if(!first&&auto)set(n%2?'b':'a')})});

/* ---------- five-step flow ---------- */
$$('[data-flow]').forEach(box=>{const st=$$('.flow>div',box),run=$('.flow-run',box);
  const set=i=>{st.forEach((s,j)=>s.classList.toggle('on',j<=i));run.style.width=(i/(st.length-1)*92)+'%'};
  if(!on())set(st.length-1);
  ticker(box,1300,(n,first)=>{if(first&&!on())return;set(n%(st.length+2)>=st.length?st.length-1:n%(st.length+2))})});

/* ---------- donut ---------- */
$$('[data-dn]').forEach(box=>{const segs=$$('.seg',box),btns=$$('.dn-legend button',box),big=$('.dn-c b',box),nm=$('.dn-c strong',box),ln=$('.dn-c span',box);
  const r=+segs[0].getAttribute('r'),Cc=2*Math.PI*r;let off=0,auto=true;
  segs.forEach(s=>{const v=+s.dataset.v;s.style.strokeDasharray=`${Cc*v/100-3} ${Cc}`;s.style.strokeDashoffset=String(-Cc*off/100);s.dataset.off=off;off+=v});
  const set=i=>{segs.forEach((s,j)=>s.style.opacity=j===i?1:.28);btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));const s=segs[i];big.textContent=s.dataset.v+'%';nm.textContent=s.dataset.name;ln.textContent=s.dataset.line};
  btns.forEach((b,i)=>b.addEventListener('click',()=>{auto=false;set(i)}));set(0);
  ticker(box,2600,(n,first)=>{if(!first&&auto)set(n%segs.length)})});

/* ---------- role cycler + pathway ---------- */
$$('[data-cyc]').forEach(box=>{const roles=$$('.cyc span',box),ind=$('.cyc-ind',box),chips=$$('.path span',box);let r=0,c=-1;
  const showRole=i=>{roles.forEach((s,j)=>{s.classList.toggle('on',j===i);s.classList.toggle('out',j===(i-1+roles.length)%roles.length&&j!==i)});ind.textContent=roles[i].dataset.ind||''};
  showRole(0);if(!on())chips.forEach(ch=>ch.classList.add('on'));
  ticker(box,700,(n,first)=>{if(first)return;c++;if(c>=chips.length+2){c=-1;r=(r+1)%roles.length;showRole(r);chips.forEach(ch=>ch.classList.remove('on'));return}if(c<chips.length)chips[c].classList.add('on')})});

/* ---------- orbit nodes ---------- */
$$('.orb3').forEach(o=>{const ns=$$('.o-n',o);ns.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/ns.length;n.style.left=(50+42*Math.cos(a))+'%';n.style.top=(50+42*Math.sin(a))+'%'})});
$$('[data-four]').forEach(box=>{const it=$$('.four>div',box);ticker(box,2200,n=>it.forEach((d,i)=>d.classList.toggle('on',i===n%it.length)))});

/* ---------- background video: play only when visible and motion is on ---------- */
$$('video[data-bgv]').forEach(v=>{watch(v);setInterval(()=>{const want=live(v);if(want&&v.paused)v.play().catch(()=>{});if(!want&&!v.paused)v.pause()},500)});
})();
/* ===== v2 modules ===== */
(function(){
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)],on=()=>D.documentElement.classList.contains('motion-on');
/* video frame: steps follow the film's own timeline */
$$('[data-vsync]').forEach(box=>{const v=$('video',box),st=$$('.vsteps>div',box);
  const upd=()=>{const t=v.currentTime;st.forEach(s=>{const a=+s.dataset.t0,b=+s.dataset.t1,inn=t>=a&&t<b;s.classList.toggle('on',inn||!on());$('i',s).style.width=inn?((t-a)/(b-a)*100)+'%':'0'})};
  v.addEventListener('timeupdate',upd);upd()});
/* expanding panels: auto-advance until the visitor chooses one */
$$('[data-pan]').forEach(box=>{const bs=$$('.pan>button',box);let auto=true,i=0,vis=false;
  new IntersectionObserver(es=>vis=es[0].isIntersecting,{threshold:.3}).observe(box);
  const set=k=>{i=k;bs.forEach((b,j)=>{b.classList.toggle('on',j===k);b.setAttribute('aria-expanded',String(j===k))})};
  bs.forEach((b,k)=>{b.addEventListener('click',()=>{auto=false;set(k)});b.addEventListener('mouseenter',()=>{auto=false;set(k)});b.addEventListener('focus',()=>{auto=false;set(k)})});
  set(0);setInterval(()=>{if(auto&&vis&&on()&&!D.hidden)set((i+1)%bs.length)},3600)});
/* inline pill videos follow the motion setting */
setInterval(()=>$$('.c-pill video').forEach(v=>{if(on()&&v.paused)v.play().catch(()=>{});if(!on()&&!v.paused)v.pause()}),800);
})();
