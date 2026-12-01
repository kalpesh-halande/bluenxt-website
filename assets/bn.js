/* BlueNxt site runtime — navigation, motion system, reels, tabs, scroll stages,
   screens, film, dialogs, enquiry + newsletter forms, resources hub. */
(function(){
const doc=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
doc.classList.remove('no-js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stored=null;try{stored=localStorage.getItem('bn-motion')}catch(e){}
let motionOn=stored?stored==='on':!reduce;
const motionListeners=[];
function applyMotion(){doc.classList.toggle('motion-off',!motionOn);doc.classList.toggle('motion-on',motionOn);$$('[data-motion-toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(!motionOn));b.setAttribute('aria-label',motionOn?'Pause motion and video':'Play motion and video');b.title=motionOn?'Pause motion':'Play motion'});motionListeners.forEach(f=>f(motionOn))}
window.bnMotion={on:()=>motionOn,listen:f=>motionListeners.push(f)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-motion-toggle]');if(!b)return;motionOn=!motionOn;try{localStorage.setItem('bn-motion',motionOn?'on':'off')}catch(err){}applyMotion()});

/* ---------- header ---------- */
const hdr=$('.hdr'),bar=$('.progress'),menu=$('.menu-btn');
function onScroll(){const y=scrollY;if(hdr)hdr.classList.toggle('solid',y>40||document.body.classList.contains('solid-hdr'));if(bar){const h=doc.scrollHeight-innerHeight;bar.style.width=(h>0?y/h*100:0)+'%'}}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if(menu){menu.addEventListener('click',()=>{const o=!hdr.classList.contains('open');hdr.classList.toggle('open',o);menu.setAttribute('aria-expanded',String(o));menu.setAttribute('aria-label',o?'Close navigation':'Open navigation')});$$('.nav a').forEach(a=>a.addEventListener('click',()=>{hdr.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}
addEventListener('keydown',e=>{if(e.key==='Escape'&&hdr&&hdr.classList.contains('open')){hdr.classList.remove('open');menu&&menu.setAttribute('aria-expanded','false')}});

/* ---------- reveal ---------- */
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'}):null;
$$('[data-reveal]').forEach(el=>io?io.observe(el):el.classList.add('in'));

/* ---------- visibility helper ---------- */
function watch(el,cb,th=.25){if(!('IntersectionObserver' in window)){cb(true);return}new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting)),{threshold:th}).observe(el)}

/* ---------- background / autoplay videos ---------- */
$$('video[data-autoplay]').forEach(v=>{v.muted=true;v.playsInline=true;let vis=false;
  const sync=()=>{if(motionOn&&vis&&!document.hidden){const p=v.play();p&&p.catch(()=>{})}else v.pause()};
  watch(v,s=>{vis=s;sync()},.05);motionListeners.push(sync);document.addEventListener('visibilitychange',sync)});

/* ---------- film (feature video with controls) ---------- */
$$('[data-film]').forEach(f=>{const v=$('video',f),pb=$('[data-film-play]',f),mb=$('[data-film-sound]',f),bar=$('.film-time i',f);let user=false,vis=false;
  const label=()=>{pb.querySelector('span').textContent=v.paused?'Play film':'Pause film';pb.setAttribute('aria-label',v.paused?'Play the BlueNxt film':'Pause the BlueNxt film');pb.classList.toggle('is-paused',v.paused)};
  pb.addEventListener('click',()=>{user=true;if(v.paused){v.play().catch(()=>{})}else v.pause()});
  mb.addEventListener('click',()=>{v.muted=!v.muted;mb.querySelector('span').textContent=v.muted?'Sound off':'Sound on';mb.setAttribute('aria-pressed',String(!v.muted));if(!v.muted&&v.paused)v.play().catch(()=>{})});
  v.addEventListener('play',label);v.addEventListener('pause',label);v.addEventListener('timeupdate',()=>{bar.style.width=(v.currentTime/(v.duration||1)*100)+'%'});
  const auto=()=>{if(user)return;if(motionOn&&vis)v.play().catch(()=>{});else v.pause()};
  watch(f,s=>{vis=s;if(!s&&!v.paused&&!v.muted){v.pause()}auto()},.35);motionListeners.push(on=>{if(!on)v.pause();else auto()});label()});

/* ---------- reels (auto-changing image + content) ---------- */
$$('[data-reel]').forEach(reel=>{const slides=$$('.reel-slide',reel),tabs=$$('.reel-tab',reel),pause=$('.reel-pause',reel),dur=+reel.dataset.reel||7000;let i=0,t=null,vis=false,userPaused=false,hover=false;
  reel.style.setProperty('--dur',dur+'ms');
  function show(n){i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle('on',k===i);s.setAttribute('aria-hidden',String(k!==i))});tabs.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1;const bar=b.querySelector('i');if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}});schedule()}
  function running(){return motionOn&&vis&&!userPaused&&!hover&&!document.hidden}
  function schedule(){clearTimeout(t);reel.classList.toggle('paused',!running());if(running())t=setTimeout(()=>show(i+1),dur)}
  tabs.forEach((b,k)=>{b.addEventListener('click',()=>show(k));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();show(i+1);tabs[i].focus()}if(e.key==='ArrowLeft'){e.preventDefault();show(i-1);tabs[i].focus()}})});
  pause&&pause.addEventListener('click',()=>{userPaused=!userPaused;pause.setAttribute('aria-label',userPaused?'Play slideshow':'Pause slideshow');schedule()});
  reel.addEventListener('mouseenter',()=>{hover=true;schedule()});reel.addEventListener('mouseleave',()=>{hover=false;schedule()});
  reel.addEventListener('focusin',()=>{hover=true;schedule()});reel.addEventListener('focusout',()=>{hover=false;schedule()});
  watch(reel,s=>{vis=s;schedule()},.3);motionListeners.push(schedule);document.addEventListener('visibilitychange',schedule);show(0)});

/* ---------- tabs ---------- */
$$('[data-tabs]').forEach(box=>{const tabs=$$('[role=tab]',box).filter(t=>t.closest('[data-tabs]')===box);const auto=+box.dataset.auto||0;let t=null,touched=false,vis=false;
  function sel(tab,focus){tabs.forEach(x=>{const on=x===tab;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p){p.hidden=!on;if(on){p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}}});if(focus)tab.focus();box.dispatchEvent(new CustomEvent('tabchange',{detail:{index:tabs.indexOf(tab)}}));loop()}
  function loop(){clearTimeout(t);if(auto&&!touched&&motionOn&&vis)t=setTimeout(()=>{const k=tabs.findIndex(x=>x.getAttribute('aria-selected')==='true');sel(tabs[(k+1)%tabs.length])},auto)}
  tabs.forEach((tab,k)=>{tab.addEventListener('click',()=>{touched=true;sel(tab)});tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(k+1)%tabs.length;if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(k-1+tabs.length)%tabs.length;if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();touched=true;sel(tabs[n],true)}})});
  box.addEventListener('pointerenter',()=>{clearTimeout(t)});box.addEventListener('pointerleave',loop);
  if(auto){watch(box,s=>{vis=s;loop()},.3);motionListeners.push(loop)}});

/* ---------- scroll stages ---------- */
const scenes=$$('[data-scene]');
function sceneMode(){const off=!motionOn||innerWidth<760;doc.classList.toggle('no-scene',off);scenes.forEach(s=>{if(off){$$('[data-step-i],[data-step-upto]',s).forEach(x=>x.classList.add('on'));s.style.setProperty('--p',1)}});return off}
let sceneOff=sceneMode();motionListeners.push(()=>{sceneOff=sceneMode();tick()});addEventListener('resize',()=>{sceneOff=sceneMode();tick()});
function tick(){if(sceneOff)return;scenes.forEach(s=>{const r=s.getBoundingClientRect(),total=r.height-innerHeight;const p=Math.min(1,Math.max(0,-r.top/Math.max(1,total)));s.style.setProperty('--p',p.toFixed(4));const n=+s.dataset.scene||1;const k=Math.min(n-1,Math.floor(p*n*0.9999));if(s.dataset.step!==String(k)){s.dataset.step=k;$$('[data-step-i]',s).forEach(x=>x.classList.toggle('on',+x.dataset.stepI===k));$$('[data-step-upto]',s).forEach(x=>x.classList.toggle('on',+x.dataset.stepUpto<=k));s.dispatchEvent(new CustomEvent('step',{detail:{index:k}}))}
  $$('.stage-meter i',s).forEach((m,j)=>m.style.setProperty('--f',Math.min(1,Math.max(0,p*n-j))))})}
if(scenes.length){addEventListener('scroll',()=>requestAnimationFrame(tick),{passive:true});tick()}
$$('[data-scene-jump]').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('[data-scene]');if(!s||sceneOff)return;const n=+s.dataset.scene,k=+b.dataset.sceneJump;const top=s.getBoundingClientRect().top+scrollY;scrollTo({top:top+(s.offsetHeight-innerHeight)*((k+.5)/n),behavior:'smooth'})}));

/* ---------- counters ---------- */
$$('[data-count]').forEach(el=>{const raw=el.textContent.trim(),m=raw.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);if(!m)return;const goal=+m[2].replace(/,/g,''),comma=m[2].includes(',');
  let done=false;watch(el,s=>{if(!s||done||!motionOn)return;done=true;let st;const f=n=>{st=st||n;const k=Math.min(1,(n-st)/1400),v=Math.round(goal*(1-Math.pow(1-k,3)));el.textContent=m[1]+(comma?v.toLocaleString('en-US'):v)+m[3];if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},.4)});

/* ---------- workflow cycles ---------- */
$$('[data-cycle]').forEach(box=>{const steps=$$('[data-cycle-step]',box),ms=+box.dataset.cycle||1800;let i=0,t=null,vis=false;
  function paint(){steps.forEach((s,k)=>{s.classList.toggle('on',k===i);s.classList.toggle('done',k<i)});box.dataset.at=i}
  function loop(){clearTimeout(t);if(motionOn&&vis)t=setTimeout(()=>{i=(i+1)%steps.length;paint();loop()},i===steps.length-1?ms*1.8:ms)}
  steps.forEach((s,k)=>s.addEventListener('click',()=>{i=k;paint();loop()}));
  watch(box,s=>{vis=s;loop()},.3);motionListeners.push(on=>{if(!on){i=steps.length-1;paint()}loop()});paint()});

/* ---------- neural canvas ---------- */
$$('canvas.neural').forEach(c=>{const ctx=c.getContext('2d');if(!ctx)return;let W,H,pts=[],raf=0,vis=true;const dpr=Math.min(2,devicePixelRatio||1);
  function size(){W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const n=Math.round(Math.min(90,W*H/16000));pts=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:Math.random()*1.4+.4}))}
  function draw(){ctx.clearRect(0,0,W,H);for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
    for(let i=0;i<pts.length;i++){const a=pts[i];for(let j=i+1;j<pts.length;j++){const b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<17000){ctx.strokeStyle='rgba(90,170,255,'+(0.16*(1-d/17000))+')';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
      ctx.fillStyle='rgba(127,220,255,.75)';ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.283);ctx.fill()}}
  function loop(){draw();raf=motionOn&&vis&&!document.hidden?requestAnimationFrame(loop):0}
  function start(){if(!raf&&motionOn&&vis)loop();else if(!motionOn){cancelAnimationFrame(raf);raf=0;draw()}}
  size();draw();addEventListener('resize',()=>{size();draw()});watch(c,s=>{vis=s;start()},0);motionListeners.push(start);document.addEventListener('visibilitychange',start)});

/* ---------- dialogs ---------- */
function bindDialog(d){if(!d||d.dataset.bound)return;d.dataset.bound=1;d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});$$('[data-close]',d).forEach(b=>b.addEventListener('click',()=>d.close()))}
$$('dialog.dlg').forEach(bindDialog);
document.addEventListener('click',e=>{const b=e.target.closest('[data-dialog]');if(!b)return;e.preventDefault();const d=document.getElementById(b.dataset.dialog);if(d){bindDialog(d);d.showModal()}});

/* ---------- enquiry form ---------- */
const BN_TO='connect@bluenxt.com',BN_EP='https://formsubmit.co/ajax/connect@bluenxt.com';
const dialog=$('#contact'),form=$('#enquiry-form'),statusEl=$('#enquiry-status');let mode='enquiry',reqId=(crypto.randomUUID?crypto.randomUUID():String(Date.now()));
function setMode(m){mode=m;$$('[data-enquiry-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.enquiryMode===m)));const f=$('#call-fields');if(f){f.hidden=m!=='call';f.disabled=m!=='call'}const s=$('#enquiry-submit');if(s)s.textContent=m==='call'?'Request call booking':'Submit enquiry';const t=$('#contact-title');if(t)t.textContent=m==='call'?'Book a conversation.':'Start a conversation.'}
function openEnquiry(m='enquiry',interest,message){if(!dialog)return;setMode(m);if(interest&&form&&!form.elements.interest.value)form.elements.interest.value=interest;if(message&&form&&!form.elements.message.value)form.elements.message.value=message;dialog.showModal()}
window.openEnquiry=openEnquiry;
document.addEventListener('click',e=>{const b=e.target.closest('[data-contact]');if(!b)return;e.preventDefault();openEnquiry(b.dataset.mode||'enquiry',b.dataset.interest,b.dataset.message)});
$$('[data-enquiry-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.enquiryMode)));
async function submitRecord(payload){const ref='BN-'+Date.now().toString(36).toUpperCase().slice(-6);const data=Object.assign({},payload,{reference:ref,page:document.title,url:location.href,_subject:'bluenxt website: '+(payload.kind==='newsletter'?'newsletter sign-up':((payload.interest||'enquiry')+' · '+ref)),_template:'table',_captcha:'false'});const r=await fetch(BN_EP,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});let j={};try{j=await r.json()}catch(e){}if(!r.ok||String(j.success)!=='true')throw Error('send-failed');return{reference:ref}}
function bnMailto(v,kind){const lines=Object.entries(v).filter(([k,x])=>x&&!/^_/.test(k)).map(([k,x])=>k+': '+x);location.href='mailto:'+BN_TO+'?subject='+encodeURIComponent('bluenxt website: '+(v.interest||kind||'enquiry'))+'&body='+encodeURIComponent(lines.join('\n'))}
if(form){const now=new Date(),iso=new Date(now.getTime()-now.getTimezoneOffset()*6e4).toISOString().slice(0,10);form.elements.preferredDate.min=iso;try{const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;if([...form.elements.timezone.options].some(o=>o.value===tz))form.elements.timezone.value=tz}catch(e){}
  form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const vals=Object.fromEntries(new FormData(form)),btn=$('#enquiry-submit');btn.disabled=true;btn.textContent='Submitting…';statusEl.textContent='';statusEl.classList.remove('error');
    try{const res=await submitRecord({...vals,kind:mode,id:reqId});statusEl.textContent=(mode==='call'?'Your call request has been received. The time is subject to confirmation.':'Thank you. Your enquiry has reached bluenxt at '+BN_TO+'. We will be in touch shortly.')+' Reference: '+res.reference;form.reset();reqId=(crypto.randomUUID?crypto.randomUUID():String(Date.now()))}
    catch(err){bnMailto(vals,mode);statusEl.textContent='We could not send it automatically, so your email app has opened with your request to '+BN_TO+'. Please press send.';statusEl.classList.add('error')}
    finally{btn.disabled=false;btn.textContent=mode==='call'?'Request call booking':'Submit enquiry'}})}
const nl=$('#newsletter-form');if(nl)nl.addEventListener('submit',async e=>{e.preventDefault();if(!nl.reportValidity())return;const b=$('button',nl),out=$('#newsletter-status');b.disabled=true;b.textContent='Submitting…';out.textContent='';out.classList.remove('error');try{await submitRecord({kind:'newsletter',id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),email:nl.elements.email.value,consent:'on'});out.textContent='Your newsletter subscription has been recorded. Thank you.';nl.reset()}catch(err){out.textContent=err.message;out.classList.add('error')}finally{b.disabled=false;b.textContent='Subscribe'}});
if(location.hash==='#enquire')openEnquiry();

/* ---------- resources hub ---------- */
const R=window.blueNxtResources||[];
const cards=$$('[data-resource-category]'),filters=$$('[data-resource-filter]');
filters.forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.resourceFilter;let n=0;cards.forEach(k=>{const m=c==='all'||k.dataset.resourceCategory===c;k.hidden=!m;if(m)n++});filters.forEach(x=>x.setAttribute('aria-selected',String(x===b)));const st=$('#resource-filter-status');if(st)st.textContent=n+' resource'+(n===1?'':'s')+' shown'}));
const rd=$('#resource-dialog');let active=null;
function openResource(id){const r=R.find(v=>v.id===id);if(!r||!rd)return;active=r;$('#resource-reader-category').textContent=r.badge;$('#resource-reader-title').textContent=r.title;$('#resource-reader-summary').textContent=r.summary;$('#resource-reader-byline').textContent=r.byline;const img=$('#resource-reader-photo');if(img){img.src=(window.bnAssets||'assets/')+'img/res-'+(r.image+1)+'.webp';img.alt=r.alt}const c=$('#resource-reader-content');c.replaceChildren();r.sections.forEach(s=>{const sec=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=s.title;p.textContent=s.text;sec.append(h,p);c.append(sec)});if(!rd.open)rd.showModal();rd.scrollTop=0;try{const u=new URL(location.href);u.searchParams.set('article',r.id);history.replaceState(null,'',u)}catch(e){}}
window.openResource=openResource;
$$('[data-resource]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openResource(a.dataset.resource)}));
if(rd){rd.addEventListener('close',()=>{try{const u=new URL(location.href);u.searchParams.delete('article');history.replaceState(null,'',u)}catch(e){}});const disc=$('#resource-discuss');disc&&disc.addEventListener('click',()=>{if(!active)return;rd.close();openEnquiry('enquiry',active.interest,'I would like to discuss '+active.title+'. ')})}
const qa=new URLSearchParams(location.search).get('article');if(qa)openResource(qa);

applyMotion();
})();
