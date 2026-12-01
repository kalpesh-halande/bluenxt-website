/* bluenxt v2 · auto-advancing tab sets. Add data-autotab="ms" to a role=tablist. */
(function(){
var H=document.documentElement,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)');
function motionOff(){return (RM&&RM.matches)||H.classList.contains('motion-off')||H.getAttribute('data-motion')==='off'}
function vis(el){return el.offsetParent!==null||getComputedStyle(el).position==='fixed'}
[].forEach.call(document.querySelectorAll('[role="tablist"][data-autotab]'),function(list){
  var ms=parseInt(list.getAttribute('data-autotab'),10)||6000,timer=0,inView=false,hover=false,focus=false,zone=list.closest('[data-autotab-zone]')||list.parentNode;
  function tabs(){return [].filter.call(list.querySelectorAll('[role="tab"]'),vis)}
  function cur(t){for(var i=0;i<t.length;i++){if(t[i].getAttribute('aria-selected')==='true'||t[i].classList.contains('on')||t[i].classList.contains('is-active')||t[i].classList.contains('active'))return i}return 0}
  function stop(){clearTimeout(timer);timer=0;list.classList.remove('at-run')}
  function go(){stop();if(!inView||hover||focus||motionOff()||document.hidden)return;
    list.classList.remove('at-run');void list.offsetWidth;list.style.setProperty('--at-ms',ms+'ms');list.classList.add('at-run');
    timer=setTimeout(function(){var t=tabs();if(t.length<2)return;var n=t[(cur(t)+1)%t.length];
      var y=window.scrollY,x=window.scrollX;n.click();if(Math.abs(window.scrollY-y)>2)window.scrollTo(x,y);go()},ms)}
  zone.addEventListener('mouseenter',function(){hover=true;stop()});
  zone.addEventListener('mouseleave',function(){hover=false;go()});
  zone.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible')){focus=true;stop()}});
  zone.addEventListener('focusout',function(){focus=false;go()});
  list.addEventListener('click',function(e){if(e.isTrusted){go()}});
  document.addEventListener('visibilitychange',go);
  new MutationObserver(go).observe(H,{attributes:true,attributeFilter:['class','data-motion']});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){inView=es[0].isIntersecting;go()},{threshold:.5}).observe(list)}else{inView=true;go()}
});
})();
