// Сменяемите думи: всички списъци в един сюжет се въртят заедно
const res=(s,v)=>s.replace(/\{([^{}]*;[^{}]*)\}/g,(m,l)=>{const a=l.split(';');return a[v%a.length]});
const variants=s=>Math.max(1,...[...JSON.stringify(s).matchAll(/\{([^{}]*;[^{}]*)\}/g)].map(m=>m[1].split(';').length));
for(const t in MORE){
  const T=STORIES[t]||={place:[],trip:[]};
  for(const l of MORE[t].trim().split('\n')){
    const m=l.match(/^(.+?) @ ?(.*?): (.+)$/),p=s=>s.split(' / ').map(q=>q.trim()),[a,b,c]=m[3].split(' | ').map(p),any=m[2]==='*',bg=any?[]:m[2].split(' + ').filter(Boolean);
    T[any||bg.length>1?'trip':'place'].push([m[1],any||bg.length>1?bg:bg[0]||'',a,b,c]);
  }
}
