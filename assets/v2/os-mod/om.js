/* bluenxt v2 · Work Intelligence OS module pages: hero screen reveal and a gentle highlight loop, in view only */
(function(){
'use strict';
var H=document.documentElement,M=document.getElementById('main');if(!M||!M.classList.contains('om'))return;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var motionOn=function(){return H.dataset.motion!=='off'&&!rm};
var scr=[].slice.call(M.querySelectorAll('[data-om-anim]'));
if(!('IntersectionObserver' in window)||rm){scr.forEach(function(s){s.classList.add('om-on')});return}
scr.forEach(function(s){
 var vis=false,cyc=s.querySelector('[data-om-cycle]'),items=cyc?[].slice.call(cyc.children):[],i=-1,t=null;
 function step(){if(!vis||!motionOn()||document.hidden)return;items.forEach(function(e){e.classList.remove('hot')});i=(i+1)%items.length;items[i].classList.add('hot')}
 new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){s.classList.add('om-on');if(items.length&&!t&&!items.some(function(e){return e.classList.contains('ok')})){t=setInterval(step,2400)}}},{threshold:.25}).observe(s);
});
})();
