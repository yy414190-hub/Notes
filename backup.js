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
function save(){
 var name='notes-backup-'+new Date().toISOString().slice(0,10)+'.json',t=pack(),F=plugin('Filesystem'),S=plugin('Share');
 if(F&&S){
  F.writeFile({path:name,data:t,directory:'CACHE',encoding:'utf8'}).then(function(r){return S.share({title:name,files:[r.uri]})})
  .then(function(){say('تأكد أن الملف وصل إلى المكان الذي اخترته')}).catch(function(){say('لم تُحفظ النسخة')});
  return;
 }
 if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()){say('إضافة الحفظ غير موجودة في هذه النسخة');return}
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();say('نُزّلت النسخة: '+name);
}
var pick=document.createElement('input');pick.type='file';
var pending=null;
pick.onchange=function(){
 var f=pick.files[0];if(!f)return;
 f.text().then(function(t){
  var j=JSON.parse(t);
  if(j.app!=='notes-backup'||!j.data||typeof j.data!=='object')throw 0;
  pending=j.data;say('نسخة بتاريخ '+String(j.date).slice(0,10)+'. اضغط «تأكيد»: ستحلّ محل بياناتك الحالية');draw();
 }).catch(function(){pending=null;say('هذا ليس ملف نسخة احتياطية صالحًا')});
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
 box.append(btn('حفظ نسخة احتياطية',save),btn(pending?'تأكيد الاسترجاع':'استرجاع نسخة',function(){if(pending)restore();else{pick.value='';pick.click()}}),msg);
}
draw();
function put(){if(box.parentNode!==body)body.appendChild(box)}
new MutationObserver(put).observe(body,{childList:true});put();
})();
