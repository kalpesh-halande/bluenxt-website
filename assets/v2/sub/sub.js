/* bluenxt v2 · shared detail-page behaviour (reveal, in-view loops, hero orbit, film) */
(function(){
'use strict';
var H=document.documentElement,M=document.getElementById('main');if(!M||!M.classList.contains('sb'))return;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var motionOn=function(){return H.dataset.motion!=='off'&&!rm};
var hasIO='IntersectionObserver' in window;
if(hasIO&&!rm)H.classList.add('sb-anim');
function each(sel,fn){Array.prototype.forEach.call(M.querySelectorAll(sel),fn)}
if(hasIO){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('sb-in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 each('[data-sb-reveal]',function(el){io.observe(el)});
 var seen=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('sb-seen');seen.unobserve(e.target)}})},{threshold:.3});
 each('.sb-vis',function(el){seen.observe(el)});
 var pl=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('sb-play',e.isIntersecting)})},{threshold:0});
 each('.sb-sec,.sb-hero',function(el){pl.observe(el)});
}else{each('.sb-vis',function(el){el.classList.add('sb-seen')})}
/* hero orbit: highlight the steps in turn while the hero is on screen */
var hero=M.querySelector('.sb-hero'),nodes=hero?hero.querySelectorAll('.sb-node'):[],ni=0;
if(nodes.length){nodes[0].classList.add('on');setInterval(function(){if(!motionOn()||document.hidden||!hero.classList.contains('sb-play'))return;nodes[ni].classList.remove('on');ni=(ni+1)%nodes.length;nodes[ni].classList.add('on')},2200)}
/* films: muted, play in view, pause off screen; vertical cut on phones */
each('.sb-frame',function(fr){
 var v=fr.querySelector('video'),b=fr.querySelector('.sb-fbtn');if(!v)return;
 var phone=window.matchMedia&&matchMedia('(max-width:760px)').matches;
 var src=phone?v.getAttribute('data-v'):v.getAttribute('data-h'),po=phone?v.getAttribute('data-vp'):v.getAttribute('data-hp');
 if(po)v.setAttribute('poster',po);
 v.muted=true;v.setAttribute('muted','');v.playsInline=true;
 var loaded=false,user=null,inView=false;
 function load(){if(!loaded&&src){v.src=src;loaded=true}}
 function label(){if(b)b.innerHTML=v.paused?'<span aria-hidden="true">▶</span> Play film':'<span aria-hidden="true">❚❚</span> Pause film'}
 function sync(){if(inView&&user!==false&&(user===true||motionOn())&&!document.hidden){load();var p=v.play();if(p&&p.catch)p.catch(function(){})}else if(!v.paused)v.pause()}
 v.addEventListener('play',label);v.addEventListener('pause',label);
 if(b)b.addEventListener('click',function(){load();if(v.paused){user=true;var p=v.play();if(p&&p.catch)p.catch(function(){})}else{user=false;v.pause()}});
 if(hasIO)new IntersectionObserver(function(es){inView=es[0].isIntersecting&&es[0].intersectionRatio>.35;sync()},{threshold:[0,.35,.6]}).observe(fr);
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['data-motion']});
 label();
});
})();
