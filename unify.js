(function(){
var c=document.createElement('style');
c.textContent=[
'#qb{background:var(--bg)!important;color:var(--text)!important}',
'#qb button{background:var(--accent)!important;color:#fff!important}',
'#qb .g div,#qb .k{background:var(--card)!important}',
'#qb #qbs{color:var(--accent)!important}',
'#qbd circle:first-child{fill:var(--card)!important;stroke:var(--accent)!important}',
'#qbd line{stroke:var(--muted)!important}',
'#qbd path,#qbq path,#qbq rect:last-child{fill:var(--accent)!important}',
'#qbq rect{stroke:var(--accent)!important}',
'#qb.ok #qbd{filter:drop-shadow(0 0 18px var(--accent))!important}',
'#reader,[data-theme="dark"] #reader{background:var(--bg)!important}',
'#reader .qx,[data-theme="dark"] #reader .qx{color:var(--text)!important}',
'#reader .pg{border-color:var(--accent)!important;outline-color:color-mix(in srgb,var(--accent) 45%,transparent)!important}',
'#reader .sbanner{border-color:var(--accent)!important;background:color-mix(in srgb,var(--accent) 14%,transparent)!important}',
'body.wxbg,[data-theme="dark"] body.wxbg{background:var(--bg)!important}',
'.wx,[data-theme="dark"] .wx{--w2:color-mix(in srgb,var(--accent) 22%,var(--bg))!important;--w3:var(--card)!important;--w4:var(--text)!important}',
'.wx-card,.wx-n{background-color:var(--card)!important}',
'.wx-u,.wx-main.done{background:color-mix(in srgb,var(--accent) 22%,var(--bg))!important;color:var(--accent)!important}',
'.wx-n{border-color:color-mix(in srgb,var(--accent) 30%,transparent)!important}',
'.wx-n b{color:var(--text)!important}',
'#hello,.lastcard{background:var(--accent)!important}',
'.plc i{background-color:var(--accent)!important}'
].join('');
document.head.appendChild(c);
})();
(function(){
var g='linear-gradient(135deg,var(--accent),#06323c)';
var c=document.createElement('style');
c.textContent='#hello,.lastcard,#lastRead .lastcard,.fab2,.wx-main:not(.done),#qb button,#qsl b,#qbb,.plh button,#lk button,#lkc button,.st-btn:not(.dg),.plc i{background-color:var(--accent)!important;background-image:'+g+'!important}.plc i[style*="url("]{background-image:none}#qb{background:'+g+'!important;color:#fff!important}#qb .g div,#qb .k{background:rgba(255,255,255,.1)!important}#qb button{background:rgba(255,255,255,.16)!important;background-image:none!important}#qb #qbs{color:#fff!important}';
c.textContent=c.textContent.replace(/\.plc i(\{[^}]*\})?/g,function(m,x){return x?m:'.plc i:not([style])'});
document.head.appendChild(c);
})();
