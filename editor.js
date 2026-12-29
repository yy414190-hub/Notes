(function(){
var ed=document.getElementById('editor');
if(!ed)return;
var c=document.createElement('style');
c.textContent='#editor{padding-bottom:96px!important}.ebar{position:fixed!important;bottom:14px;left:12px;right:12px;z-index:20;display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:10px;overflow-x:auto;padding:10px 12px!important;margin:0!important;border-radius:30px!important;border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ebar>*{flex:none!important;flex-wrap:nowrap!important}.ebar button{white-space:nowrap}.etitle{border:0!important;font-size:28px!important;font-weight:700!important}.ebody{border:0!important;line-height:2.1!important;font-size:calc(18px*var(--fs,1))!important;padding:14px 4px!important;min-height:55vh;caret-color:var(--accent)}#emeta{font-size:12px;color:var(--muted);padding:2px 4px 6px}#emeta::after{content:"";display:block;width:44px;height:4px;border-radius:4px;background:var(--accent);margin-top:10px}';
document.head.appendChild(c);
var meta=document.createElement('div');meta.id='emeta';
function body(){var a=ed.querySelectorAll('textarea,[contenteditable]:not([contenteditable="false"])');return ed.querySelector('[placeholder*="ملاحظتك"],[data-placeholder*="ملاحظتك"],[data-ph*="ملاحظتك"]')||a[a.length-1]}
function count(){
 var b=body();if(!b)return;
 var t=(b.value!==undefined?b.value:b.innerText).trim(),n=t?t.split(/\s+/).length:0,d='';
 try{d=new Date().toLocaleDateString('ar-MA',{weekday:'long',day:'numeric',month:'long'})}catch(e){}
 meta.textContent=d+' · عدد الكلمات: '+n;
}
function setup(){
 var b=body(),ti=ed.querySelector('[placeholder*="العنوان"],[data-placeholder*="العنوان"],[data-ph*="العنوان"],input:not([type]),input[type=text]');
 if(b)b.classList.add('ebody');
 if(ti){ti.classList.add('etitle');if(!meta.isConnected)ti.after(meta)}
 var h=Array.from(ed.querySelectorAll('button')).find(function(x){return x.textContent.trim()==='تظليل'});
 while(h&&h.parentElement!==ed&&h.querySelectorAll('button').length<7)h=h.parentElement;
 if(h&&h.querySelectorAll('button').length>=7&&(!b||!h.contains(b)))h.classList.add('ebar');
 count();
}
ed.addEventListener('input',count);
new MutationObserver(function(){if(ed.classList.contains('open'))setTimeout(setup,50)}).observe(ed,{attributes:true,attributeFilter:['class']});
setup();
})();
(function(){
var c=document.createElement('style');
c.textContent='.ebody [style*="background"],.ebody mark,.card [style*="background-color"]{padding:.28em .18em .16em!important;border-radius:.35em;-webkit-box-decoration-break:clone;box-decoration-break:clone}';
document.head.appendChild(c);
})();
