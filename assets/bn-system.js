(()=>{
const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(',').map(x=>parseFloat(x));return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}};
function tone(cs){const c=parse(cs.color);if(!c||c.a<0.95)return null;const mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);
 if(mx-mn<66){const avg=(c.r+c.g+c.b)/3;if(avg>=236)return '#f3f7ff';if(avg>=190)return '#c9d6ea';if(avg>=100)return '#93a6c4';return null}
 if(c.b>=225&&c.g>=200&&c.r>=110&&c.r<=200)return '#a6e3fa';return null}
function run(root){
 const els=(root||document.body).querySelectorAll('*');
 for(const e of els){
  if(e.closest('svg,canvas,video,iframe'))continue;
  const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
  const cs=getComputedStyle(e);
  const bi=cs.backgroundImage;
  if(bi&&bi.includes('rgb(35, 110, 248)'))e.style.backgroundImage='linear-gradient(135deg,#2251FF,#4D6BFF)';
  if(!own)continue;
  if(cs.textTransform==='uppercase'){e.style.textTransform='none';e.style.letterSpacing='normal'}
  const fs=parseFloat(cs.fontSize);if(fs<13)e.style.fontSize='13px';
  const w=+cs.fontWeight;if(w>=700)e.style.fontWeight='600';else if(w<=200)e.style.fontWeight='300';
  const t=tone(cs);if(t)e.style.color=t;
 }
}
const go=()=>{try{run()}catch(err){}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
addEventListener('load',()=>setTimeout(go,300));
})();
