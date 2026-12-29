(function(){
var q=document.getElementById('quranPage');
if(!q)return;
function hide(){
 q.querySelectorAll('*').forEach(function(e){
  var t=e.textContent.trim();
  if(t.length>25||t.indexOf('السيرة')<0||e.children.length&&e.querySelector('*').textContent.trim()===t)return;
  var n=e;
  while(n.parentElement!==q&&n.parentElement.textContent.trim()===t)n=n.parentElement;
  if(n.style.display!=='none')n.style.display='none';
 });
}
new MutationObserver(hide).observe(q,{childList:true,subtree:true});
hide();
})();
