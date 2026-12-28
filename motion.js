(function(){
var de=document.documentElement;
document.addEventListener('hubpage',function(e){de.style.setProperty('--dx',e.detail==='hub'?'24px':'-24px')});
var SEL='.btn,.navb,.n2b,.fab2,.wx-main';
document.addEventListener('pointerdown',function(e){
var t=e.target.closest&&e.target.closest(SEL);
if(!t||t.disabled)return;
var r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
s.className='rp';
s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
t.appendChild(s);
setTimeout(function(){s.remove()},600);
},{passive:true});
try{
var mo=new MutationObserver(function(ms){
ms.forEach(function(m){
var el=m.target;
if(el.classList&&el.classList.contains('page')&&el.classList.contains('show')&&!(m.oldValue||'').split(' ').includes('show')){
el.classList.add('enter');
setTimeout(function(){el.classList.remove('enter')},700);
}
});
});
function watch(){document.querySelectorAll('.page').forEach(function(p){mo.observe(p,{attributes:true,attributeFilter:['class'],attributeOldValue:true})})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
}catch(e){}
})();
