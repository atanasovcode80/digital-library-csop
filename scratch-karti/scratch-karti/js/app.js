{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`);
const rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='scratch-karti-draft';
let S={theme:'talk',level:3,nh:0,nb:1,count:6,title:'',cards:[],own:[],two:false,cut:false,teacher:true},undo=[],store=null,docs=[],downloads=null,seq=0;
const open=new Set(); // карти с отворени настройки
const themes=()=>[...THEMES.map(([id,name,bgs,heroes,group])=>({id,name,bgs,heroes,group:group||'fun'})),...S.own];
const theme=()=>GAMES[S.theme.slice(5)]&&S.theme.startsWith('game:')?{...themes()[0],id:S.theme,name:GAMES[S.theme.slice(5)].name}:themes().find(t=>t.id===S.theme)||themes()[0];
let mt;const say=(t,ms=4500)=>{$('msg').textContent=t;clearTimeout(mt);if(ms)mt=setTimeout(()=>$('msg').textContent='',ms)};
const draft=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const keep=()=>{undo.push(JSON.stringify({cards:S.cards,title:S.title,level:S.level}));if(undo.length>30)undo.shift();$('undo').disabled=false};
const opt=(v,l,on)=>`<option value="${esc(v)}"${on?' selected':''}>${esc(l)}</option>`;
const WORDS={before:['Здравей!','Здравей!','Хайде!'],after:['Ура!','Успях!','Готово!']};

// Проверява данни от черновата или библиотеката
function fix(c){
  if(c?.g){
    const G=GAMES[c.g.k],step=+c.step;if(!G||!(step>=-1&&step<G.steps.length+G.plus.length))return null;
    const [name,bg,r,v]=G.skins[+c.g.skin]||G.skins[0],R={},V={};
    for(const k in r)R[k]=HERO.has(c.g.r?.[k])?c.g.r[k]:r[k];for(const k in v||{})V[k]=clip(c.g.v?.[k],40)||v[k];
    const g={k:c.g.k,skin:+c.g.skin||0,name:clip(c.g.name,40)||name,bg:c.g.bg==='maze'||BGS.includes(c.g.bg)?c.g.bg:bg,r:R,v:V};if([1,2,3,4,5].includes(c.g.lv))g.lv=c.g.lv;
    return {id:++seq,g,step,level:g.lv||G.level,hero:step<0?R.a:R[stepOf({g,step})[0]],bg:g.bg,title:String(c.title||'').slice(0,40)};
  }
  if(!c||!HERO.has(c.hero)||!BGS.includes(c.bg))return null;
  const o={id:++seq,cos:+c.cos||0,cos2:+c.cos2||0,cos3:+c.cos3||0,hero:c.hero,bg:c.bg,ev:EVENTS[c.ev]?c.ev:'flag',say:clean(c.say),title:String(c.title||'').slice(0,40),name:String(c.name||'').slice(0,40),story:String(c.story||''),lines:(c.lines||[]).slice(0,6).map(l=>String(l).slice(0,24))};
  if(HERO.has(c.hero2)){o.hero2=c.hero2;if(HERO.has(c.hero3))o.hero3=c.hero3}
  if(BGS.includes(c.bg2)){o.bg2=c.bg2;if(BGS.includes(c.bg3))o.bg3=c.bg3}
  if(c.v===2){o.v=2;o.mu=!!c.mu;o.raw=!!c.raw}
  o.level=Math.max(minLevel(o),[1,2,3,4,5].includes(+c.level)?+c.level:3);const a=actsFor(o.v?5:o.level);o.act=a.includes(c.act)?c.act:a[0];if(o.act==='pose'&&HERO.get(o.hero).cos.length<2)o.act='walk';if(/^(place|trip)/.test(o.story))o.story='';return o;
}
// Сюжети: за темата, а ако няма, общите
const storiesOf=(id,kind)=>(STORIES[id]||STORIES.any)[kind].map((s,i)=>({key:[STORIES[id]?id:'any',kind,i].join('.'),s}));
const storyBy=key=>{const [t,k,i]=String(key).split('.');return STORIES[t]?.[k]?.[i]};
// Ключ: тема.вид.номер.вариант
const baseOf=k=>String(k).split('.').slice(0,3).join('.');
const told=key=>{const s=storyBy(key);return s&&JSON.parse(res(JSON.stringify(s),+String(key).split('.')[3]||0))};
const pickOf=b=>baseOf(b)+'.'+rnd(variants(storyBy(b)));
const kindOf=c=>c.bg2?'trip':'place';
function tell(c,key){ // слага репликите на сюжета според броя герои
  const s=told(key);if(!s)return c;const [title,,m,d,x]=s;c.story=key;c.name=title;
  c.lines=c.hero3?[d[0],d[1],x[0],d[2],d[3],x[1]]:c.hero2?[...d]:[...m];return c;
}
const gameKey=()=>S.theme.startsWith('game:')&&GAMES[S.theme.slice(5)]?S.theme.slice(5):'';
const makeGame=(k,skin,from)=>{const [name,bg]=GAMES[k].skins[skin],g={...(from||{k,skin,name,bg}),lv:S.level||3};return [-1,...stepsOf(g)].map(step=>fix({g:structuredClone(g),step}))};
// Същите карти, друга трудност: героите, сцените и сюжетите остават
const MUTE=['d','m','o','l'];
function toLevel(c,level){const q={...c,level,v:2};if(c.v!==2)q.mu=!c.hero2&&!c.bg2&&MUTE.includes(HERO.get(c.hero).cat);if(!actsFor(5).includes(q.act)||(q.mu&&q.act==='jump'))q.act=q.mu?'rise':'walk';
  if(isStory(q)&&!q.lines.length)tell(q,pickOf(storiesOf(S.theme,kindOf(q))[0].key));return Object.assign(fix(q),{id:c.id})}
function relevel(){const done=new Set(),n=S.cards.length;S.cards=S.cards.flatMap((c,i)=>{if(!c.g)return [toLevel(c,S.level||Math.min(5,1+Math.floor(i*5/n)))];if(done.has(c.g.k))return [];done.add(c.g.k);return makeGame(c.g.k,c.g.skin,c.g)})}
// Помни какво вече е давано във всяка тема, за да не се повтаря, докато не минат всички сюжети
const SEEN='scratch-karti-seen';let seen={};try{seen=JSON.parse(localStorage.getItem(SEEN))||{}}catch{}
function pickStory(id,kind,used){
  const src=storiesOf(id,kind),all=[...src,...(kind==='trip'&&src[0].key.split('.')[0]!=='any'?storiesOf('any',kind):[])].flatMap(q=>Array.from({length:variants(q.s)},(_,v)=>({key:q.key+'.'+v,base:q.key}))),S0=seen[id+'.'+kind]||=[];
  let free=all.filter(q=>!S0.includes(q.key)&&!used.keys.has(q.key));
  if(!free.length){S0.length=0;free=all.filter(q=>!used.keys.has(q.key));if(!free.length)free=all}
  const w=q=>(used.base[q.base]||0)*1000+(q.base.startsWith('any')&&STORIES[id]?500:0)+S0.filter(k=>baseOf(k)===q.base).length,m=Math.min(...free.map(w)),q=shuffle(free.filter(q=>w(q)===m))[0];
  S0.push(q.key);used.keys.add(q.key);used.base[q.base]=(used.base[q.base]||0)+1;try{localStorage.setItem(SEEN,JSON.stringify(seen))}catch{}
  return {key:q.key,s:told(q.key)};
}
const TALK={day:['p'],own:['p','a','f','v'],fun:['a','f','p','v']};
function make(n,fresh){
  const t=theme(),own=t.group==='own',day=!['own','fun'].includes(t.group)&&!['winter','party'].includes(t.id),as={},next=(k,src)=>{as[k]=as[k]?.length?as[k]:shuffle(src);return as[k].pop()};
  const used={keys:new Set(),base:{},hero:{}};
  if(!fresh)for(const c of S.cards)if(!c.g){for(const h of heroesOf(c))used.hero[h]=(used.hero[h]||0)+1;if(c.story){used.keys.add(c.story);used.base[baseOf(c.story)]=(used.base[baseOf(c.story)]||0)+1}}
  const talkers=t.heroes.filter(h=>(VOICE[t.id]||TALK[t.group]||TALK.day).includes(HERO.get(h).cat));
  const take=(pool,not)=>{const p=pool.filter(h=>!not.includes(h)),m=Math.min(...p.map(h=>used.hero[h]||0)),h=shuffle(p.filter(h=>(used.hero[h]||0)===m))[0];used.hero[h]=(used.hero[h]||0)+1;return h};
  return Array.from({length:n},(_,i)=>{
    const nb=Math.min(S.nb||[1,2,1,3][i%4],own?t.bgs.length:3),level=S.level||Math.min(5,1+Math.floor(i*5/n));let nh=S.nh||[2,1,2,3][i%4];
    const st=pickStory(t.id,nb>1?'trip':'place',used),must=nh>1||nb>1||level>2,src=must&&talkers.length?talkers:t.heroes;
    let bg=[].concat(st.s[1]).filter(Boolean);if(nb===1)bg=bg.slice(0,1);
    const lead=t.id==='diver'?src.slice(0,2):src,OK=bs=>src.filter(h=>own||fits(h,bs));
    let hero;if(!bg.length){hero=take(lead,[]);const p=[...new Set([...t.bgs,...(own?[]:FIT[hero]||[])])].filter(b=>own||fits(hero,[b]));for(let z=0;z<12&&(!z||OK(bg).length<nh);z++){let q=shuffle([...p]);if(z>5)q=q.filter(b=>NOPE.includes(b)===NOPE.includes(q[0]));bg=Array.from({length:nb},(_,j)=>q[j%q.length])}}
    else{bg=bg.slice(0,nb);const p=OK(bg);hero=take(t.id==='diver'?lead:p.length?p:src,[])}
    const hs=[hero],pool=OK(bg);while(hs.length<nh){const p=pool.filter(h=>!hs.includes(h));if(!p.length)break;hs.push(take(p,[]))}
    const H=HERO.get(hero),can=a=>a!=='pose'||H.cos.length>1,human=day&&talkers.includes(hero);
    const mu=!talkers.includes(hero)&&hs.length===1&&nb===1;
    let act=human?next('d',['walk','jump','pose','walk']):next('a',mu?['walk','color','grow','rise','spin','pose']:actsFor(5));
    if(!can(act)||(act==='color'&&PALE.has(hero)))act='walk';
    return fix(tell({v:2,mu,hero,hero2:hs[1]||'',hero3:hs[2]||'',bg:bg[0],bg2:bg[1]||'',bg3:bg[2]||'',level,act,ev:next('e',['flag','flag','click','space']),say:st.s[2][0]},st.key));
  });
}
let tab='';
const LEVEL=['От лесно към трудно в един комплект.','Най-краткото: по една реплика или едно действие.','Кратка история: реплика и движение, или кратък разговор.','Цялата история: начало, движение и край, или целият разговор.','Цялата история с повече блокове и звук.','Най-дългата версия: още движение и звук.'];
function drawThemes(){
  $('lvl').textContent=(S.level?S.level===1?'1 звезда. ':S.level+' звезди. ':'Смесена. ')+LEVEL[S.level];
  const tile=t=>`<button class="th" data-t="${esc(t.id)}" aria-pressed="${t.id===S.theme}"><span class="im" style="background-image:url(${bgThumb(t.bgs[0])})"><img alt="" src="${heroThumb(t.heroes[0])}"></span><b>${esc(t.name)}</b></button>`,by=g=>themes().filter(t=>t.group===g).map(tile).join('');
  const cur=tab||(gameKey()?'game':theme().group),T=GROUPS,sec=k=>`<section id="sec-${k}"${k===cur?'':' hidden'}>`;
  $('themes').innerHTML=`<div class="tabs" role="group" aria-label="Раздели">${Object.entries(T).map(([k,l])=>`<button data-tab="${k}" aria-pressed="${k===cur}">${l}</button>`).join('')}</div>${sec('day')}<div class="ts">${by('day')}</div></section>${Object.keys(T).filter(k=>!['day','game','own'].includes(k)).map(k=>`${sec(k)}<div class="ts">${by(k)}</div></section>`).join('')}${sec('game')}<p>Всяка игра е поредица от карти: подготовка и после стъпка по стъпка в един проект. Най-лесните игри са първи. Трудност 1–2: лека игра без точки. 3–4: пълна игра. 5: с добавка.</p><div class="ts">${Object.entries(GAMES).map(([k,G])=>{const s=G.skins[0],h=Object.values(s[2]);return `<button class="th g" data-t="game:${k}" aria-pressed="${S.theme==='game:'+k}"><span class="im" style="${s[1]==='maze'?'background:linear-gradient(90deg,#fff 27%,#00f 27% 31%,#fff 31% 65%,#00f 65% 69%,#fff 69%)':`background-image:url(${bgThumb(s[1])})`}"><img alt="" src="${heroThumb(h[0])}">${h[1]?`<img alt="" src="${heroThumb(h[1])}">`:''}</span><b>${esc(G.name)}<small>карти: ${1+stepsOf({k,lv:S.level||3}).length}</small></b></button>`}).join('')}</div></section>${sec('own')}<div class="ts">${by('own')}<button class="th new" id="newt"><span class="im" aria-hidden="true">+</span><b>Нова тема</b></button></div></section>`;
}
const heroOpts=(v,none)=>{const t=theme(),g=(l,a)=>`<optgroup label="${esc(l)}">${a.map(h=>opt(h,HERO.get(h).d,h===v)).join('')}</optgroup>`;
  return (none?opt('','няма',!v):'')+g('За тази тема',t.heroes)+Object.entries(CATS).map(([k,l])=>g(l,[...HERO.values()].filter(h=>h.cat===k&&!t.heroes.includes(h.name)).map(h=>h.name))).join('')};
function fields(c){
  if(c.g)return `<details${open.has(c.id)?' open':''}><summary>Промени заглавието</summary><div class="f"><label style="grid-column:1/-1">Заглавие<input id="title-${c.id}" data-k="title" maxlength="40" value="${esc(c.title)}" placeholder="${esc(gameTitle(c))}"></label></div></details><div class="b"><button class="zb">Цял екран</button><button data-do="up">Напред</button><button data-do="down">Назад</button><button data-do="del">Махни</button></div>`;
  return `<details${open.has(c.id)?' open':''}><summary>Промени картата</summary>${open.has(c.id)?body(c):''}</details>
<div class="b"><button class="zb">Цял екран</button><button data-do="new">Друга карта</button><button data-do="up" aria-label="Премести по-напред">Напред</button><button data-do="down" aria-label="Премести по-назад">Назад</button><button data-do="del">Махни</button></div>`;
}
function body(c){
  const bgOpts=(v,none)=>(none?opt('','няма',!v):'')+`<optgroup label="За тази тема">${theme().bgs.map(b=>opt(b,b,b===v)).join('')}</optgroup><optgroup label="Всички сцени">${BGS.filter(b=>!theme().bgs.includes(b)).map(b=>opt(b,b,b===v)).join('')}</optgroup>`,story=isStory(c),many=c.hero2||c.bg2;
  const st=many||story?[...storiesOf(S.theme,kindOf(c)),...(STORIES[S.theme]?storiesOf('any',kindOf(c)):[])]:[];if(story&&storyBy(c.story)&&!st.some(q=>q.key===baseOf(c.story)))st.unshift({key:baseOf(c.story),s:storyBy(c.story)});
  const cosSel=(h,k,i)=>{const L=HERO.get(h).cos;return L.length>1?f(k,'Костюм: '+esc(HERO.get(h).d),sel(k,L.map((q,j)=>opt(j,(j+1)+'. '+q[0],j===cosOf(c,i))).join(''))):''};
  const f=(k,l,h)=>`<label>${l}${h}</label>`,sel=(k,o)=>`<select id="${k}-${c.id}" data-k="${k}">${o}</select>`;
  return `<div class="f">${f('hero','Герой',sel('hero',heroOpts(c.hero)))}${f('bg','Сцена',sel('bg',bgOpts(c.bg)))}
${f('hero2','Втори герой',sel('hero2',heroOpts(c.hero2,1)))}${f('bg2','Втора сцена',sel('bg2',bgOpts(c.bg2,1)))}
${c.hero2||c.bg2?(c.hero2?f('hero3','Трети герой',sel('hero3',heroOpts(c.hero3,1))):'<span></span>')+(c.bg2?f('bg3','Трета сцена',sel('bg3',bgOpts(c.bg3,1))):'<span></span>'):''}
<div class="ln">${heroesOf(c).map((h,i)=>cosSel(h,['cos','cos2','cos3'][i],i)).join('')}</div>
${f('level','Трудност',sel('level',[1,2,3,4,5].filter(l=>l>=minLevel(c)).map(l=>opt(l,l===1?'1 звезда':l+' звезди',l===c.level)).join('')))}${usesAct(c)?f('act','Какво прави',sel('act',actsFor(c.v===2?5:c.level).filter(a=>a!=='pose'||HERO.get(c.hero).cos.length>1).map(a=>opt(a,ACTS[a],a===c.act)).join(''))):''}${story?f('story','Сюжет',sel('story',st.map(q=>opt(q.key,res(q.s[0],+c.story.split('.')[3]||0),q.key===baseOf(c.story))).join(''))):''}
${c.hero2?'':f('ev','Как се пуска',sel('ev',Object.entries(EVENTS).map(([k,l])=>opt(k,l,k===c.ev)).join('')))}${usesSay(c)?f('say','Какво казва',`<input id="say-${c.id}" data-k="say" maxlength="24" value="${esc(c.say)}">`):''}
${story?`<div class="ln">${Array.from({length:nLines(c)},(_,i)=>f('','Реплика '+(i+1)+': '+esc(HERO.get(heroesOf(c)[i%heroesOf(c).length]).d),`<input id="line${i}-${c.id}" data-k="line" data-i="${i}" maxlength="24" value="${esc(lineOf(c,i))}">`)).join('')}</div>`:''}
<label style="grid-column:1/-1">Заглавие<input id="title-${c.id}" data-k="title" maxlength="40" value="${esc(c.title)}" placeholder="${esc(titleOf({...c,title:''}))}"></label></div>`;
}
// Карта на цял екран: за интерактивен дисплей. Сменя се с бутони, стрелки или плъзгане с пръст
let vi=0,vr=0;
async function show(i){
  vi=(i+S.cards.length)%S.cards.length;const r=++vr,c=S.cards[vi],off=document.createElement('canvas'),k=Math.min(3,Math.max(1.5,innerWidth*(devicePixelRatio||1)/W));off.width=W*k;off.height=H*k;const x=off.getContext('2d');x.scale(k,k);
  $('vn').textContent=`${vi+1} от ${S.cards.length}`;await drawCard(x,c,vi+1);if(r!==vr)return;const v=$('vc');v.width=off.width;v.height=off.height;v.getContext('2d').drawImage(off,0,0);v.setAttribute('aria-label',`Карта ${vi+1}: ${titleOf(c)}`)}
$('cards').addEventListener('click',e=>{const b=e.target.closest('.big,.zb');if(!b)return;$('view').showModal();show(S.cards.findIndex(c=>c.id==b.closest('.card').dataset.id))});
$('vp').onclick=()=>show(vi-1);$('vx').onclick=()=>show(vi+1);$('vq').onclick=()=>$('view').close();
$('view').onkeydown=e=>{if(e.key==='ArrowLeft')show(vi-1);if(e.key==='ArrowRight')show(vi+1)};
let px=null;$('vc').onpointerdown=e=>px=e.clientX;$('vc').onpointerup=e=>{if(px!==null&&Math.abs(e.clientX-px)>60)show(vi+(e.clientX<px?1:-1));px=null};$('vc').onpointercancel=()=>px=null;
const runs=new WeakMap();
$('cards').addEventListener('toggle',e=>{const d=e.target,id=+d.closest('.card')?.dataset.id;d.open?open.add(id):open.delete(id);if(d.open&&!d.querySelector('.f')){const c=S.cards.find(c=>c.id===id);if(c)d.insertAdjacentHTML('beforeend',body(c))}},true);
async function paint(el,c){
  const cv=el.querySelector('canvas'),r=(runs.get(cv)||0)+1;runs.set(cv,r);
  const off=document.createElement('canvas');off.width=W*1.5;off.height=H*1.5;const x=off.getContext('2d');x.scale(1.5,1.5);
  try{await drawCard(x,c,S.cards.indexOf(c)+1)}catch(e){console.error(e);say('Една картинка не се зареди. Презаредете страницата.');return}
  if(runs.get(cv)!==r)return;cv.width=off.width;cv.height=off.height;cv.getContext('2d').drawImage(off,0,0);
  cv.setAttribute('aria-label',`Карта ${S.cards.indexOf(c)+1}: ${titleOf(c)}`);
}
// Настройки на цялата игра: вариант, герои, сцена, текстове
const gameCards=k=>S.cards.filter(c=>c.g?.k===k);
function drawPanel(){
  $('gm').innerHTML=[...new Set(S.cards.filter(c=>c.g).map(c=>c.g.k))].map(k=>{
    const G=GAMES[k],g=gameCards(k)[0].g,f=(l,h)=>`<label>${l}${h}</label>`,sel=(q,o)=>`<select id="g-${k}-${q}" data-g="${k}" data-q="${q}">${o}</select>`;
    const N={a:'Герой 1',b:'Герой 2',c:'Герой 3',d:'Герой 4'};
    return `<section><h2>${esc(G.name)}</h2><div class="gf">${f('Вариант',sel('skin',G.skins.map((s,i)=>opt(i,s[0],i===g.skin)).join('')))}${g.bg==='maze'?'':f('Сцена',sel('bg',BGS.map(b=>opt(b,b,b===g.bg)).join('')))}${gameRoles(g).map(r=>f(N[r],sel('r.'+r,heroOpts(g.r[r])))).join('')}${Object.keys(g.v).map(v=>f(v[0]==='q'?'Въпрос '+v[1]:G.steps.some(s=>s[4].some(l=>l.includes('ask')))?'Отговор '+v[1]:'Поздрав',`<input id="g-${k}-v.${v}" data-g="${k}" data-q="v.${v}" maxlength="40" value="${esc(g.v[v])}">`)).join('')}</div></section>`}).join('');
}
$('gm').onchange=e=>{
  const {g:k,q}=e.target.dataset;if(!q)return;keep();const val=e.target.value;
  if(q==='skin'){const s=GAMES[k].skins[+val],was=gameCards(k)[0].g.name;S.cards=S.cards.map(c=>c.g?.k===k?{...fix({g:{k,skin:+val,name:s[0],bg:s[1],lv:c.g.lv},step:c.step,title:c.title}),id:c.id}:c);if(S.title===was)S.title=s[0];$('title').value=S.title}
  else{const [p,x]=q.split('.');for(const c of gameCards(k)){if(p==='bg')c.g.bg=c.bg=val;else c.g[p][x]=p==='v'?clip(val,40)||c.g.v[x]:val;c.hero=c.step<0?c.g.r.a:c.g.r[stepOf(c)[0]]}}
  drawCards();
};
function drawCards(){
  drawPanel();
  const act=document.activeElement?.id;
  $('cards').innerHTML=S.cards.map(c=>`<article class="card" data-id="${c.id}"><button class="big" title="Покажи на цял екран"><canvas role="img"></canvas></button>${fields(c)}</article>`).join('')||'<p>Няма карти. Натиснете „Направи нови карти“.</p>';
  S.cards.forEach(c=>paint(document.querySelector(`.card[data-id="${c.id}"]`),c));if(act)$(act)?.focus();draft();
}
function all(){for(const k of ['nh','nb'])$(k).value=S[k];$('level').value=S.level;$('count').value=S.count;$('title').value=S.title;for(const k of ['two','cut','teacher'])$(k).checked=S[k];drawThemes();drawCards()}
let lastSkin={};
function regen(){
  const k=gameKey();if(S.cards.length)keep();
  if(k){lastSkin[k]=((lastSkin[k]??-1)+1)%GAMES[k].skins.length;S.cards=makeGame(k,lastSkin[k]);S.title=S.cards[0].g.name;$('title').value=S.title;drawCards();return say(`Игра: ${S.title}, карти: ${S.cards.length}. „Направи нови карти“ дава друг вариант.`,7000)}
  S.cards=make(S.count,true);S.title=theme().name;$('title').value=S.title;drawCards();say(`Готово: ${theme().name}, ${S.cards.length===1?'1 карта':S.cards.length+' карти'}, ${S.level?S.level===1?'1 звезда':S.level+' звезди':'смесена трудност'}. Вижте по-долу.`)}

$('count').innerHTML=[1,2,3,4,5,6,7,8,9,10,12].map(n=>opt(n,n)).join('');
$('themes').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;drawThemes();document.querySelector(`[data-tab=${tab}]`).focus();return}if(b.id==='newt')return openTheme();S.theme=b.dataset.t;drawThemes();document.querySelector('.th[aria-pressed=true]')?.focus();regen()};
// Всеки избор горе действа веднага. Старите карти се връщат с „Върни назад“
const stars=l=>l===1?'1 звезда':l+' звезди';
$('level').onchange=e=>{keep();S.level=+e.target.value;drawThemes();if(!S.cards.length)return regen();relevel();drawCards();say(`${S.level?stars(S.level):'Смесена трудност'}: `+(gameKey()?`същата игра, ${S.cards.length} карти.`:'същите сюжети, друг брой блокове.'),7000)};
$('count').onchange=e=>{S.count=+e.target.value;if(gameKey()||S.cards.some(c=>c.g)||!S.cards.length){draft();return gameKey()?say('Игрите имат свой брой карти. Този избор важи за темите.',7000):regen()}
  keep();const n=S.count-S.cards.length;if(n<0)S.cards.length=S.count;else S.cards.push(...make(n));if(!S.level)relevel();drawCards();say(`Карти: ${S.cards.length}.`)};
for(const k of ['nh','nb'])$(k).onchange=e=>{S[k]=+e.target.value;if(!gameKey())return regen();draft();say('Игрите имат свои герои и сцени. Този избор важи за темите.',7000)};
$('make').onclick=regen;
$('title').oninput=e=>{S.title=e.target.value;draft()};
for(const k of ['two','cut','teacher'])$(k).onchange=e=>{S[k]=e.target.checked;draft()};
$('undo').onclick=()=>{const p=undo.pop();if(p)Object.assign(S,JSON.parse(p));$('undo').disabled=!undo.length;$('title').value=S.title;$('level').value=S.level;drawThemes();drawCards()};
$('add').onclick=()=>{const k=gameKey();if(k&&gameCards(k).length){const have=gameCards(k).map(c=>c.step),miss=[-1,...stepsOf(gameCards(k)[0].g)].find(s=>!have.includes(s));if(miss===undefined)return say('Всички карти от играта вече са тук.');keep();const g=gameCards(k)[0].g;S.cards.push(fix({g:structuredClone(g),step:miss}));return drawCards()}keep();S.cards.push(...make(1));drawCards();$('cards').lastElementChild.scrollIntoView({block:'center'})};
$('cards').onchange=e=>{
  const el=e.target.closest('.card'),k=e.target.dataset.k,c=S.cards.find(c=>c.id==el?.dataset.id);if(!c||!k||['say','title','line'].includes(k))return;
  keep();if(k==='level'){S.cards[S.cards.indexOf(c)]=toLevel(c,+e.target.value);return drawCards()}
  c[k]=e.target.value;if(!c.hero2&&c.hero3){c.hero2=c.hero3;c.hero3=''}if(!c.bg2&&c.bg3){c.bg2=c.bg3;c.bg3=''}
  c.level=Math.max(c.level,minLevel(c));if(!actsFor(c.level).includes(c.act))c.act='walk';
  if(/^hero/.test(k))c[{hero:'cos',hero2:'cos2',hero3:'cos3'}[k]]=0;if(/^cos/.test(k))c[k]=+c[k];if(c.act==='pose'&&HERO.get(c.hero).cos.length<2)c.act='walk';
  if(k==='story'){const q=pickOf(c.story);tell(c,q);const b=[].concat(told(q)[1]).filter(Boolean);['bg','bg2','bg3'].forEach((n,i)=>{if(c[n]&&b[i])c[n]=b[i]})}
  else if(isStory(c)&&(/^(hero|bg)[23]$/.test(k)||!c.lines.length)){const l=storiesOf(S.theme,kindOf(c));tell(c,storyBy(c.story)&&c.story.includes('.'+kindOf(c)+'.')?c.story:pickOf(l[rnd(l.length)].key))}
  drawCards();
};
let tt;const typing=new Set();
$('cards').addEventListener('focusin',()=>typing.clear());
$('cards').oninput=e=>{
  const el=e.target.closest('.card'),k=e.target.dataset.k,c=S.cards.find(c=>c.id==el?.dataset.id);if(!c||!['say','title','line'].includes(k))return;
  if(!typing.has(e.target.id)){keep();typing.add(e.target.id)}
  if(k==='line'){while(c.lines.length<nLines(c))c.lines.push('Здравей!');const i=+e.target.dataset.i,j=lineIdx(c,i),v=clean(e.target.value);c.lines[j]=v;if(lineIdx(c,i)!==j){const now=Array.from({length:nLines(c)},(_,q)=>q===i?v:c.lines[lineIdx(c,q)]);now.forEach((l,q)=>c.lines[q]=l);c.raw=true}}else c[k]=k==='say'?clean(e.target.value):e.target.value.trim();draft();clearTimeout(tt);tt=setTimeout(()=>paint(el,c),250);
};
$('cards').onclick=e=>{
  const d=e.target.dataset.do;if(!d)return;const id=+e.target.closest('.card').dataset.id,i=S.cards.findIndex(c=>c.id===id),j=d==='up'?i-1:i+1;
  if((d==='up'||d==='down')&&!S.cards[j])return;keep();
  if(d==='del')S.cards.splice(i,1);
  else if(d==='new'){const l=[S.level,S.nh,S.nb],o=S.cards[i];S.level=o.level;S.nh=heroesOf(o).length;S.nb=bgsOf(o).length;const n=make(1)[0];[S.level,S.nh,S.nb]=l;S.cards[i]=n}
  else [S.cards[i],S.cards[j]]=[S.cards[j],S.cards[i]];
  drawCards();if(d==='up'||d==='down')document.querySelector(`.card[data-id="${id}"]`).scrollIntoView({block:'nearest'});
};

$('pdf').onclick=async()=>{
  if(!S.cards.length)return say('Първо направете поне една карта.');
  const b=$('pdf');b.disabled=true;
  try{
    const f=await makePDF(S,S,(a,n)=>say(`Правя PDF: ${a} от ${n}`,0)),filename=(S.title.replace(/[\\/:*?"<>|]/g,'').trim()||'Scratch карти')+'.pdf';
    if(downloads){await downloads.save({filename,data:f});say('PDF файлът е готов.')}
    else if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();say('PDF файлът е готов.')}
    else say('Свалянето не е достъпно тук. Отворете страницата в claude.ai през браузър.',9000);
  }catch(e){console.error(e);say(e?.code==='declined'?'Свалянето е отказано.':e?.code==='rate_limited'?'Изчакайте малко и опитайте пак.':'PDF файлът не се получи. Опитайте пак.',7000)}
  b.disabled=false;
};

// Моя тема
let P;
const chosen=()=>{const n=(a,one,many)=>a.length?`избрани ${a.length}`:`изберете колкото искате`;$('hh').textContent='Герои: '+n(P.heroes);$('hb').textContent='Сцени: '+n(P.bgs);
  $('mine').innerHTML=[...P.heroes.map(h=>`<button data-h="${esc(h)}" aria-label="Махни ${esc(HERO.get(h).d)}"><img alt="" src="${heroThumb(h)}">✕</button>`),...P.bgs.map(b=>`<button data-b="${esc(b)}" aria-label="Махни ${esc(b)}"><img alt="" src="${bgThumb(b)}">✕</button>`)].join('')};
const mark=()=>{for(const b of $('dlg').querySelectorAll('.pick button'))b.setAttribute('aria-pressed',b.dataset.h?P.heroes.includes(b.dataset.h):P.bgs.includes(b.dataset.b))};
const pics=()=>{
  $('ph').innerHTML=[...HERO.values()].map(h=>`<button data-h="${esc(h.name)}" data-c="${h.cat}" data-q="${esc((h.d+' '+h.name).toLowerCase())}"><img alt="" loading="lazy" src="${heroThumb(h.name)}">${esc(h.d)}<small>${esc(h.name)}${h.cos.length>1?`, костюми: ${h.cos.length}`:''}</small></button>`).join('');
  $('pb').innerHTML=BGS.map(b=>`<button data-b="${esc(b)}"><img alt="" loading="lazy" src="${bgThumb(b)}">${esc(b)}</button>`).join('');
  $('pc').innerHTML=opt('','Всички групи')+Object.entries(CATS).map(([k,l])=>opt(k,l)).join('')};
const sift=()=>{const q=$('pq').value.trim().toLowerCase(),c=$('pc').value;let n=0;for(const b of $('ph').children){b.hidden=!!((c&&b.dataset.c!==c)||(q&&!b.dataset.q.includes(q)));n+=!b.hidden}$('pn').textContent=n?'':'Няма такъв герой. Опитайте с друга дума.'};
$('pq').oninput=$('pc').onchange=sift;
function openTheme(){P={heroes:[],bgs:[]};$('tname').value='';$('dh').textContent='Нова тема';pics();$('pq').value='';sift();mark();chosen();$('dlg').showModal();$('dlg').scrollTop=0}
$('dlg').onclick=e=>{const b=e.target.closest('[data-h],[data-b]');if(!b)return;const a=b.dataset.h?P.heroes:P.bgs,v=b.dataset.h||b.dataset.b,i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);mark();chosen()};
$('tno').onclick=()=>$('dlg').close();
$('tok').onclick=async()=>{
  if(!P.heroes.length||!P.bgs.length)return $('dh').textContent='Изберете поне един герой и една сцена';
  $('dh').textContent='Моя тема';const t={group:'own',id:'own-'+Date.now(),name:$('tname').value.trim()||'Моя тема',heroes:P.heroes,bgs:P.bgs};
  $('dlg').close();tab='own';S.own.push(t);S.theme=t.id;drawThemes();regen();
  if(store)try{await store.doc(t.id).set({kind:'theme',name:t.name,heroes:t.heroes,bgs:t.bgs,at:Date.now()});say('Темата е запазена.')}catch(e){console.error(e);say('Темата работи сега, но не се запази.')}
};

// Библиотека
const goodTheme=(id,d)=>{const heroes=(d.heroes||[]).filter(h=>HERO.has(h)),bgs=(d.bgs||[]).filter(b=>BGS.includes(b));return heroes.length&&bgs.length?{id,group:'own',name:String(d.name||'Моя тема'),heroes,bgs}:null};
function drawSaved(){
  $('libmsg').textContent=docs.length?'Отворете комплект, за да го промените или разпечатате отново.':'Още няма запазени комплекти. Натиснете „Запази в библиотеката“ и картите ще останат тук.';
  $('saved').innerHTML=docs.map(({id,d})=>`<div class="sv" data-id="${esc(id)}"><b>${esc(d.kind==='theme'?'Тема: '+d.name:d.title)}</b><small>${d.kind==='theme'?'Герои: '+(d.heroes||[]).length:'Карти: '+(d.cards||[]).length}, ${esc(new Date(+d.at||0).toLocaleDateString('bg-BG'))}</small><div class="b"><button data-s="open">Отвори</button><button data-s="del">Изтрий</button></div></div>`).join('');
}
$('save').onclick=async()=>{
  if(!S.cards.length)return say('Няма карти за запазване.');
  if(!store)return say('Библиотеката не е достъпна тук. Картите остават като чернова в този браузър.',7000);
  $('save').disabled=true;const title=S.title.trim()||theme().name,old=docs.find(x=>x.d.kind==='set'&&x.d.title===title);
  try{await store.doc(old?old.id:'set-'+Date.now()).set({kind:'set',title,cards:S.cards.map(({id,...c})=>c),at:Date.now()});say(old?`„${title}“ е обновен.`:`„${title}“ е запазен.`)}catch(e){console.error(e);say('Не се запази. Опитайте пак.')}
  $('save').disabled=false;
};
$('saved').onclick=async e=>{
  const a=e.target.dataset.s;if(!a)return;const x=docs.find(q=>q.id===e.target.closest('.sv').dataset.id);if(!x)return;
  if(a==='del'){if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Наистина ли?';return}
    try{await store.doc(x.id).delete();if(x.d.kind==='theme'){S.own=S.own.filter(t=>t.id!==x.id);if(!themes().some(t=>t.id===S.theme))S.theme='talk';drawThemes();draft()}}catch{say('Не се изтри. Опитайте пак.')}return}
  if(x.d.kind==='theme'){tab='own';S.theme=x.id;drawThemes();regen()}
  else{keep();S.cards=(x.d.cards||[]).map(fix).filter(Boolean);S.title=x.d.title;$('title').value=S.title;drawCards()}
  $('tools').scrollIntoView();
};
async function connect(){
  const none='Библиотеката не е достъпна в този изглед. Работата ви остава като чернова в този браузър.';
  if(!window.claude?.use){$('libmsg').textContent=none;return}
  claude.use('downloads').then(d=>downloads=d);
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=await user?.id();
  if(!db||!id){$('libmsg').textContent=none;return}
  const col=db.collection('data/users/'+id),t=setTimeout(()=>$('libmsg').textContent='Библиотеката още не отговаря. Ще се появи тук, щом се свърже.',10000);
  col.onSnapshot(s=>{clearTimeout(t);store=col;docs=s.docs.map(q=>({id:q.id,d:q.data()})).sort((a,b)=>(b.d.at||0)-(a.d.at||0));
    for(const q of docs)if(q.d.kind==='theme'&&!S.own.some(o=>o.id===q.id)){const o=goodTheme(q.id,q.d);if(o)S.own.push(o)}drawThemes();drawSaved()},e=>{clearTimeout(t);store=null;console.error(e);$('libmsg').textContent=none});
}
async function start(d){
  try{await loadHeroes()}catch(e){console.error(e);say('Героите не се заредиха. Презаредете страницата.',0);return}
  let p=d?.cards?d:null;if(!p)try{p=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(p?.cards){S={...S,...p,own:(p.own||[]).map(t=>goodTheme(t.id,t)).filter(Boolean)};S.cards=p.cards.map(fix).filter(Boolean)}
  if(!S.cards.length){if(gameKey())S.theme='talk';S.title=theme().name;S.cards=make(S.count)}
  all();connect();
}
window.claude?.hot?.snapshot?.(()=>S);
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
