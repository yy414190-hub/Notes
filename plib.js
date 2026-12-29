(function(){
var LP;function load(){return LP||(LP=new Promise(function(ok,no){var x=document.createElement('script');x.src='pdf.min.js';x.onload=function(){pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';ok()};x.onerror=function(){LP=null;no()};document.body.appendChild(x)}))}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
var c=document.createElement('style');
c.textContent='.pl{position:fixed;inset:0;z-index:30;background:var(--bg);color:var(--text);display:none;flex-direction:column}.pl.open{display:flex}.plh{display:flex;gap:10px;align-items:center;padding:12px}.plh b{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.plh button{padding:8px 14px;border-radius:14px;background:var(--accent);color:#fff}#plg{overflow-y:auto;padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-content:start}.plc{position:relative;height:170px;border-radius:8px 18px 18px 8px;background:linear-gradient(135deg,var(--accent),#063f46);color:#fff;padding:14px;overflow:hidden;border-right:6px solid #c9a24a;word-break:break-word}.plc button{position:absolute;bottom:8px;left:8px;color:#fff;background:rgba(0,0,0,.3);border-radius:12px;padding:4px 10px}#prs{flex:1;overflow:auto;position:relative;direction:ltr}#prs div{background:#fff;margin:0 0 8px}#prs canvas{width:100%;display:block}';
c.textContent+='#plg{grid-template-columns:repeat(3,1fr);gap:16px 10px}.plc{height:auto;padding:0;background:none;border:0;color:var(--text);overflow:visible}.plc i{display:block;aspect-ratio:2/3;border-radius:10px;background:var(--accent) center/cover;box-shadow:0 4px 10px rgba(0,0,0,.3)}.plc span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;margin-top:6px;text-align:center}.plc button{top:5px;bottom:auto;left:5px;font-size:11px;padding:2px 8px}';document.head.appendChild(c);
function el(h){var d=document.createElement('div');d.innerHTML=h;var e=d.firstChild;document.body.appendChild(e);return e}
var L=el('<div class="pl"><div class="plh"><button>رجوع</button><b>مكتبة الفلسفة</b><button>+ كتاب</button></div><div id="plg"></div></div>');
var R=el('<div class="pl"><div class="plh"><button>رجوع</button><b></b><button>تكبير</button></div><div id="prs"></div></div>');
var g=L.querySelector('#plg'),S=R.querySelector('#prs'),T=R.querySelector('b'),doc,io,book,zoom=1;
var CAT='';window.openShelf=function(c,t){CAT=c;L.querySelector('b').textContent=t;L.classList.add('open');draw()};
var db=new Promise(function(ok,no){var r=indexedDB.open('books',1);r.onupgradeneeded=function(){r.result.createObjectStore('b',{keyPath:'id',autoIncrement:true})};r.onsuccess=function(){ok(r.result)};r.onerror=no});
function tx(m,f){return db.then(function(d){return new Promise(function(ok,no){var t=d.transaction('b',m),r=f(t.objectStore('b'));t.oncomplete=function(){ok(r.result)};t.onerror=t.onabort=no})})}
var Q=Promise.resolve();
function cover(k,i){
 var key='cov_'+k.id,v=null;try{v=localStorage.getItem(key)}catch(e){}
 function put(u){i.style.backgroundImage='url('+u+')'}
 if(v){put(v);return}
 Q=Q.then(function(){return load().then(function(){return k.blob.arrayBuffer()})}).then(function(b){return pdfjsLib.getDocument({data:b,isEvalSupported:false}).promise}).then(function(d){
  return d.getPage(1).then(function(g){var w=g.getViewport({scale:1}).width,vp=g.getViewport({scale:240/w}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
  return g.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise.then(function(){var u=cv.toDataURL('image/jpeg',.7);put(u);try{localStorage.setItem(key,u)}catch(e){}d.destroy()})})
 }).catch(function(){});
}
function draw(){tx('readonly',function(s){return s.getAll()}).then(function(a){
 a=a.filter(function(k){return (k.cat||'')===CAT});g.innerHTML=a.length?'':'<p>لا كتب بعد. اضغط «+ كتاب».</p>';
 a.sort(function(x,y){return x.name.localeCompare(y.name,'ar',{numeric:true})}).forEach(function(k){var d=document.createElement('div'),x=document.createElement('button');d.className='plc';d.innerHTML='<i></i><span></span>';d.lastChild.textContent=k.name;cover(k,d.firstChild);x.textContent='حذف';
 x.onclick=function(e){e.stopPropagation();if(x.textContent==='حذف'){x.textContent='تأكيد الحذف';return}tx('readwrite',function(s){return s.delete(k.id)}).then(draw)};
 d.onclick=function(){read(k)};d.appendChild(x);g.appendChild(d)});
})}
var f=document.createElement('input');f.type='file';f.accept='application/pdf';f.multiple=true;
f.onchange=function(){Promise.all(Array.from(f.files).map(function(x){return tx('readwrite',function(s){return s.add({name:x.name.replace(/\.pdf$/i,''),blob:x,cat:CAT})})})).then(draw,function(){alert('تعذر حفظ الكتاب')});};
function render(d){
 if(d.firstChild||!doc)return;var cv=document.createElement('canvas');d.appendChild(cv);
 doc.getPage(+d.dataset.p).then(function(p){var w=S.clientWidth*zoom*Math.min(devicePixelRatio,2),v=p.getViewport({scale:w/p.getViewport({scale:1}).width});cv.width=v.width;cv.height=v.height;d.style.aspectRatio=v.width+'/'+v.height;p.render({canvasContext:cv.getContext('2d'),viewport:v})});
}
function read(k){
 book=k;zoom=1;S.innerHTML='';T.textContent='جارٍ الفتح...';R.classList.add('open');
 load().then(function(){return k.blob.arrayBuffer()}).then(function(b){return pdfjsLib.getDocument({data:b,isEvalSupported:false}).promise}).then(function(p){
  doc=p;io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)render(e.target);else e.target.innerHTML=''})},{root:S,rootMargin:'800px'});
  for(var i=1;i<=p.numPages;i++){var d=document.createElement('div');d.dataset.p=i;d.style.cssText='width:100%;aspect-ratio:1/1.41';S.appendChild(d)}
  var n=0;try{n=+localStorage.getItem('pdf_'+k.id)||1}catch(e){n=1}
  if(S.children[n-1])S.scrollTop=S.children[n-1].offsetTop;
  Array.from(S.children).forEach(function(d){io.observe(d)});title();
 }).catch(function(){T.textContent='تعذر فتح الكتاب'});
}
function title(){if(!doc)return;var m=S.scrollTop+S.clientHeight/3,n=1;Array.from(S.children).forEach(function(d){if(d.offsetTop<=m)n=+d.dataset.p});T.textContent=book.name+' · '+n+'/'+doc.numPages;try{localStorage.setItem('pdf_'+book.id,n)}catch(e){}}
S.onscroll=title;
function shut(){R.classList.remove('open');if(io)io.disconnect();if(doc)doc.destroy();doc=null;S.innerHTML=''}
var lb=L.querySelectorAll('button'),rb=R.querySelectorAll('button');
lb[0].onclick=function(){L.classList.remove('open')};lb[1].onclick=function(){f.value='';f.click()};
rb[0].onclick=shut;
rb[1].onclick=function(){zoom=zoom===1?1.8:1;Array.from(S.children).forEach(function(d){d.style.width=zoom*100+'%';d.innerHTML='';io.unobserve(d);io.observe(d)})};
(window.backHooks=window.backHooks||[]).unshift(function(){if(R.classList.contains('open')){shut();return true}if(L.classList.contains('open')){L.classList.remove('open');return true}return false});
var q=document.getElementById('quranPage');
if(q)q.addEventListener('click',function(e){for(var n=e.target,i=0;n&&n!==q&&i<3;n=n.parentElement,i++){var t=n.textContent.trim();if(t.length<20&&/فلسف/.test(t)){e.stopPropagation();window.openShelf('','مكتبة الفلسفة');return}}},true);
})();
