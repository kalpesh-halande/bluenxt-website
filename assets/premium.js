/* bluenxt premium design layer: decorative backgrounds, reveal motion and hover polish.
   Adds only aria-hidden decorative nodes and CSS classes; never edits content. */
(function(){
  'use strict';
  var doc=document,root=doc.documentElement;
  var mqReduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  function motionOK(){return !mqReduce.matches&&!root.classList.contains('motion-off');}

  /* ---------- colour helpers ---------- */
  function rgba(c){var m=c&&c.match(/rgba?\(([^)]+)\)/);if(!m)return null;var v=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return{r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1};}
  function lum(c){return (0.2126*c.r+0.7152*c.g+0.0722*c.b)/255;}
  function surfaceTone(el){
    for(var n=el;n&&n.nodeType===1;n=n.parentElement){
      var c=rgba(getComputedStyle(n).backgroundColor);
      if(c&&c.a>0.5)return lum(c)<0.45?'dark':'light';
    }
    return 'dark';
  }
  function deco(parts){
    var d=doc.createElement('div');d.className='px-deco';d.setAttribute('aria-hidden','true');
    parts.forEach(function(p){var e=doc.createElement(p==='canvas'?'canvas':'i');e.className=p==='canvas'?'px-rb-canvas':p;d.appendChild(e);});
    return d;
  }
  function hasFixedInside(sec){
    var all=sec.querySelectorAll('*');
    for(var i=0;i<all.length;i++){if(getComputedStyle(all[i]).position==='fixed')return true;}
    return false;
  }

  /* ---------- section backgrounds ---------- */
  /* Reference rhythm: dark sections alternate photo-with-overlay and patterned navy;
     light sections alternate clean white, dotted, and a soft grey band with a faint photo. */
  var IMG='assets/img/';
  var DARK_IMG=['home-golden-horizon','u-dataflow','u-night-team','u-lobby','platform-hero','tc-area-strategy'];
  var LIGHT_IMG=['u-towers','planning-hall','u-dataflow'];
  var HOME={  /* homepage: curated per section */
    'enterprise':{parts:[]},
    'home-story':{tint:1,parts:['px-dots']},
    'golden-era':{img:'home-golden-horizon',op:.3,parts:['px-grid','px-grain','px-beam']},
    'capabilities':{parts:['px-grid']},
    'delivery':{img:'u-dataflow',side:1,op:.42,parts:['px-grain','px-beam']},
    'experience':{tint:1,img:'u-towers',op:.1,parts:['px-dots']},
    'home-proof':{img:'u-night-team',op:.16,parts:['px-grain','px-grid','px-beam']},
    'resources':{parts:['px-mesh']}
  };
  function plan(sec,tone,di,li){
    if(HOME[sec.id])return HOME[sec.id];
    if(tone==='dark')return di%2===0?{img:DARK_IMG[(di/2)%DARK_IMG.length],op:.22,side:di%4===2,parts:['px-grain','px-beam']}
                                   :{parts:['px-grain','px-grid','px-blob b1','px-beam']};
    return [{parts:['px-mesh']},{parts:['px-dots']},{tint:1,img:LIGHT_IMG[Math.floor(li/3)%LIGHT_IMG.length],op:.09,parts:['px-grid']}][li%3];
  }
  function addPhoto(d,p,tone){
    var ph=doc.createElement('i');ph.className='px-photo'+(p.side?' px-side':'');
    ph.style.backgroundImage='url("'+IMG+p.img+'.webp")';ph.style.opacity=p.op;
    var veil=doc.createElement('i');veil.className='px-veil';
    d.insertBefore(veil,d.firstChild);d.insertBefore(ph,d.firstChild);
  }
  function decorateSections(){
    var secs=[].slice.call(doc.querySelectorAll('main section'));
    var di=0,li=0;
    secs.forEach(function(sec){
      if(sec.parentElement.closest('main section'))return;          /* top-level sections only */
      if(sec.querySelector(':scope > .px-deco'))return;
      var cs=getComputedStyle(sec);
      var tone=surfaceTone(sec);
      sec.classList.add('px-sec',tone==='dark'?'px-dark':'px-light');
      if(cs.position==='static')sec.classList.add('px-pos');
      var hasImg=/url\(/.test(cs.backgroundImage)||sec.querySelector(':scope > video, :scope > img, :scope > picture');
      var isHero=sec===secs[0];
      var p;
      if(sec.id==='reboot')p={parts:['px-rb-aurora','px-rb-floor','canvas','px-rb-scan','px-grain','px-beam']};
      else if(isHero||hasImg)p={parts:['px-grain']};
      else if(tone==='dark')p=plan(sec,tone,di++,li);
      else p=plan(sec,tone,di,li++);
      if(hasFixedInside(sec)){sec.classList.remove('px-sec');return;}  /* never trap fixed overlays */
      var d=deco(p.parts);
      if(p.img)addPhoto(d,p,tone);
      if(p.tint)sec.classList.add('px-tint');
      sec.insertBefore(d,sec.firstChild);
    });
    var f=doc.querySelector('.site-footer');
    if(f&&!f.querySelector(':scope > .px-deco')){f.classList.add('px-dark');f.insertBefore(deco(['px-grain','px-beam','px-blob b1']),f.firstChild);}
  }

  /* ---------- typography tags ---------- */
  function tagType(){
    doc.querySelectorAll('main section :is(h1,h2), main h1').forEach(function(h){
      var hc=getComputedStyle(h).color;
      h.querySelectorAll(':scope > :is(em,b,strong,span)').forEach(function(s){
        var c=getComputedStyle(s);
        if(c.color!==hc&&c.backgroundImage==='none'&&c.webkitTextFillColor!=='rgba(0, 0, 0, 0)')s.classList.add('px-accent');
      });
      /* accent second line glued to the first without a space ("expertise.<em>A…") → own line */
      h.querySelectorAll(':scope > :is(em,b,span)').forEach(function(s){
        var p=s.previousSibling;
        if(p&&p.nodeType===3&&/\S$/.test(p.textContent)&&getComputedStyle(s).display==='inline')s.classList.add('px-line');
      });
      /* short label right above a section headline → pill */
      var k=h.previousElementSibling;
      if(h.tagName==='H2'&&k&&/^(P|SPAN|DIV)$/.test(k.tagName)&&!k.children.length){
        var t=k.textContent.trim();
        var kcs=getComputedStyle(k);
        if(t&&t.length<=48&&kcs.position==='static'){k.classList.add('px-kick');if(kcs.textAlign==='center')k.classList.add('px-kick-c');}
      }
    });
  }

  /* ---------- fonts: DM Sans body, mono index numbers ---------- */
  var MONO=/^(0\d(\s*\/\s*\d{2})?|Capability 0?\d{1,2}|\d\.\d)$/;
  function tagFonts(){
    /* headlines: Manrope must beat page-level ID rules, so set it inline with priority */
    doc.querySelectorAll('main :is(h1,h2,h3,h4), main :is(h1,h2,h3,h4) *, dialog :is(h2,h3)').forEach(function(h){
      if(h.closest('svg')||h.classList.contains('px-mono'))return;
      if(/Outfit/i.test(getComputedStyle(h).fontFamily))return;           /* keep deliberate display faces */
      h.style.setProperty('font-family','Manrope, Inter, system-ui, sans-serif','important');
    });
    doc.querySelectorAll('body *').forEach(function(el){
      if(/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IMG|VIDEO|SOURCE|CANVAS|BR)$/.test(el.tagName))return;
      if(el.closest('svg,h1,h2,h3,h4,.px-deco'))return;
      var own='';for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3)own+=n.textContent;own=own.trim();
      if(own&&!el.children.length&&MONO.test(own)){el.classList.add('px-mono');return;}
      var ff=getComputedStyle(el).fontFamily;
      if(/^\s*"?(Inter|Poppins)/i.test(ff))el.classList.add('px-f');
    });
  }

  /* ---------- cards, media, buttons ---------- */
  function tagComponents(){
    doc.querySelectorAll('main section').forEach(function(sec){
      sec.querySelectorAll('*').forEach(function(el){
        if(el.closest('.px-deco,[role="img"],svg'))return;
        var cs=getComputedStyle(el);
        if((cs.display==='grid'||cs.display==='flex')&&el.children.length>=2&&el.children.length<=16){
          var kids=[].slice.call(el.children).filter(function(k){var r=k.getBoundingClientRect();return r.height>=120&&r.width>=160&&getComputedStyle(k).position!=='absolute';});
          if(kids.length>=2&&kids.length===el.children.length){
            kids.forEach(function(k){
              if(k.querySelector('.px-card'))return;
              k.classList.add('px-card');
              var kc=getComputedStyle(k);
              if(kc.borderTopWidth!=='0px'||kc.boxShadow!=='none'||(rgba(kc.backgroundColor)||{a:0}).a>0)k.classList.add('px-boxed');
            });
          }
        }
      });
    });
    doc.querySelectorAll('main img').forEach(function(img){
      var p=img.parentElement;if(!p||img.closest('.px-deco'))return;
      var o=getComputedStyle(p);
      if((o.overflow==='hidden'||o.overflow==='clip')&&img.getBoundingClientRect().width>=200){img.classList.add('px-zoom');p.classList.add('px-media');}
    });
    doc.querySelectorAll('main a, main button, .site-header .nav-request, dialog .button, dialog .btn').forEach(function(b){
      var cs=getComputedStyle(b);
      if(cs.display.indexOf('inline-flex')<0&&cs.display.indexOf('flex')<0&&cs.display!=='inline-block')return;
      var padded=parseFloat(cs.paddingLeft)>=12&&parseFloat(cs.borderTopLeftRadius)>=6;
      if(!padded||b.closest('.px-card')&&b.getBoundingClientRect().height>70)return;
      b.classList.add('px-btn');
      var bg=rgba(cs.backgroundColor);
      if(cs.backgroundImage.indexOf('gradient')>-1||(bg&&bg.a>0.8&&bg.b>bg.r+60))b.classList.add('px-solid');
    });
  }

  /* ---------- header beam + scroll progress ---------- */
  function chrome(){
    var h=doc.querySelector('.site-header');
    if(h&&!h.querySelector('.px-hbeam')){var i=doc.createElement('i');i.className='px-hbeam';i.setAttribute('aria-hidden','true');h.appendChild(i);}
    if(!doc.querySelector('.px-progress, .reading-progress')){
      var p=doc.createElement('div');p.className='px-progress';p.setAttribute('aria-hidden','true');doc.body.appendChild(p);
      var ticking=false;
      var upd=function(){ticking=false;var max=root.scrollHeight-innerHeight;p.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';};
      addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(upd);}},{passive:true});
      upd();
    }
  }

  /* ---------- mobile slide-in drawer (reuses the existing menu toggle) ---------- */
  function drawer(){
    var h=doc.querySelector('.site-header'),nav=h&&h.querySelector('nav'),btn=h&&h.querySelector('.menu-button');
    if(!nav||!btn||nav.querySelector('.px-dhead'))return;
    var head=doc.createElement('div');head.className='px-dhead';
    var logo=h.querySelector('.brand img');
    if(logo){var l=logo.cloneNode(true);l.alt='';l.setAttribute('aria-hidden','true');l.removeAttribute('id');head.appendChild(l);}
    var x=doc.createElement('button');x.type='button';x.className='px-dclose';x.setAttribute('aria-label','Close menu');x.innerHTML='<span aria-hidden="true">&times;</span>';
    x.addEventListener('click',function(){if(h.classList.contains('open'))btn.click();});
    head.appendChild(x);nav.insertBefore(head,nav.firstChild);
    var cta=h.querySelector('.nav-request');
    if(cta){var foot=doc.createElement('div');foot.className='px-dfoot';var c=cta.cloneNode(true);c.removeAttribute('id');
      [].slice.call(c.attributes).forEach(function(a){if(/^data-/.test(a.name))c.removeAttribute(a.name);});
      c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(h.classList.contains('open'))btn.click();setTimeout(function(){cta.click();},30);});
      foot.appendChild(c);nav.appendChild(foot);}
    var scrim=doc.createElement('div');scrim.className='px-scrim';scrim.setAttribute('aria-hidden','true');doc.body.appendChild(scrim);
    scrim.addEventListener('click',function(){if(h.classList.contains('open'))btn.click();});
    var mq=window.matchMedia('(max-width:1240px)');
    var sync=function(){var o=h.classList.contains('open')&&mq.matches;root.classList.toggle('px-lock',o);scrim.classList.toggle('on',o);
      if(o)setTimeout(function(){try{x.focus({preventScroll:true});}catch(e){}},60);};
    new MutationObserver(sync).observe(h,{attributes:true,attributeFilter:['class']});
  }

  /* ---------- scroll reveal (Web Animations: fills backwards only, so the page's own styles win afterwards) ---------- */
  function reveal(){
    if(!motionOK()||!('IntersectionObserver' in window)||!Element.prototype.animate)return;
    var vh=innerHeight;
    doc.querySelectorAll('main section.px-sec').forEach(function(sec){
      if(sec.getBoundingClientRect().top<vh*0.9)return;                 /* already on screen: leave alone */
      var items=[];
      var h=sec.querySelector('h2');
      if(h){
        if(h.previousElementSibling&&h.previousElementSibling.classList.contains('px-kick'))items.push([h.previousElementSibling,0]);
        items.push([h,1]);
        var lead=h.nextElementSibling;if(lead&&lead.tagName==='P')items.push([lead,2]);
      }
      var cards=sec.querySelectorAll('.px-card');var n=0;
      cards.forEach(function(c){if(n<12&&!c.parentElement.closest('.px-card'))items.push([c,3+n++]);});
      if(!items.length)return;
      var anims=items.map(function(it){
        var a=it[0].animate([{opacity:0,translate:'0 28px'}],{duration:900,delay:it[1]*80,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
        a.pause();return a;
      });
      var io=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){anims.forEach(function(a){a.play();});io.disconnect();}});
      },{rootMargin:'0px 0px -12% 0px'});
      io.observe(sec);
    });
  }

  /* ---------- Time to Reboot particle network ---------- */
  function rebootParticles(){
    var sec=doc.getElementById('reboot');var cv=sec&&sec.querySelector('.px-rb-canvas');
    if(!cv)return;
    var ctx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(1.5,window.devicePixelRatio||1),pts=[],raf=0,vis=false;
    function size(){var r=sec.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(70,Math.max(28,W*H/22000)));pts=[];
      for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.4+.5});}
    function frame(){
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
        for(var j=i+1;j<pts.length;j++){var q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;
          if(d<17000){ctx.strokeStyle='rgba(110,190,255,'+(0.16*(1-d/17000))+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}
        ctx.fillStyle='rgba(150,225,255,.75)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}
      raf=requestAnimationFrame(frame);
    }
    function run(){cancelAnimationFrame(raf);if(vis&&motionOK())raf=requestAnimationFrame(frame);else if(!motionOK())frame1();}
    function frame1(){cancelAnimationFrame(raf);ctx.clearRect(0,0,W,H);pts.forEach(function(p){ctx.fillStyle='rgba(150,225,255,.6)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();});}
    size();
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;run();}).observe(sec);
    var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){size();run();},200);});
    new MutationObserver(run).observe(root,{attributes:true,attributeFilter:['class']});
    if(mqReduce.addEventListener)mqReduce.addEventListener('change',run);
  }

  function init(){
    try{decorateSections();}catch(e){}
    try{tagType();}catch(e){}
    try{tagFonts();}catch(e){}
    try{tagComponents();}catch(e){}
    try{chrome();}catch(e){}
    try{drawer();}catch(e){}
    try{reveal();}catch(e){}
    try{rebootParticles();}catch(e){}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init);else init();
})();
