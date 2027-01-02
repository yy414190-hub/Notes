(function(){
const C=window.Capacitor;
const LN=(C&&C.isNativePlatform&&C.isNativePlatform())?((C.Plugins&&C.Plugins.LocalNotifications)||(C.registerPlugin&&C.registerPlugin('LocalNotifications'))):null;
const MAXN=150;
function label(m){return m<60?'تبقى '+m+' دقائق':m<1440?'تبقى ساعة':'غداً موعد المهمة'}
function bodyOf(t,m){return (m===0?'حان موعد المهمة':label(m))+(t.note?' - '+t.note:'')}
function fires(t){
  const out=[];
  if(t.done||!t.date||t.remind===undefined||t.remind==='')return out;
  const mins=+t.remind,step=t.rep==='daily'?1:t.rep==='weekly'?7:0,cap=step===1?14:step===7?8:1,now=Date.now();
  const base=new Date(t.date+'T'+(t.time||'09:00')+':00');
  if(isNaN(base.getTime()))return out;
  for(let k=0;k<400&&out.length<cap;k++){
    const d=new Date(base.getTime());d.setDate(d.getDate()+k*step);
    const f=d.getTime()-mins*60000;
    if(f>now)out.push(f);
    if(!step)break;
  }
  return out;
}
async function ensureChannel(){
  try{await LN.deleteChannel({id:'tasks'})}catch(e){}
  try{await LN.createChannel({id:'tasks_private',name:'تنبيهات المهام',description:'تذكير بمواعيد المهام',importance:4,visibility:0,vibration:true})}catch(e){}
}
let busy=false,again=false;
async function sync(){
  if(!LN)return;
  if(busy){again=true;return}
  busy=true;
  try{
    const pend=await LN.getPending();
    if(pend&&pend.notifications&&pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
    const p=await LN.checkPermissions();
    if(p.display==='granted'){
      await ensureChannel();
      const T=window.getTasks?window.getTasks():[];
      let ch=false;const list=[];
      T.forEach(t=>{
        const f=fires(t);if(!f.length)return;
        if(!t.nid){t.nid=1+Math.floor(Math.random()*30000000);ch=true}
        const m=+t.remind;
        f.forEach((at,k)=>list.push({id:t.nid*64+k,title:t.title,body:bodyOf(t,m),channelId:'tasks_private',schedule:{at:new Date(at),allowWhileIdle:true}}));
      });
      if(ch)localStorage.setItem('tasks',JSON.stringify(T));
      list.sort((a,b)=>a.schedule.at-b.schedule.at);
      if(list.length)await LN.schedule({notifications:list.slice(0,MAXN)});
    }
  }catch(e){}
  busy=false;
  if(again){again=false;sync()}
}
async function ensure(){
  if(!LN){toast('التنبيهات تعمل في التطبيق المثبّت فقط');return}
  try{
    let p=await LN.checkPermissions();
    if(p.display!=='granted')p=await LN.requestPermissions();
    if(p.display!=='granted'){toast('الإشعارات غير مسموحة، فعّلها من إعدادات الجوال');return}
    await sync();
    let ex={exact_alarm:'granted'};
    try{ex=await LN.checkExactNotificationSetting()}catch(e){}
    if(ex.exact_alarm!=='granted'){
      if(confirm('لتصل التنبيهات في وقتها بالضبط، اسمح للتطبيق بالمنبهات الدقيقة. فتح الإعدادات الآن؟'))LN.changeExactNotificationSetting();
    }else toast('تم الحفظ وضُبط التنبيه');
  }catch(e){toast('تعذّر ضبط التنبيه')}
}
window.syncReminders=sync;
window.ensureNotif=ensure;
setTimeout(sync,1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
})();
