(function(){
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const K={la:21.4225,lo:39.8262},R=Math.PI/180;
const C=window.Capacitor;
const GEO=(C&&C.isNativePlatform&&C.isNativePlatform())?((C.Plugins&&C.Plugins.Geolocation)||(C.registerPlugin&&C.registerPlugin('Geolocation'))):null;
let loc=null,B=null,H=0,seen=false,ok0=false,on=false,waited=false,tmo=null,err='';
try{loc=JSON.parse(localStorage.getItem('qloc')||'null')}catch(e){}
const norm=a=>(a%360+360)%360;
const diff=(a,b)=>{const d=norm(a-b);return d>180?d-360:d};
function bearing(la,lo){
  const p1=la*R,p2=K.la*R,dl=(K.lo-lo)*R;
  const y=Math.sin(dl)*Math.cos(p2),x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
  return norm(Math.atan2(y,x)/R);
}
function dist(la,lo){
  const dp=(K.la-la)*R,dl=(K.lo-lo)*R;
  const a=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(la*R)*Math.cos(K.la*R)*Math.sin(dl/2)*Math.sin(dl/2);
  return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function dialSVG(){
  let t='<svg id="qbSvg" viewBox="0 -16 300 316"><g id="qbDial" class="qd"><circle class="ring" cx="150" cy="150" r="140"/>';
  for(let i=0;i<360;i+=5){
    const big=i%30===0,mid=i%10===0,l=big?16:mid?10:6;
    t+='<line x1="150" y1="10" x2="150" y2="'+(10+l)+'" stroke-width="'+(big?2.4:1.2)+'" transform="rotate('+i+' 150 150)"/>';
  }
  const L=[['N',0,'n'],['E',90,''],['S',180,''],['W',270,'']];
  L.forEach(x=>{t+='<text class="'+x[2]+'" x="150" y="50" transform="rotate('+x[1]+' 150 150)">'+x[0]+'</text>'});
  t+='<g id="qbMark"><line class="gold" x1="150" y1="150" x2="150" y2="86" stroke-width="2" stroke-dasharray="3 5"/><rect x="140" y="64" width="20" height="20" rx="3" fill="#111"/><rect x="140" y="69" width="20" height="3.5" fill="#c9a24a"/></g></g>';
  t+='<path d="M150 -12 L159 6 L141 6 Z" fill="var(--accent)"/><circle cx="150" cy="150" r="5" fill="var(--muted)"/></svg>';
  return t;
}
const p=document.createElement('div');p.id='qQibla';p.className='qpage qb';p.dataset.id='qibla';p.style.display='none';
p.innerHTML='<div class="wa-top"><button class="icon" id="qbBack" aria-label="رجوع"></button><h1>اتجاه القبلة</h1></div><div class="qb-stage">'+dialSVG()+'</div><div class="qb-msg" id="qbMsg"></div><div class="qb-cards"><div class="qb-card"><b id="qbDeg">—</b><span>اتجاه القبلة من الشمال</span></div><div class="qb-card"><b id="qbKm">—</b><span>المسافة إلى الكعبة</span></div></div><div class="qb-tip">أمسك الجوال أفقياً وابتعد عن المعادن والمغناطيس. وإن بدت البوصلة غير دقيقة فحرّكه على شكل ٨ لمعايرتها.</div><button class="btn gray qb-btn" id="qbLoc">تحديث الموقع</button>';
$('quranPage').append(p);
$('qbBack').innerHTML=I.back;
$('qbBack').onclick=()=>window.hubBack();
function setMsg(t,ok){const m=$('qbMsg');m.textContent=t;m.classList.toggle('ok',!!ok)}
function paint(){
  const dial=$('qbDial');if(!dial)return;
  dial.setAttribute('transform','rotate('+(-H)+' 150 150)');
  if(B!=null)$('qbMark').setAttribute('transform','rotate('+B+' 150 150)');
  const ok=B!=null&&seen&&Math.abs(diff(B,H))<3;
  $('qbSvg').classList.toggle('qb-ok',ok);
  if(ok&&!ok0&&navigator.vibrate)navigator.vibrate(30);
  ok0=ok;
  if(B==null)setMsg(err==='denied'?'اسمح للتطبيق بالوصول إلى الموقع من إعدادات الجوال':err?'تعذّر تحديد الموقع. فعّل خدمة الموقع ثم اضغط تحديث الموقع':'جارٍ تحديد موقعك...');
  else if(!seen)setMsg(waited?'البوصلة غير متاحة في هذا الجهاز':'حرّك الجوال قليلاً لتفعيل البوصلة');
  else if(ok)setMsg('أنت باتجاه القبلة',true);
  else setMsg('أدر جوالك حتى تتطابق الكعبة مع المؤشر');
}
function apply(){
  if(loc){
    B=bearing(loc.la,loc.lo);
    $('qbDeg').textContent=ar(Math.round(B))+'°';
    $('qbKm').textContent=Math.round(dist(loc.la,loc.lo)).toLocaleString('ar')+' كم';
  }
  paint();
}
async function locate(){
  err='';
  if(!loc)paint();
  try{
    let c;
    if(GEO){
      let q=await GEO.checkPermissions();
      if(q.location!=='granted'&&q.coarseLocation!=='granted')q=await GEO.requestPermissions({permissions:['coarseLocation']});
      if(q.location!=='granted'&&q.coarseLocation!=='granted'){err='denied';apply();return}
      c=(await GEO.getCurrentPosition({enableHighAccuracy:false,timeout:15000})).coords;
    }else{
      c=(await new Promise((a,b)=>navigator.geolocation.getCurrentPosition(a,b,{enableHighAccuracy:false,timeout:15000,maximumAge:600000}))).coords;
    }
    loc={la:c.latitude,lo:c.longitude,t:Date.now()};
    localStorage.setItem('qloc',JSON.stringify(loc));
    apply();
  }catch(e){err=(e&&e.code===1)?'denied':'fail';apply()}
}
function onOri(e){
  let h=null;
  if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;
  else if(e.absolute&&e.alpha!=null){
    const a=e.alpha,b=e.beta||0,g=e.gamma||0;
    if(Math.abs(b)<50&&Math.abs(g)<50)h=norm(360-a);
    else{
      const d=Math.PI/180,x=b*d,y=g*d,z=a*d;
      const Vx=-Math.cos(z)*Math.sin(y)-Math.sin(z)*Math.sin(x)*Math.cos(y);
      const Vy=-Math.sin(z)*Math.sin(y)+Math.cos(z)*Math.sin(x)*Math.cos(y);
      if(Math.abs(Vx)+Math.abs(Vy)>0.05)h=norm(Math.atan2(Vx,Vy)/d);
    }
  }
  if(h==null)return;
  if(!seen){seen=true;H=h}else H=norm(H+0.25*diff(h,H));
  paint();
}
function start(){
  if(on)return;
  on=true;seen=false;waited=false;
  window.addEventListener('deviceorientationabsolute',onOri,true);
  window.addEventListener('deviceorientation',onOri,true);
  clearTimeout(tmo);tmo=setTimeout(()=>{waited=true;paint()},3000);
}
function stop(){
  on=false;
  window.removeEventListener('deviceorientationabsolute',onOri,true);
  window.removeEventListener('deviceorientation',onOri,true);
  clearTimeout(tmo);
}
let shown=false;
document.addEventListener('hubpage',e=>{
  shown=e.detail==='qibla';
  if(shown){start();apply();if(!loc||Date.now()-(loc.t||0)>3600000)locate()}else stop();
});
document.addEventListener('visibilitychange',()=>{if(!shown)return;if(document.hidden)stop();else start()});
$('qbLoc').onclick=locate;
})();
