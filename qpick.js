(function(){
var r=document.getElementById('reader');
if(!r||!window.qOpen)return;
var c=document.createElement('style');
c.textContent='.rnav{display:none!important}#reader{padding-bottom:42px!important}#qsl{position:fixed;bottom:4px;left:22px;right:22px;height:36px;touch-action:none;z-index:6}#qsl i{position:absolute;top:16px;left:0;right:0;height:4px;border-radius:4px;background:color-mix(in srgb,var(--accent) 30%,transparent)}#qsl b{position:absolute;top:9px;width:18px;height:18px;margin-right:-9px;border-radius:50%;background:var(--accent);right:0}#qbb{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);min-width:170px;padding:16px 24px;border-radius:22px;background:var(--accent);color:#fff;text-align:center;font-size:28px;display:none;z-index:40;pointer-events:none}#qbb small{display:block;font-size:14px;opacity:.8}';
document.head.appendChild(c);
var s=document.createElement('div');s.id='qsl';s.innerHTML='<i></i><b></b>';r.appendChild(s);
var u=document.createElement('div');u.id='qbb';document.body.appendChild(u);
var k=s.querySelector('b'),n=0,drag=false;
function move(e){
 var x=s.getBoundingClientRect(),p=Math.min(1,Math.max(0,(x.right-e.clientX)/x.width));
 k.style.right=p*100+'%';
 n=x.top-e.clientY>120?0:Math.round(p*113)+1;
 u.textContent=n?window.qNames()[n-1]:'إلغاء';
 if(n){var m=document.createElement('small');m.textContent='سورة '+n;u.prepend(m)}
}
function end(go){if(!drag)return;drag=false;u.style.display='none';if(go&&n)window.qOpen(n,1)}
s.addEventListener('pointerdown',function(e){drag=true;s.setPointerCapture(e.pointerId);u.style.display='block';move(e)});
s.addEventListener('pointermove',function(e){if(drag)move(e)});
s.addEventListener('pointerup',function(){end(true)});
s.addEventListener('pointercancel',function(){end(false)});
['touchstart','touchend','click'].forEach(function(t){s.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
})();
