(function(){
var add=document.getElementById('tAdd'),page=document.getElementById('tasksPage'),form=document.getElementById('tform');
if(!add||!page||!form)return;
var c=document.createElement('style');
c.textContent='#tAdd,.tcal-hide,.tgone{display:none!important}.ttabs{gap:8px!important;justify-content:flex-start!important;background:transparent!important;border:0!important}.ttabs>button{flex:none!important;padding:6px 16px!important;border-radius:20px!important}#tform:not(.more) .topt{display:none!important}#tform .fsheet>h2,#tform .fsheet>h3{display:none!important}#tmore{display:block;margin:10px 0;padding:8px 14px;border-radius:14px;background:var(--card);color:var(--accent)}';
document.head.appendChild(c);
function tidy(){
 Array.from(add.parentElement.querySelectorAll('button')).forEach(function(b){if(b!==add&&!b.textContent.trim())b.classList.add('tcal-hide')});
 var t=Array.from(page.querySelectorAll('button')).find(function(b){return b.textContent.trim()==='المنجزة'});
 if(t)t.parentElement.classList.add('ttabs');
}
function btn(t){return Array.from(form.querySelectorAll('button')).find(function(b){return b.textContent.trim()===t})}
function simple(){
 var s=form.querySelector('.fsheet')||form,title=s.querySelector('input'),save=btn('حفظ'),date=s.querySelector('input[type=date]');
 if(!title||!save||!date)return;
 title.placeholder='ماذا تريد أن تفعل؟';
 s.querySelectorAll('textarea').forEach(function(x){x.classList.add('tgone')});
 s.querySelectorAll('*').forEach(function(e){
  var t=e.textContent.trim();
  if(!e.children.length&&/^(الأولوية|التنبيه)/.test(t))e.classList.add('tgone');
 });
 ['متوسطة','قبل ساعة'].forEach(function(t){var b=btn(t);if(b)b.parentElement.classList.add('tgone')});
 var kids=Array.from(s.children);
 var end=kids.find(function(k){return k.contains(save)}),when=kids.find(function(k){return k.contains(date)});
 var more=document.getElementById('tmore');
 if(!more){more=document.createElement('button');more.id='tmore';more.type='button';more.textContent='⏰ ذكّرني';more.onclick=function(){form.classList.toggle('more')}}
 if(when&&end){when.classList.add('topt');var rep=btn('يومي');if(rep){var r=rep.parentElement;r.classList.add('topt');if(r.previousElementSibling)r.previousElementSibling.classList.add('topt')}s.insertBefore(more,when)}
}
form.addEventListener('change',function(e){
 if(e.target.type!=='time')return;
 var d=form.querySelector('input[type=date]'),a=btn(e.target.value?'في الموعد':'بدون');
 if(e.target.value&&d&&!d.value){var n=new Date();d.value=new Date(n-n.getTimezoneOffset()*60000).toISOString().slice(0,10);d.dispatchEvent(new Event('change',{bubbles:true}))}
 var on=btn('في الموعد');
 if(on){var x=e.target.value?on:on.parentElement.querySelector('button');x.click()}
});
new MutationObserver(tidy).observe(page,{childList:true,subtree:true});
var was=false;
new MutationObserver(function(){
 var o=form.classList.contains('open');
 if(o&&!was){form.classList.remove('more');setTimeout(simple,60)}
 was=o;
}).observe(form,{attributes:true,attributeFilter:['class']});
tidy();
})();
