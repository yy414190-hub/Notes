(function(){
var c=document.createElement('style');
c.textContent='#lk{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--text);display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center}#lk input{width:220px;text-align:center;font-size:28px;padding:12px;border-radius:16px;border:2px solid var(--accent);background:var(--card);color:var(--text)}#lk button,#lkc button{padding:12px 34px;border-radius:30px;background:var(--accent);color:#fff}#lkc{text-align:center;padding:16px;margin-top:18px}';
document.head.appendChild(c);
function get(){try{return JSON.parse(localStorage.getItem('lock'))}catch(e){return null}}
function hash(t,s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+t)).then(function(b){return Array.from(new Uint8Array(b)).join('.')})}
var o=document.createElement('div');o.id='lk';
o.innerHTML='<b></b><input type="password" inputmode="numeric" maxlength="8"><button>دخول</button><small></small>';
document.body.appendChild(o);
var t=o.querySelector('b'),i=o.querySelector('input'),ok=o.querySelector('button'),m=o.querySelector('small'),first='',mode='';
function show(md){mode=md;first='';i.value='';i.style.display='';ok.textContent='دخول';m.textContent='';t.textContent=md==='set'?'اختر رقمًا من 4 أرقام':'🔒 أدخل الرقم السري';o.style.display='flex'}
function hide(){o.style.display='none';i.blur()}
ok.onclick=function(){
 var v=i.value,d=get();i.value='';
 if(mode==='done'){hide();return}
 if(mode==='set'){
  if(!/^\d{4}$/.test(v)){m.textContent='4 أرقام بالضبط';return}
  if(!first){first=v;t.textContent='أعد كتابته';return}
  if(v!==first){show('set');m.textContent='لم يتطابقا';return}
  var s=String(Math.random()),rec=String(10000000+Math.floor(Math.random()*90000000));
  Promise.all([hash(v,s),hash(rec,s)]).then(function(h){
   localStorage.setItem('lock',JSON.stringify({s:s,p:h[0],r:h[1]}));
   mode='done';t.textContent='رمز الاستعادة: '+rec;m.textContent='اكتبه في ورقة';i.style.display='none';ok.textContent='كتبته';card();
  });
  return;
 }
 hash(v,d.s).then(function(h){
  if(h!==d.p&&h!==d.r){m.textContent='رقم خاطئ';return}
  if(h===d.r||mode==='off'){localStorage.removeItem('lock');card()}
  hide();
 });
};
function card(){
 var b=document.getElementById('stBody');if(!b)return;
 var x=document.getElementById('lkc');
 if(!x){x=document.createElement('div');x.id='lkc';x.className='st-card';x.appendChild(document.createElement('button'));b.appendChild(x)}
 var n=x.firstChild,l=get()?'إلغاء القفل':'🔒 تفعيل القفل';
 if(n.textContent!==l)n.textContent=l;
 n.onclick=function(){show(get()?'off':'set')};
}
var b=document.getElementById('stBody');
if(b)new MutationObserver(function(){if(!document.getElementById('lkc'))card()}).observe(b,{childList:true});
var away=0;
document.addEventListener('visibilitychange',function(){if(document.hidden)away=Date.now();else if(get()&&away&&Date.now()-away>60000)show('open')});
if(get())show('open');
})();
