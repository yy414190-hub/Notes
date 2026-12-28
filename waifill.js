(function(){
var last=-1;
function run(){
 var box=document.querySelector('.wx-brain');
 if(!box)return;
 var f=box.querySelector('.wx-fill');
 if(!f){
  var base=box.querySelector('svg');
  if(!base)return;
  var h=base.outerHTML.replace(/wxc/g,'wxc2').replace(/wxm/g,'wxm2').replace(/var\(--w2\)/g,'var(--accent)');
  box.style.position='relative';
  box.insertAdjacentHTML('beforeend',h);
  f=box.lastElementChild;
  f.setAttribute('class','wx-fill');
  f.style.cssText='position:absolute;top:0;left:0;pointer-events:none;clip-path:inset(100% 0 0 0);transition:clip-path .8s ease';
  last=-1;
 }
 var s=0;
 try{s=JSON.parse(localStorage.getItem('wai')||'{}').start||0}catch(e){}
 var d=s?Math.min(90,Math.max(0,Math.floor((Date.now()-s)/86400000))):0;
 if(d===last)return;
 last=d;
 f.style.clipPath='inset('+(100-d/90*100)+'% 0 0 0)';
}
run();
setInterval(run,1000);
})();
