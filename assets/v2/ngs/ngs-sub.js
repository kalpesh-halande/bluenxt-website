/* bluenxt v2 · Next Gen Services detail pages (Dec 2026) */
(function(){
 var H=document.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)');
 function on(){return H.dataset.motion!=='off'&&!RM.matches}
 var M=document.getElementById('main');if(!M)return;
 function each(l,f){[].forEach.call(l,f)}
 /* undo the shared dark-theme text toner (bn-system.js) inside these partly light sections */
 function untone(){each(document.querySelectorAll('#main [id^="ngs-"] *,#main #start *'),function(e){var st=e.style;if(st.color)st.removeProperty('color');if(st.fontWeight)st.removeProperty('font-weight');if(st.fontSize)st.removeProperty('font-size');if(st.letterSpacing)st.removeProperty('letter-spacing');if(st.textTransform)st.removeProperty('text-transform')})}
 untone();addEventListener('load',function(){setTimeout(untone,450);setTimeout(untone,1500)});
 var IO='IntersectionObserver' in window;
 /* reveal on scroll */
 var rv=M.querySelectorAll('.ngs-head,.ngs-def,.ngs-share,.ngs-steps,.ngs-steps>li,.ngs-oc>li,.ngs-pa,.ngs-mid,.ngs-gov,.ngs-gc,.ngs-people,.ngs-faq details,.ngs-film-f,.ngs-frame,.ngs-chips>li,.ngs-org,.ngs-mf,#start .ngs-close-in');
 each(M.querySelectorAll('.ngs-steps>li,.ngs-oc>li,.ngs-gc,.ngs-faq details,.ngs-chips>li'),function(e){e.style.setProperty('--d',[].indexOf.call(e.parentNode.children,e))});
 if(IO&&on()){H.classList.add('ngs-anim');each(rv,function(e){e.classList.add('ngs-rv')});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  each(rv,function(e){io.observe(e)});
 }else each(rv,function(e){e.classList.add('in')});
 /* a loop that runs only while its host is in view and motion is on */
 function loop(host,ms,step,still){var t=0,seen=false,dead=false;function sync(){clearInterval(t);t=0;if(dead)return;if(!on()){still&&still();return}if(seen&&!document.hidden)t=setInterval(step,ms)}
  if(IO)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;sync()},{threshold:.25}).observe(host);else seen=true;
  document.addEventListener('visibilitychange',sync);new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['data-motion']});RM.addEventListener&&RM.addEventListener('change',sync);sync();
  return{stop:function(){dead=true;clearInterval(t)}}}
 /* steps: a soft highlight walks through the four steps */
 each(M.querySelectorAll('.ngs-steps'),function(ol){var li=ol.children,k=-1;loop(ol,1800,function(){k=(k+1)%(li.length+1);each(li,function(l,i){l.classList.toggle('on',i===k)})},function(){each(li,function(l){l.classList.remove('on')})})});
 /* governance rhythm dots */
 each(M.querySelectorAll('.ngs-rhythm'),function(r){var d=r.querySelectorAll('i'),k=0;each(d,function(x,i){x.classList.toggle('on',i===0)});loop(r,1500,function(){k=(k+1)%d.length;each(d,function(x,i){x.classList.toggle('on',i===k)})})});
 /* pilot -> running track in the problem/answer card */
 var tr=M.querySelector('.ngs-track');
 if(tr){var sps=tr.querySelectorAll('span'),ls=tr.querySelectorAll('i'),kk=0;
  function tset(n){each(sps,function(s,i){s.classList.toggle('on',i===n)});each(ls,function(l,i){l.style.setProperty('--f',i<n?1:0)})}
  tset(on()?0:2);loop(tr,1800,function(){kk=(kk+1)%4;tset(Math.min(kk,2))},function(){tset(2)});}
 /* agents work queue */
 var fl=M.querySelector('[data-ngs-flow]');
 if(fl){var ts=fl.querySelectorAll('.ngs-tasks li'),ag=fl.querySelectorAll('.ngs-team li'),hu=fl.querySelector('.ngs-human');
  function paint(){var busy={},wait=false;each(ts,function(t){var s=+t.dataset.s;if(s===1)busy[t.dataset.a]=1;if(s===2)wait=true});
   each(ag,function(a){a.classList.toggle('busy',!!busy[a.dataset.a])});hu&&hu.classList.toggle('ping',wait)}
  paint();
  loop(fl,2600,function(){fl.classList.add('ngs-flow-on');each(ts,function(t){t.dataset.s=(+t.dataset.s+1)%4});paint()},function(){fl.classList.remove('ngs-flow-on')});}
 /* tab sets (GCC modules, medical flow): auto-advance in view until the visitor taps */
 each(M.querySelectorAll('[data-ngs-tabs]'),function(box){
  var tabs=box.querySelectorAll('[role=tab]'),cur=0,lp;
  function sel(i,focus){cur=i;each(tabs,function(t,k){var p=document.getElementById(t.getAttribute('aria-controls'));t.setAttribute('aria-selected',k===i?'true':'false');t.tabIndex=k===i?0:-1;if(p)p.hidden=k!==i});if(focus)tabs[i].focus()}
  each(tabs,function(t,k){t.addEventListener('click',function(){if(lp)lp.stop();sel(k)});t.addEventListener('keydown',function(e){var n=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(cur+1)%tabs.length;if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(cur-1+tabs.length)%tabs.length;if(n!==null){e.preventDefault();if(lp)lp.stop();sel(n,true)}})});
  sel(0);lp=loop(box,+(box.dataset.ngsTabs||4200),function(){sel((cur+1)%tabs.length)});
  var org=box.closest('.ngs-org');if(org&&IO)new IntersectionObserver(function(es){org.classList.toggle('ngs-run',es[0].isIntersecting&&on())}).observe(org);
 });
 /* film: muted, plays in view, pauses off screen; sound only on tap (button shown only if the film has an audio track) */
 each(M.querySelectorAll('[data-ngs-film]'),function(f){
  var v=f.querySelector('video'),b=f.querySelector('.ngs-snd');if(!v)return;
  var mob=matchMedia('(max-width:600px)').matches;
  v.poster=mob?v.dataset.posterV:v.dataset.posterH;v.src=mob?v.dataset.srcV:v.dataset.srcH;
  v.muted=true;v.playsInline=true;var seen=false;
  function hasAudio(){return v.mozHasAudio||(v.webkitAudioDecodedByteCount>0)||(v.audioTracks&&v.audioTracks.length>0)}
  function sync(){if(seen&&on()&&!document.hidden){var p=v.play();p&&p.catch&&p.catch(function(){})}else v.pause()}
  if(IO)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()},{threshold:.35}).observe(f);else seen=true;
  document.addEventListener('visibilitychange',sync);new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['data-motion']});
  v.addEventListener('timeupdate',function(){if(b&&b.hidden&&v.currentTime>1&&hasAudio())b.hidden=false});
  if(b)b.addEventListener('click',function(){v.muted=!v.muted;b.setAttribute('aria-pressed',v.muted?'false':'true');b.lastChild.textContent=v.muted?' Tap for sound':' Sound on';if(v.paused){var p=v.play();p&&p.catch&&p.catch(function(){})}});
  v.addEventListener('click',function(){if(v.paused){var p=v.play();p&&p.catch&&p.catch(function(){})}else v.pause()});
 });
})();
