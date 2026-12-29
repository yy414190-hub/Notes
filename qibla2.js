(function(){
var R=Math.PI/180,KA=21.4225,KO=39.8262;
function mod(a){return (a%360+360)%360}
function diff(a){return mod(a+180)-180}
function bearing(la,lo){var d=(KO-lo)*R;return mod(Math.atan2(Math.sin(d),Math.cos(la*R)*Math.tan(KA*R)-Math.sin(la*R)*Math.cos(d))/R)}
function dist(la,lo){var a=Math.pow(Math.sin((KA-la)*R/2),2)+Math.cos(la*R)*Math.cos(KA*R)*Math.pow(Math.sin((KO-lo)*R/2),2);return 12742*Math.asin(Math.sqrt(a))}
function sun(t,la,lo){
 var d=t/86400000-10957.5,g=(357.529+.98560028*d)*R,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-36e-8*d)*R;
 var ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dc=Math.asin(Math.sin(e)*Math.sin(L)),H=mod(280.46061837+360.98564736629*d+lo)*R-ra,p=la*R;
 return {az:mod(Math.atan2(-Math.sin(H),Math.tan(dc)*Math.cos(p)-Math.sin(p)*Math.cos(H))/R),el:Math.asin(Math.sin(p)*Math.sin(dc)+Math.cos(p)*Math.cos(dc)*Math.cos(H))/R};
}
var c=document.createElement('style');
c.textContent='#qb{position:fixed;inset:0;z-index:30;display:none;overflow-y:auto;padding:14px 16px 40px;background:radial-gradient(circle at 50% 0,#12604b,#06281f 70%);color:#fff;text-align:center}#qb.open{display:block}#qb header{display:flex;align-items:center;gap:12px}#qb header b{flex:1;text-align:start;font-size:20px}#qb button{padding:9px 16px;border-radius:14px;background:rgba(255,255,255,.14);color:#fff}#qbd{width:min(230px,62vw);margin:18px auto 6px;display:block}#qbr{transition:transform .2s linear}#qb.ok #qbd{filter:drop-shadow(0 0 18px #f4bd45)}#qbs{font-size:20px;font-weight:700;min-height:30px;color:#f4bd45}#qb .g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}#qb .g div,#qb .k{background:rgba(255,255,255,.09);border-radius:18px;padding:12px;line-height:1.8}#qb .g b{display:block;font-size:20px}#qb small{opacity:.75}#qb .k{margin-top:10px;font-size:14px}';
document.head.appendChild(c);
var v=document.createElement('div');v.id='qb';
var tk='';for(var i=0;i<72;i++)tk+='<line x1="100" y1="12" x2="100" y2="'+(i%18?17:23)+'" stroke="#fff" opacity="'+(i%18?.3:.9)+'" stroke-width="1.5" transform="rotate('+i*5+' 100 100)"/>';
v.innerHTML='<header><button id="qbx">رجوع</button><b>اتجاه القبلة</b><button id="qbg">تحديث الموقع</button></header>'
+'<svg id="qbd" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#0b3b2e" stroke="#c9a24a" stroke-width="3"/><path d="M100 0l7 11H93z" fill="#fff"/><g id="qbr" style="transform-origin:100px 100px">'+tk+'<text x="100" y="40" fill="#ff8a80" font-size="14" text-anchor="middle">ش</text><g id="qbq"><path d="M100 100L93 58h14z" fill="#f4bd45"/><rect x="89" y="36" width="22" height="22" rx="2" fill="#111" stroke="#f4bd45"/><rect x="89" y="42" width="22" height="3" fill="#f4bd45"/></g></g><circle cx="100" cy="100" r="6" fill="#fff"/></svg>'
+'<div id="qbs"></div><small id="qbn"></small><div class="g"><div><small>زاوية القبلة من الشمال</small><b id="qba">—</b></div><div><small>المسافة إلى الكعبة</small><b id="qbk">—</b></div></div>'
+'<div class="k" id="qbsun"></div><div class="k">ضع الجوال أفقيًا بعيدًا عن المعادن والمغناطيس، وإن اضطرب السهم فحرّكه على شكل رقم 8.</div><div class="k">تحقّق سنوي دقيق: الشمس تتعامد على الكعبة نحو 27–28 مايو الساعة 09:18 و15–16 يوليو الساعة 09:27 بتوقيت غرينتش، فاتجاهها حينئذ هو القبلة (حيث تكون الشمس ظاهرة).</div>';
document.body.appendChild(v);
var $=function(id){return v.querySelector('#'+id)},pos=null,q=0,h=null,rot=0,was=false;
try{pos=JSON.parse(localStorage.getItem('qpos'))}catch(e){}
function info(){
 if(!pos){$('qbsun').textContent='حدّد موقعك أولًا';return}
 q=bearing(pos[0],pos[1]);$('qbq').setAttribute('transform','rotate('+q+' 100 100)');
 $('qba').textContent=q.toFixed(1)+'°';$('qbk').textContent=Math.round(dist(pos[0],pos[1]))+' كم';
 var s=sun(Date.now(),pos[0],pos[1]),x=diff(q-s.az);
 $('qbsun').textContent=s.el>3&&s.el<70?'☀️ للتأكد بالشمس: استقبل جهتها ثم استدر '+Math.abs(x).toFixed(0)+'° نحو '+(x>0?'اليمين':'اليسار'):'☀️ التأكد بالشمس متاح نهارًا حين لا تكون عالية جدًا';
}
function locate(){
 $('qbn').textContent='جارٍ تحديد الموقع…';
 var C=window.Capacitor,G=C&&C.isNativePlatform&&C.isNativePlatform()&&((C.Plugins&&C.Plugins.Geolocation)||(C.registerPlugin&&C.registerPlugin('Geolocation')));
 var o={enableHighAccuracy:true,timeout:15000};
 (G?G.getCurrentPosition(o):new Promise(function(a,b){navigator.geolocation.getCurrentPosition(a,b,o)})).then(function(p){
  pos=[p.coords.latitude,p.coords.longitude];localStorage.setItem('qpos',JSON.stringify(pos));$('qbn').textContent='';info();
 }).catch(function(){$('qbn').textContent=pos?'تعذر التحديث، نستعمل آخر موقع':'تعذر تحديد الموقع: فعّل GPS واسمح للتطبيق'});
}
function turn(e){
 if(!v.classList.contains('open')||e.alpha==null||!e.absolute)return;
 var a=mod(360-e.alpha+((screen.orientation&&screen.orientation.angle)||0));
 h=h==null?a:mod(h+diff(a-h)*.15);
 rot+=diff(-h-rot);$('qbr').style.transform='rotate('+rot+'deg)';
 if(!pos)return;
 var x=diff(q-h),flat=Math.abs(e.beta)<30&&Math.abs(e.gamma)<30,ok=flat&&Math.abs(x)<3;
 $('qbs').textContent=!flat?'اجعل الجوال أفقيًا':ok?'أنت تستقبل القبلة ✓':'استدر '+Math.round(Math.abs(x))+'° نحو '+(x>0?'اليمين':'اليسار');
 v.classList.toggle('ok',ok);if(ok&&!was&&navigator.vibrate)navigator.vibrate(60);was=ok;
}
window.addEventListener('deviceorientationabsolute',turn);
function open(){v.classList.add('open');h=null;info();locate();setTimeout(function(){if(h==null)$('qbs').textContent='لم تصل قراءة البوصلة، استعمل طريقة الشمس'},3000)}
function close(){v.classList.remove('open')}
$('qbx').onclick=close;$('qbg').onclick=locate;
setInterval(function(){if(v.classList.contains('open'))info()},30000);
(window.backHooks=window.backHooks||[]).unshift(function(){if(v.classList.contains('open')){close();return true}return false});
var P=document.getElementById('quranPage');
if(P)P.addEventListener('click',function(ev){for(var n=ev.target,i=0;n&&n!==P&&i<3;n=n.parentElement,i++){var t=n.textContent.trim();if(t.length<30&&/القبلة/.test(t)){ev.stopPropagation();open();return}}},true);
})();
