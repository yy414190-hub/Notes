(function(){
var body=document.getElementById('stBody');
if(!body)return;
function skip(k){return k==='lock'||k.indexOf('cov_')===0||k.indexOf('pdf_')===0}
function say(m){msg.textContent=m}
function plugin(n){var C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()?(C.Plugins&&C.Plugins[n])||(C.registerPlugin&&C.registerPlugin(n)):null}
function pack(){
 var d={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!skip(k))d[k]=localStorage.getItem(k)}
 return JSON.stringify({app:'notes-backup',v:1,date:new Date().toISOString(),data:d});
}
function b64(a){var s='';for(var i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}
function unb64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function key(pw,salt){var C=crypto.subtle;return C.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']).then(function(k){return C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function seal(text,pw){
 var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 return key(pw,salt).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(text))}).then(function(c){
  return JSON.stringify({app:'notes-backup',v:2,date:new Date().toISOString(),salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(c))});
 });
}
function open_(j,pw){return key(pw,unb64(j.salt)).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.iv)},k,unb64(j.cipher))}).then(function(b){return JSON.parse(new TextDecoder().decode(b))})}
function save(){
 var a=p1.value,b=p2.value;
 if(a.length<8){say('اكتب كلمة مرور من 8 أحرف على الأقل');return}
 if(a!==b){say('كلمتا المرور غير متطابقتين');return}
 say('جارٍ التشفير...');
 seal(pack(),a).then(function(t){p1.value=p2.value='';write(t)}).catch(function(){say('تعذر التشفير')});
}
function write(t){
 var name='notes-backup-'+new Date().toISOString().slice(0,10)+'.json',F=plugin('Filesystem'),S=plugin('Share');
 if(F&&S){
  F.writeFile({path:name,data:t,directory:'CACHE',encoding:'utf8'}).then(function(r){return S.share({title:name,files:[r.uri]})})
  .then(function(){say('تأكد أن الملف وصل إلى المكان الذي اخترته')}).catch(function(){say('لم تُحفظ النسخة')});
  return;
 }
 if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()){say('إضافة الحفظ غير موجودة في هذه النسخة');return}
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();say('نُزّلت النسخة: '+name);
}
var pick=document.createElement('input');pick.type='file';
var pending=null,locked=null;
function field(h){var i=document.createElement('input');i.type='password';i.placeholder=h;i.style.cssText='display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:10px;border-radius:12px;border:1px solid var(--muted);background:var(--card);color:var(--text)';return i}
var p1=field('كلمة مرور النسخة'),p2=field('أعد كتابتها (عند الحفظ)');
function accept(j){
 if(!j||j.app!=='notes-backup'||!j.data||typeof j.data!=='object')throw 0;
 pending=j.data;say('نسخة بتاريخ '+String(j.date).slice(0,10)+'. اضغط «تأكيد»: ستحلّ محل بياناتك الحالية');draw();
}
function unlock(){
 var j=locked;say('جارٍ فك التشفير...');
 open_(j,p1.value).then(function(x){locked=null;p1.value='';accept(x)}).catch(function(){say('كلمة المرور خاطئة أو الملف تالف')});
}
pick.onchange=function(){
 var f=pick.files[0];if(!f)return;
 pending=locked=null;p1.value=p2.value='';
 f.text().then(function(t){
  var j=JSON.parse(t);
  if(j.app==='notes-backup'&&j.v===2){locked=j;say('النسخة مشفرة: اكتب كلمة المرور في الخانة الأولى ثم اضغط «فك التشفير»');draw();return}
  accept(j);
 }).catch(function(){say('هذا ليس ملف نسخة احتياطية صالحًا');draw()});
};
function restore(){
 var old=pack();
 try{Object.keys(pending).forEach(function(k){if(!skip(k))localStorage.setItem(k,pending[k])})}
 catch(e){var o=JSON.parse(old).data;Object.keys(o).forEach(function(k){localStorage.setItem(k,o[k])});say('تعذر الاسترجاع');return}
 say('تم الاسترجاع');setTimeout(function(){location.reload()},800);
}
var box=document.createElement('div');box.id='bkc';box.className='st-card';box.style.cssText='padding:16px;margin-top:18px;text-align:center';
var msg=document.createElement('p');msg.style.cssText='color:var(--muted);font-size:13px;margin:10px 0 0';
function btn(t,f){var b=document.createElement('button');b.className='st-btn';b.style.margin='4px';b.textContent=t;b.onclick=f;return b}
function draw(){
 box.innerHTML='';
 box.append(p1,p2,btn('حفظ نسخة احتياطية',save),btn(pending?'تأكيد الاسترجاع':locked?'فك التشفير':'استرجاع نسخة',function(){if(pending)restore();else if(locked)unlock();else{pick.value='';pick.click()}}),msg);
}
draw();
// remove plaintext copies left in the cache by older versions
var FS=plugin('Filesystem');
if(FS)FS.readdir({path:'',directory:'CACHE'}).then(function(r){r.files.forEach(function(f){var n=f.name||f;if(/^notes-backup-.*\.json$/.test(n))FS.deleteFile({path:n,directory:'CACHE'}).catch(function(){})})}).catch(function(){});
function put(){if(box.parentNode!==body)body.appendChild(box)}
new MutationObserver(put).observe(body,{childList:true});put();
})();
