(function(){
var c=document.createElement('style');
c.textContent='#lk{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--text);display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center}#lk input{width:220px;text-align:center;font-size:28px;padding:12px;border-radius:16px;border:2px solid var(--accent);background:var(--card);color:var(--text)}#lk button,#lkc button{padding:12px 34px;border-radius:30px;background:var(--accent);color:#fff}#lkc{text-align:center;padding:16px;margin-top:18px}';
document.head.appendChild(c);
function get(){try{return JSON.parse(localStorage.getItem('lock'))}catch(e){return null}}
function enc(x){return new TextEncoder().encode(x)}
function join(b){return Array.from(new Uint8Array(b)).join('.')}
function hash(t,s){return crypto.subtle.importKey('raw',enc(t),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc(s),iterations:310000},k,256)}).then(function(b){return 'k:'+join(b)})}
function oldHash(t,s){return crypto.subtle.digest('SHA-256',enc(s+t)).then(join)}
function same(t,s,h){return (String(h).indexOf('k:')===0?hash:oldHash)(t,s).then(function(x){return x===h})}
function rnd(){return crypto.getRandomValues(new Uint32Array(1))[0]}
function put(d){localStorage.setItem('lock',JSON.stringify(d))}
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
  var s=join(crypto.getRandomValues(new Uint8Array(16))),rec=String(10000000+rnd()%90000000);
  Promise.all([hash(v,s),hash(rec,s)]).then(function(h){
   localStorage.setItem('lock',JSON.stringify({s:s,p:h[0],r:h[1]}));
   mode='done';t.textContent='رمز الاستعادة: '+rec;m.textContent='اكتبه في ورقة';i.style.display='none';ok.textContent='كتبته';card();
  });
  return;
 }
 var wait=Math.ceil(((d.u||0)-Date.now())/1000);
 if(wait>0){m.textContent='انتظر '+wait+' ثانية';return}
 ok.disabled=true;
 same(v,d.s,d.p).then(function(isPin){
  return (isPin?Promise.resolve(false):same(v,d.s,d.r)).then(function(isRec){
   if(!isPin&&!isRec){
    d.n=(d.n||0)+1;
    if(d.n>=5)d.u=Date.now()+Math.min(900000,30000*Math.pow(2,d.n-5));
    put(d);m.textContent='رقم خاطئ';return;
   }
   if(isRec||mode==='off'){localStorage.removeItem('lock');card();hide();return}
   delete d.n;delete d.u;
   return hash(v,d.s).then(function(h){d.p=h;put(d);hide()});
  });
 }).catch(function(){m.textContent='تعذر التحقق'}).then(function(){ok.disabled=false});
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
