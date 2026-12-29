(function(){
var re=/^(✓\s*)?(جار\S* الحفظ|تم\S* الحفظ[\s.…✓!]*$|تم\S* حفظ|حُ?فظ موضع|أ\S*لغي حفظ)|تابع القراءة/;
var c=document.createElement('style');c.textContent='.hush{display:none!important}';document.head.appendChild(c);
function one(e){
 if(e.children.length||e.closest('[contenteditable],textarea,input,.card,.pg,#lastRead,script,style'))return;
 var t=e.textContent.trim();
 e.classList.toggle('hush',t.length<80&&re.test(t));
}
new MutationObserver(function(ms){ms.forEach(function(m){
 var e=m.target.nodeType===3?m.target.parentElement:m.target;
 if(!e)return;one(e);m.addedNodes.forEach(function(n){if(n.nodeType===1){one(n);n.querySelectorAll('*').forEach(one)}});
})}).observe(document.body,{childList:true,characterData:true,subtree:true});
})();
