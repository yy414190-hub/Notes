(function(){
var de=document.documentElement;
function gs(k,d){try{var v=localStorage.getItem('st_'+k);return v==null?d:v}catch(e){return d}}
function ss(k,v){try{localStorage.setItem('st_'+k,v)}catch(e){}}
var ACC=[['تركوازي','#0b8a95','#12a3af'],['أزرق','#2563eb','#4f8cff'],['أخضر','#15803d','#34c47a'],['بنفسجي','#7c3aed','#8b6cf0'],['برتقالي','#c2410c','#d9651a'],['وردي','#be185d','#e0488a']];
var FS=[['صغير',.92],['عادي',1],['كبير',1.12],['كبير جدًا',1.25]];
var TH=[['تلقائي','auto'],['فاتح','light'],['داكن','dark']];
var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function curTheme(){var m=gs('theme',null);return m||de.dataset.theme||'light'}
function applyAccent(){
var a=ACC[+gs('accent',0)]||ACC[0],s=document.getElementById('accentCss');
if(!s){s=document.createElement('style');s.id='accentCss';document.head.appendChild(s)}
s.textContent=':root{--accent:'+a[1]+'}[data-theme="dark"]{--accent:'+a[2]+'}';
}
function applyTheme(){
var m=gs('theme',null);
if(m){
var t=m==='auto'?(mq&&mq.matches?'dark':'light'):m;
de.dataset.theme=t;
try{localStorage.setItem('theme',t)}catch(e){}
}
var tb=document.getElementById('theme');
if(tb&&typeof I!=='undefined')tb.innerHTML=de.dataset.theme==='dark'?I.sun:I.moon;
applyAccent();
}
function applyFs(){de.style.setProperty('--fs',(FS[+gs('fs',1)]||FS[1])[1])}
function applyMotion(){if(gs('motion','on')==='off')de.dataset.motion='reduce';else delete de.dataset.motion}
function applyAll(){applyTheme();applyFs();applyMotion()}
applyAll();
if(mq&&mq.addEventListener)mq.addEventListener('change',function(){if(gs('theme',null)==='auto')applyTheme()});
var tbn=document.getElementById('theme');
if(tbn)tbn.addEventListener('click',function(){setTimeout(function(){ss('theme',de.dataset.theme);applyAccent();if(el.classList.contains('open'))build()},0)});
function getLN(){var C=window.Capacitor;try{if(C&&C.isNativePlatform&&C.isNativePlatform())return (C.Plugins&&C.Plugins.LocalNotifications)||(C.registerPlugin&&C.registerPlugin('LocalNotifications'))}catch(e){}return null}
function say(m){if(typeof toast==='function')toast(m)}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function seg(opts,cur,on){
var d=mk('div','st-seg');
opts.forEach(function(o,i){
var b=mk('button',i===cur?'on':'',o);
b.onclick=function(){Array.prototype.forEach.call(d.children,function(x,j){x.className=j===i?'on':''});on(i)};
d.appendChild(b);
});
return d;
}
function row(card,title,sub,ctrl){
var r=mk('div','st-row'),l=mk('div','st-l');
l.appendChild(mk('b','',title));
if(sub)l.appendChild(mk('small','',sub));
r.appendChild(l);
if(ctrl)r.appendChild(ctrl);
card.appendChild(r);
return r;
}
function sec(body,t){body.appendChild(mk('div','st-sec',t));var c=mk('div','st-card');body.appendChild(c);return c}
function badge(b,t,k){b.textContent=t;b.className='st-badge'+(k?' '+k:'')}
var el=document.createElement('div');
el.id='settings';
el.innerHTML='<div class="st-bar"><button class="icon" id="sBack" aria-label="رجوع"></button><h2>الإعدادات</h2></div><div id="stBody"></div>';
document.body.appendChild(el);
if(typeof I!=='undefined')document.getElementById('sBack').innerHTML=I.back;
document.getElementById('sBack').onclick=function(){close()};
var nB,nBtn,xB,xBtn;
function build(){
var body=document.getElementById('stBody');
body.innerHTML='';
var c=sec(body,'المظهر');
var ti=TH.findIndex(function(x){return x[1]===curTheme()});
row(c,'الوضع','',seg(TH.map(function(x){return x[0]}),ti<0?1:ti,function(i){ss('theme',TH[i][1]);applyTheme()}));
var ac=mk('div','st-acc'),ai=+gs('accent',0);
ACC.forEach(function(a,i){
var b=mk('button',i===ai?'on':'');
b.style.background=de.dataset.theme==='dark'?a[2]:a[1];
b.setAttribute('aria-label',a[0]);
b.onclick=function(){ss('accent',i);applyAccent();Array.prototype.forEach.call(ac.children,function(x,j){x.className=j===i?'on':''})};
ac.appendChild(b);
});
row(c,'لون التطبيق','',ac);
row(c,'حجم الخط','يطبّق على كل النصوص عدا نص المصحف',seg(FS.map(function(x){return x[0]}),+gs('fs',1),function(i){ss('fs',i);applyFs()}));
c.appendChild(mk('div','st-prev','هذا مثال على حجم الخط المختار في التطبيق'));
var sw=mk('input','st-sw');sw.type='checkbox';sw.checked=gs('motion','on')==='off';
sw.onchange=function(){ss('motion',sw.checked?'off':'on');applyMotion()};
row(c,'تقليل الحركة','يوقف الانتقالات والتأثيرات',sw);
c=sec(body,'الإشعارات والأذونات');
nB=mk('span','st-badge','...');nBtn=mk('button','st-btn','تفعيل');
var w1=mk('div');w1.style.cssText='display:flex;gap:8px;align-items:center';w1.appendChild(nB);w1.appendChild(nBtn);
row(c,'الإشعارات','لتصلك تنبيهات المهام',w1);
xB=mk('span','st-badge','...');xBtn=mk('button','st-btn','فتح الإعداد');
var w2=mk('div');w2.style.cssText='display:flex;gap:8px;align-items:center';w2.appendChild(xB);w2.appendChild(xBtn);
row(c,'المنبهات الدقيقة','لوصول التنبيه في وقته بالضبط',w2);
var tb=mk('button','st-btn','أرسل الآن');
row(c,'اختبار التنبيه','يصلك تنبيه بعد 5 ثوانٍ',tb);
nBtn.onclick=enableN;xBtn.onclick=exactN;tb.onclick=testN;
body.appendChild(mk('div','st-hint','إن لم تصلك التنبيهات والشاشة مقفلة: افتح إعدادات الجوال ← البطارية ← التطبيق، وفعّل «السماح بالنشاط في الخلفية» و«التشغيل التلقائي».'));
c=sec(body,'التطبيق');
var rb=mk('button','st-btn dg','إعادة الضبط');
rb.onclick=function(){
if(rb.dataset.sure){
['theme','accent','fs','motion'].forEach(function(k){try{localStorage.removeItem('st_'+k)}catch(e){}});
try{localStorage.setItem('theme','light')}catch(e){}
de.dataset.theme='light';applyAll();build();say('أُعيدت الإعدادات إلى الافتراضي');
}else{rb.dataset.sure='1';rb.textContent='اضغط للتأكيد';setTimeout(function(){delete rb.dataset.sure;rb.textContent='إعادة الضبط'},3000)}
};
row(c,'إعادة ضبط الإعدادات','لا تحذف ملاحظاتك ولا مهامك',rb);
refreshN();
}
async function refreshN(){
var LN=getLN();
if(!LN){badge(nB,'في التطبيق المثبّت فقط','');badge(xB,'في التطبيق المثبّت فقط','');nBtn.style.display='none';xBtn.style.display='none';return}
try{
var p=await LN.checkPermissions(),g=p.display==='granted';
badge(nB,g?'مفعّلة':(p.display==='denied'?'مرفوضة':'غير مفعّلة'),g?'ok':'bad');
nBtn.style.display=g?'none':'';
nBtn.textContent=p.display==='denied'?'كيف أفعّلها؟':'تفعيل';
}catch(e){badge(nB,'تعذّر الفحص','')}
try{
var x=await LN.checkExactNotificationSetting(),ok=x.exact_alarm==='granted';
badge(xB,ok?'مفعّلة':'غير مفعّلة',ok?'ok':'bad');
xBtn.style.display=ok?'none':'';
}catch(e){badge(xB,'غير مطلوبة','');xBtn.style.display='none'}
}
async function enableN(){
var LN=getLN();if(!LN)return;
try{
var p=await LN.checkPermissions();
if(p.display==='denied'){say('فعّلها من إعدادات الجوال ← التطبيقات ← هذا التطبيق ← الإشعارات');return}
await LN.requestPermissions();
}catch(e){}
refreshN();
}
async function exactN(){var LN=getLN();if(!LN)return;try{await LN.changeExactNotificationSetting()}catch(e){}}
async function testN(){
var LN=getLN();
if(!LN){say('الاختبار يعمل في التطبيق المثبّت فقط');return}
try{
var p=await LN.checkPermissions();
if(p.display!=='granted'){p=await LN.requestPermissions();if(p.display!=='granted'){say('الإشعارات غير مسموحة');refreshN();return}}
try{await LN.createChannel({id:'tasks',name:'تنبيهات المهام',description:'تذكير بمواعيد المهام',importance:4,visibility:1,vibration:true})}catch(e){}
await LN.schedule({notifications:[{id:999001,title:'تنبيه تجريبي',body:'التنبيهات تعمل بنجاح',channelId:'tasks',schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]});
say('سيصلك التنبيه بعد 5 ثوانٍ، اقفل الشاشة لتجرّبه');
refreshN();
}catch(e){say('تعذّر إرسال التنبيه')}
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&el.classList.contains('open'))refreshN()});
function open(){build();el.classList.add('open')}
function close(){el.classList.remove('open')}
(window.backHooks=window.backHooks||[]).push(function(){if(el.classList.contains('open')){close();return true}return false});
var GEAR='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
var h=document.querySelector('header');
if(h&&!document.getElementById('gear')){
var g=mk('button','icon');g.id='gear';g.setAttribute('aria-label','الإعدادات');g.innerHTML=GEAR;g.onclick=open;
var th=document.getElementById('theme');
if(th&&th.parentNode)th.parentNode.insertBefore(g,th);else h.appendChild(g);
}
})();
