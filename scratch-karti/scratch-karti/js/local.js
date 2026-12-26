// Рисунките се зареждат от папка data, а библиотеката се пази в браузъра
const PACK={};
fetch=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='data/'+f.replace(/json$/,'js');s.onload=()=>{s.remove();ok({ok:true,json:async()=>PACK[f]})};s.onerror=()=>no(Error(f));document.head.append(s)});
(()=>{const K='scratch-karti-biblioteka',get=()=>JSON.parse(localStorage.getItem(K)||'{}'),subs=[],tell=()=>{const d=get(),docs=Object.keys(d).map(id=>({id,data:()=>d[id]}));subs.forEach(f=>f({docs}))},put=d=>{localStorage.setItem(K,JSON.stringify(d));tell()};
const db={collection:()=>({doc:id=>({set:async v=>{const d=get();d[id]=v;put(d)},delete:async()=>{const d=get();delete d[id];put(d)}}),onSnapshot:f=>{subs.push(f);tell()}})},
downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}};
window.claude={use:async n=>({db,downloads,user:{id:async()=>'tuk'}})[n]}})();
