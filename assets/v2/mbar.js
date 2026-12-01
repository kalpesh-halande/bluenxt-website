/* Phones: hide the contact bar and the motion button while reading (scrolling down); bring them back on scroll up. */
(function(){
  var css='@media(max-width:760px){'+
  '.ck-bar{transition:transform .35s cubic-bezier(.22,1,.36,1)!important}'+
  'body.ck-dn .ck-bar{transform:translateY(140%)!important}'+
  'html body .motion-control{width:44px;height:44px;min-height:44px;padding:0!important;font-size:0!important;border-radius:50%;display:grid;place-items:center;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s}'+
  'html body .motion-control:before{content:"\\2161";font-size:15px;color:#fff;line-height:1}'+
  'html body .motion-control[aria-pressed=true]:before{content:"\\25B6";font-size:12px}'+
  'body.ck-dn .motion-control{transform:translateY(160px);opacity:0;pointer-events:none}'+
  'body:not(.ck-on) .motion-control{bottom:max(12px,env(safe-area-inset-bottom))!important}'+
  '}';
  var st=document.createElement('style');st.id='mbar-css';st.textContent=css;document.head.appendChild(st);
  var last=window.scrollY||0,acc=0,mq=window.matchMedia('(max-width:760px)');
  function nearEnd(){return (window.innerHeight+window.scrollY)>=document.documentElement.scrollHeight-160;}
  window.addEventListener('scroll',function(){
    if(!mq.matches){document.body.classList.remove('ck-dn');return;}
    var y=window.scrollY,d=y-last;last=y;
    if((d>0&&acc<0)||(d<0&&acc>0))acc=0; acc+=d;
    if(acc>24&&y>120&&!nearEnd())document.body.classList.add('ck-dn');
    else if(acc<-24||nearEnd()||y<120)document.body.classList.remove('ck-dn');
  },{passive:true});
})();
