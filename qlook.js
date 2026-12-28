(function(){
var r=document.getElementById('reader');
if(!r)return;
var c=document.createElement('style');
c.textContent='#reader{background:#fbf5e6}[data-theme="dark"] #reader{background:#121512}#reader .qx{line-height:2.3!important;text-align:justify!important;text-align-last:center!important;text-rendering:optimizeLegibility;color:#1f1a10}[data-theme="dark"] #reader .qx{color:#e9e3d0}';
document.head.appendChild(c);
function mark(){
 r.querySelectorAll('div,p').forEach(function(el){
  if(el.textContent.length<80||!el.children.length)return;
  var inline=Array.prototype.every.call(el.children,function(x){return getComputedStyle(x).display.indexOf('inline')===0});
  if(inline)el.classList.add('qx');
 });
}
new MutationObserver(mark).observe(r,{childList:true,subtree:true});
mark();
})();
