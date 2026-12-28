export const styles = `
*{box-sizing:border-box}
:root{color:#202622;background:#f6f7f5;font:14px/1.5 system-ui,sans-serif;--line:#dfe3df;--muted:#606b65;--ink:#17231e;--accent:#146646}
body,h1,h2,h3,p{margin:0}
button,input,select{font:inherit;color:inherit}
button,select{cursor:pointer}
button{border:none;background:none;padding:0}
button:hover{color:var(--accent)}
:focus-visible{outline:3px solid #5bab8a;outline-offset:3px}
svg{width:18px;height:18px;vertical-align:middle;flex-shrink:0}
aside{background:var(--ink);color:#eaf1ed;position:fixed;inset:0 auto 0 0;width:218px;padding:30px 16px;display:flex;flex-direction:column}
.brand,.row,nav button,.line,.tools,.search,.switch,.filters,.tags{display:flex;align-items:center;gap:10px}
.brand{font-size:18px;letter-spacing:-.6px;font-weight:650;padding-left:9px}
.logo,.symbol{display:grid;place-items:center;background:#b9f1ce;color:#16382b;border-radius:9px;width:34px;height:34px}
nav{display:grid;gap:5px;margin-top:45px}
nav button{padding:11px 14px;border-radius:8px;color:#c5cec8;font-weight:500}
nav button:hover,nav button[aria-current=true]{color:white;background:#2c4036}
nav button[aria-current=true] svg{color:#abf2c8}
.local{margin:auto 10px 0;font-size:12px;color:#becdc4}
.dot{display:inline-block;width:7px;height:7px;border-radius:100%;background:#79daa5;margin-right:6px}
main{margin-left:218px}
header{padding:18px 4%;border-bottom:1px solid var(--line);font-size:13px;background:white}
header span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:rtl;text-align:left}
header button{font-weight:550;white-space:nowrap}
.wrap{padding:36px 4% 64px;max-width:1700px;margin:auto}
h1{font-size:32px;line-height:1.2;letter-spacing:-1.3px;font-weight:650}
h2{font-size:17px;letter-spacing:-.4px}
h3{font-size:15px;overflow-wrap:anywhere;letter-spacing:-.25px}
.sub,small,.desc,.path,.empty,header{color:var(--muted)}
.sub{margin:7px 0 26px}
.tools,.line{justify-content:space-between}
.tools{flex-wrap:wrap;margin-bottom:20px}
.filters{gap:2px;background:#e8ebe8;border-radius:10px;padding:4px}
.filters button{padding:6px 11px;font-size:13px;border-radius:7px;font-weight:550}
.filters button[aria-pressed=true]{background:white;box-shadow:0 1px 3px #162b2021}
.filters span{opacity:.68;margin-left:4px;font-size:12px}
.search,select{border:1px solid #d5dad6;background:white;padding:9px 12px;border-radius:9px;font-size:13px}
.search input{border:0;min-width:0;width:190px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(315px,100%),1fr));gap:16px}
article,.panel,.empty{background:white;border:1px solid var(--line);border-radius:14px;padding:20px;box-shadow:0 2px 3px #182e1d04;min-width:0}
article{display:flex;flex-direction:column;gap:14px}
article:hover{border-color:#b8c6bd}
.symbol{background:#e2f5eb;color:var(--accent)}
.user .symbol{background:#eef0fd;color:#5857a3}
.off .symbol{background:#eef0ee;color:#727b74}
.tags{font-size:11px;font-weight:550;color:var(--muted);gap:6px;flex-wrap:wrap}
.tags span{border-radius:5px;padding:3px 7px;background:#f2f4f2}
.desc{font-size:13px;margin:6px 0 0;overflow-wrap:anywhere;white-space:normal}
.path{display:block;text-align:left;font:12px/1.55 ui-monospace,monospace;overflow-wrap:anywhere;margin-top:auto}
footer{padding-top:14px;border-top:1px solid #edf0ed;font-size:12px}
.switch{font-weight:550;gap:8px}
.switch i{border-radius:16px;background:#a4aaa8;padding:3px;width:33px;display:flex}
.switch i:after{content:"";border-radius:50%;width:13px;height:13px;background:white}
.switch[aria-checked=true]{color:var(--accent)}
.switch[aria-checked=true] i{background:#198459;justify-content:flex-end}
.switch:disabled{opacity:.65;cursor:default}
.note{font-size:12px;color:#915500}
.empty{text-align:center;grid-column:1/-1;padding:44px 16px}
[hidden]{display:none!important}
.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr));gap:14px;margin-bottom:16px}
.panel strong{display:block;font-size:25px;letter-spacing:-1px;margin-top:8px}
.panel small{font-size:13px}
.panel+.panel.block,.block{margin-top:16px;overflow:auto}
.chart{height:120px;display:flex;gap:5px;align-items:end;margin:16px 0 7px;border-bottom:1px solid var(--line)}
.bar{flex:1;background:#329469;border-radius:4px 4px 0 0}
progress{width:100%;accent-color:var(--accent)}
table{border-collapse:collapse;width:100%;text-align:right;font-size:13px;margin-top:14px}
td,th{padding:10px 8px;white-space:nowrap;border-top:1px solid var(--line)}
th{font-weight:500;color:var(--muted)}
td:first-child,th:first-child{text-align:left;padding-left:0}
#notice{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--ink);color:white;padding:12px 18px;border-radius:10px;z-index:1}
.selection{justify-content:flex-start;flex-wrap:wrap;margin-bottom:16px;padding:12px;border:1px solid var(--line);border-radius:10px;background:white}
.selection label,.selection output{font-size:13px;font-weight:550}
.selection button,.confirm,.cancel{padding:5px 9px;border:1px solid var(--line);border-radius:6px}
.selection button:disabled{opacity:.55;cursor:default}
.remove,[data-batch=remove],.confirm{color:#932f2f}
article[data-selected=true]{outline:2px solid var(--accent);outline-offset:-2px}
dialog{max-width:min(95vw,680px);width:100%;border:1px solid var(--line);border-radius:14px;padding:22px;color:var(--ink)}
dialog::backdrop{background:#17231e8c}
dialog ul{max-height:50vh;overflow:auto;overflow-wrap:anywhere;padding-left:22px}
dialog .row{justify-content:flex-end}
.skill-card{background:var(--scope-bg);border-inline-start:3px solid var(--scope-accent)}
.skill-card[data-scope=Project]{--scope-accent:#146646;--scope-bg:#f2faf5;--scope-badge:#dcefe4}
.skill-card[data-scope=User]{--scope-accent:#5857a3;--scope-bg:#f5f4fc;--scope-badge:#e9e7fa}
.skill-card[data-scope=System]{--scope-accent:#475569;--scope-bg:#f5f7fa;--scope-badge:#e4e9ef}
.skill-card[data-scope=Folder]{--scope-accent:#865711;--scope-bg:#fffaee;--scope-badge:#f6e8c9}
.skill-card .symbol,.skill-card .scope-badge{background:var(--scope-badge);color:var(--scope-accent)}
.skill-card:hover,.skill-card:focus-within{border-color:var(--scope-accent)}
.skill-card[data-selected=true]{outline-color:var(--scope-accent)}
.skill-card.off .desc{color:#59645e}
.skill-card.off .switch{color:#515b55}
.skill-select,#select-skills{accent-color:var(--scope-accent,var(--accent));width:16px;height:16px;margin:0;vertical-align:middle}
.skill-card .tags{margin-inline-start:auto}
.skill-meta{display:grid;gap:6px;font-size:12px;min-width:0;color:var(--muted)}
.source-line{overflow-wrap:anywhere}
.source-line strong{color:var(--scope-accent)}
.agent-tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.agent-badge{background:#ffffffb8;border:1px solid var(--line);border-radius:5px;padding:1px 5px;color:#38443d;overflow-wrap:anywhere}
.tools .row,.skill-card footer{flex-wrap:wrap}
.install-panel{margin-bottom:20px;padding:14px 18px}
.install-panel summary{cursor:pointer;font-weight:650;font-size:16px}
.install-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:22px;margin-top:16px}
.install-grid section{display:grid;align-content:start;gap:10px;min-width:0}
.install-grid form{display:grid;gap:8px}
.install-grid form label:not(.shared-item){display:grid;gap:3px;font-size:13px;font-weight:550}
.install-grid form input:not([type=checkbox]){width:100%;border:1px solid var(--line);border-radius:8px;padding:8px 10px}
.shared-items{max-height:230px;overflow:auto;border:1px solid var(--line);border-radius:8px}
.shared-item{display:flex;gap:8px;align-items:center;padding:5px 8px;overflow-wrap:anywhere}
.shared-item small{margin-inline-start:auto}
.install-action,#find-results button{padding:7px 10px;border:1px solid var(--line);border-radius:7px;background:#f2f7f3;text-align:left;width:fit-content}
.find-actions{flex-wrap:wrap}
#find-results{display:flex;gap:6px;flex-wrap:wrap}
#find-results button{overflow-wrap:anywhere}
#install-status:not(:empty){margin-top:12px;font-size:13px;overflow-wrap:anywhere}
@media(max-width:900px){
aside{position:static;width:auto;padding:14px 4%;gap:12px}
nav{margin:0;display:flex}
nav button{padding:8px;gap:6px;font-size:13px}
main{margin:0}.local{display:none}.wrap{padding-top:24px}
}
@media(max-width:560px){
.tools .row,.search{width:100%}.filters{justify-content:space-between;width:100%}.filters button{padding:6px}
.search input{width:100%}h1{font-size:26px}.grid{gap:12px}
}
`;
