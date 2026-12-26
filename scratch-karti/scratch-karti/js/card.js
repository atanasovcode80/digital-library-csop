// Рисува картите върху canvas: същата рисунка се вижда на екрана и отива в PDF.
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const CAT={E:['Събития','#FFBF00'],L:['Външност','#9966FF'],M:['Движение','#4C97FF'],S:['Звук','#CF63CF'],K:['Контрол','#FFAB19'],T:['Сетива','#5CB1D6'],V:['Променливи','#FF8C1A']};
const ACTS={say:'поздравява',sound:'издава звук',walk:'се движи напред',color:'си сменя цвета',grow:'расте',rise:'се издига',spin:'се върти',jump:'скача',pose:'сменя костюма'};
// Бледи и сиви герои: ефектът „цвят“ почти не им личи
const PALE=new Set(['Rabbit','Hare','Polar Bear','Unicorn Running','Dinosaur3','Zebra','Snowman','Hen','Llama','Panther']);
const EVENTS={flag:'Зелено флагче',click:'Щракване върху героя',space:'Клавиш интервал'};
const actsFor=l=>l===1?['say','sound','walk','color','grow','rise','spin','pose']:['walk','color','grow','rise','spin','jump','pose'];
const cosOf=(c,h=0)=>{const i=+c[['cos','cos2','cos3'][h]]||0;return i<HERO.get(heroesOf(c)[h]).cos.length?i:0};
const AFTER=['rise','spin','jump'];
const clean=(s,n=24)=>String(s||'').replace(/[\[\]\\\n]/g,'').replace(/\s+v\s*$/,'').trim().slice(0,n)||'Здравей!';
const heroesOf=c=>[c.hero,c.hero2,c.hero3].filter(Boolean),bgsOf=c=>[c.bg,c.bg2,c.bg3].filter(Boolean);
// Картите до 3 звезди с 1 герой и 1 сцена са с действие. Останалите са сюжети с реплики.
// v:2 са картите със степени: сюжетът е един и същ, а трудността само добавя или маха блокове. mu: предмет, който не говори
const isStory=c=>c.v===2?!(c.mu&&!c.hero2&&!c.bg2):c.level>3||!!c.hero2||!!c.bg2;
const minLevel=c=>c.v===2?1:bgsOf(c).length;
const usesSay=c=>c.v!==2&&!isStory(c)&&(c.act==='say'||c.level===3);
function nLines(c){const H=heroesOf(c).length,B=bgsOf(c).length;if(!isStory(c))return 0;if(c.v===2)return H===1?B>1?B:c.level<3?1:2:c.level<2||(c.level===2&&(B<3||H>2))?H:2*H;if(H===1)return Math.max(2,B);return c.level<3?H:c.level===3&&B<3?H+1:2*H}
// В кратката версия не оставяме въпрос без отговор: вместо него героят казва следващата си реплика
const isQ=s=>/\?[“"»!)]*$/.test(String(s||'').trim());
function lineIdx(c,i){const H=heroesOf(c).length,l=c.lines||[];return c.v===2&&!c.raw&&nLines(c)===H&&(H===1&&!c.bg2||i>0)&&isQ(l[i])&&l[i+H]&&!isQ(l[i+H])?i+H:i}
const lineOf=(c,i)=>{const h=heroesOf(c);return clean(String(c.lines?.[lineIdx(c,i)]||'').replace('{аз}',HERO.get(h[i%h.length]).d))};
const sceneOfLine=(c,i)=>Math.floor(i*bgsOf(c).length/nLines(c));
const usesAct=c=>c.v===2?!isStory(c)||(!c.hero2&&c.level>(c.bg2?2:1)):!isStory(c)||(!c.hero2&&c.level>3);
const titleOf=c=>c.g?c.title||gameTitle(c):c.title||(isStory(c)&&(c.v===2||c.hero2||c.bg2)&&c.name)||HERO.get(c.hero).d+' '+ACTS[c.act];

// Блокове: [група, текст] или ['K','repeat (10)',[вътрешни блокове]]
const bSay=t=>['L',`say [${t}] for (2) seconds`],bSnd=h=>['S',`play sound (${HERO.get(h).sound} v) until done`],bWait=n=>['K',`wait (${n}) seconds`],bBg=b=>['L',`switch backdrop to (${b} v)`];
const bEv=e=>['E',{flag:'when flag clicked',click:'when this sprite clicked',space:'when [интервал v] key pressed'}[e]];
const COLOR=['L','change [цвят v] effect by (25)'],MOVE=['M','move (10) steps'],NEXT=['L','next costume'];
const mainOf=(act,one)=>({walk:MOVE,color:COLOR,grow:['L','change size by (10)'],rise:['M','change y by (10)'],spin:['M',`turn cw (${one?15:36}) degrees`],pose:NEXT}[act]);
function motion(act,hero,solo){
  if(act==='pose')return [['K','repeat (4)',[NEXT,bWait(1)]]];
  if(act==='jump')return [['M','change y by (50)'],bWait(1),['M','change y by (-50)']];
  const m=mainOf(act)||MOVE;
  return [['K','repeat (10)',act==='color'?[MOVE,COLOR]:HERO.get(hero).kind==='w'&&(solo||!KEEP[hero])?[m,NEXT]:[m]]];
}
// Един скрипт за всеки герой: [{hero, p}]
function scripts(c){
  const r=rawScripts(c);if(!c.g)r.forEach((q,h)=>{const i=cosOf(c,h);if(i&&!(removed(c,r).includes(i)))q.p.splice(1,0,['L',`switch costume to (${HERO.get(q.hero).cos[i][0]} v)`])});return r;
}
// Кои костюми се махат предварително, за да изглежда движението истинско
function removed(c,r=rawScripts(c)){
  const k=!c.g&&!c.hero2&&c.act!=='pose'&&KEEP[c.hero];if(!k||!flat(r[0].p).some(b=>b[1]==='next costume'))return [];
  return HERO.get(c.hero).cos.map((_,i)=>i).filter(i=>!k.includes(i));
}
// Кой костюм се вижда при всяка реплика и накрая
function costumes(c){
  const out=removed(c),L=HERO.get(c.hero).cos.map((_,i)=>i).filter(i=>!out.includes(i));let i=Math.max(0,L.indexOf(cosOf(c)));const start=L[i],says=[];
  for(const b of rawScripts(c)[0].p){if(b[1].startsWith('say'))says.push(L[i%L.length]);if(b[1]==='next costume')i+=5;if(b[2]?.some(q=>q[1]==='next costume'))i+=+b[1].match(/\d+/)[0]}
  return {start,says,end:L[i%L.length],next:n=>L[(L.indexOf(start)+n)%L.length]};
}
// Степени на трудност. Всяка следваща съдържа предишната, а историята винаги има край
const SECOND={walk:'jump',jump:'walk',spin:'grow',pose:'jump',grow:'spin',rise:'spin',color:'spin'};
function ladder(c,hs,bs){
  const H=hs.length,B=bs.length,L=c.level,ln=i=>bSay(lineOf(c,i)),mv=()=>motion(c.act,c.hero,true),mv2=()=>motion(SECOND[c.act]||'jump',c.hero,true),snd=bSnd(hs[H-1]);
  if(!isStory(c)){const p=[bEv(c.ev)];
    if(L===1)p.push(mainOf(c.act,true)||['M','change y by (10)']);else p.push(...mv());
    if(L>3)p.push(bWait(1),...mv2());if(L>4)p.push(bWait(1),...motion(c.act==='grow'||c.act==='spin'?'walk':'grow',c.hero,true));if(L>2)p.push(snd);return [{hero:c.hero,p}]}
  if(H===1){const p=[bEv(c.ev)];
    if(B===1){
      if(L===1)p.push(ln(0));else if(L===2)p.push(...(lineIdx(c,0)?[...mv(),ln(0)]:[ln(0),...mv()]));
      else{p.push(ln(0),...mv());if(L>3)p.push(bWait(1));p.push(ln(1));if(L>4)p.push(...mv2());if(L>3)p.push(snd)}
    }else{bs.forEach((b,k)=>{if(k||L>1)p.push(bBg(b));p.push(ln(k));if(L>2&&!k)p.push(...mv());if(L>4&&k===B-1)p.push(...mv2())});if(L>3)p.push(snd)}
    return [{hero:c.hero,p}]}
  const N=nLines(c),sc=i=>i<N?sceneOfLine(c,i):B-1;
  if(L===1)return hs.map((hero,h)=>({hero,p:[bEv('click'),ln(h),...(sc(h+1)>sc(h)?[bBg(bs[sc(h+1)])]:[])]}));
  return hs.map((hero,h)=>{
    const p=[bEv('flag')];let now=0;const until=t=>{if(t>now){p.push(bWait(t-now));now=t}};
    if(!h&&B>1&&L>2)p.push(bBg(bs[0]));
    for(let i=0;i<N;i++){
      if(!h&&i&&sc(i)!==sc(i-1)){until(i*2);p.push(bBg(bs[sc(i)]))}
      if(i%H===h){until(i*2);p.push(ln(i));now+=2}
    }
    if(!h&&N===H&&B-1>sc(N-1)){until(N*2);p.push(bBg(bs[B-1]))}
    if(L===5&&!h){until(N*2);p.push(...motion('walk',hero,false))}
    if(L>3&&h===H-1)p.push(snd);
    return {hero,p};
  });
}
function rawScripts(c){
  if(c.g)return c.step<0?[]:[gameScript(c)];
  const hs=heroesOf(c),bs=bgsOf(c),H=hs.length,B=bs.length,L=c.level;
  if(c.v===2)return ladder(c,hs,bs);
  if(!isStory(c)){
    const ev=bEv(c.ev),say=bSay(clean(c.say)),snd=bSnd(c.hero);let p;
    if(L===1)p=[ev,{say,sound:snd}[c.act]||mainOf(c.act,true)];
    else{const mid=motion(c.act,c.hero,true);p=L===2?[ev,...mid]:AFTER.includes(c.act)?[ev,...mid,say,snd]:[ev,say,...mid,snd]}
    return [{hero:c.hero,p}];
  }
  if(H===1){
    const p=[bEv(c.ev)],mv=()=>motion(c.act,c.hero,true);
    if(B===1){p.push(bSay(lineOf(c,0)),...mv());if(L===4)p.push(bWait(1));p.push(bSay(lineOf(c,1)));if(L===5)p.push(...motion({walk:'jump',jump:'walk',spin:'grow',pose:'jump'}[c.act]||'spin',c.hero,true));p.push(bSnd(c.hero));return [{hero:c.hero,p}]}
    bs.forEach((b,k)=>{if(k||L>2)p.push(bBg(b));p.push(bSay(lineOf(c,k)));if((L>3&&!k&&(B===2||L===5))||(L===5&&B===2&&k===1))p.push(...mv())});
    if(L>2)p.push(bSnd(c.hero));return [{hero:c.hero,p}];
  }
  const N=nLines(c);
  return hs.map((hero,h)=>{
    if(L===1)return {hero,p:[bEv('click'),bSay(lineOf(c,h))]};
    const p=[bEv('flag')];let now=0;const until=t=>{if(t>now){p.push(bWait(t-now));now=t}};
    if(!h&&B>1&&L>2)p.push(bBg(bs[0]));
    for(let i=0;i<N;i++){
      const k=sceneOfLine(c,i);
      if(!h&&i&&k!==sceneOfLine(c,i-1)){until(i*2);p.push(bBg(bs[k]))}
      if(i%H===h){until(i*2);p.push(bSay(lineOf(c,i)));now+=2}
    }
    if(L===5&&!h){until(N*2);p.push(...motion('walk',hero,false))}
    if(L>=4&&h===H-1)p.push(bSnd(hero));
    return {hero,p};
  });
}
const program=c=>scripts(c)[0].p;
const codeOf=p=>p.code||p.map(b=>b[2]?`${b[1]}\n${b[2].map(x=>x[1]).join('\n')}\nend`:b[1]).join('\n');
const flat=p=>p.flatMap(b=>b[2]?[b,...b[2]]:[b]);
const countOf=c=>scripts(c).reduce((s,q)=>s+flat(q.p).length,0);
function typed(c){ // какво трябва да се напише, освен репликите в сюжетите
  if(c.g)return [];
  const code=scripts(c).map(q=>codeOf(q.p)).join('\n'),t=[];
  for(const [r,v] of [[/\(36\) degrees/,'36'],[/y by \(50\)/,'50'],[/\(-50\)/,'-50']])if(r.test(code))t.push(v);
  if(usesSay(c)&&clean(c.say)!=='Здравей!')t.push(clean(c.say));
  if(c.v===2&&c.level<3&&isStory(c)&&!c.hero2&&!c.bg2)t.push(lineOf(c,0));
  return t;
}

// Игри
const clip=(s,n)=>String(s||'').replace(/[\[\]\\\n]/g,'').replace(/\s+v\s*$/,'').trim().slice(0,n);
function fill(s,g){return s.replace(/\{([a-z]\d?|s[a-d]|[A-D])\}/g,(m,k)=>g.r[k]||(k.length===2&&k[0]==='s'?HERO.get(g.r[k[1]])?.sound:'')||(/[A-D]/.test(k)?HERO.get(g.r[k.toLowerCase()])?.d:'')||g.v[k]||m)}
// Три версии на всяка игра: лека (1-2 звезди) без точки, пълна (3-4) и с добавка (5)
const stepsOf=g=>{const G=GAMES[g.k],n=G.steps.length;return g.lv<3?G.lite:[...Array(n+(g.lv===5?G.plus.length:0)).keys()]};
function stepOf(c){
  const g=c.g,G=GAMES[g.k],n=G.steps.length,s=c.step<n?G.steps[c.step]:G.plus[c.step-n];if(!(g.lv<3))return s;
  const T=s[2].replace(/Точките стават с 1 повече\./,'Чуваш звук.').replace(/ Печелиш точка\.| и печелиш точка| Животите намаляват с 1\./,'');
  return [s[0],s[1].replace('Точка при','Звук при').replace('спечели точка','чуй звук').replace('Губиш живот','Хванаха те!'),T.replace('Стигни пръв','Стигни'),s[3],s[4].filter(l=>!l.startsWith('V '))]}
const gameVars=g=>[...new Set(stepsOf(g).flatMap(step=>stepOf({g,step})[4]).map(l=>l.match(/^V set \[(.+?) v\]/)?.[1]).filter(Boolean))];
const gameRoles=g=>{const t=JSON.stringify(stepsOf(g).map(step=>stepOf({g,step})));return Object.keys(g.r).filter(r=>stepsOf(g).some(step=>stepOf({g,step})[0]===r)||t.includes(`{${r}}`))};
const gameTitle=c=>c.step<0?c.g.name:fill(stepOf(c)[1],c.g);
function gameScript(c){
  const st=stepOf(c),lines=st[4].map(l=>fill(l,c.g)),p=[];
  for(const l of lines){if(!l||l==='end')continue;if(l==='K else'){p[c0(p)][1]+='\nelse';continue}const o=l[1]==='+';p.push(o?[l[0],l.slice(2),[]]:[l[0],l.slice(2)])}
  p.code=lines.map(l=>l&&l!=='end'?l.slice(2):l).join('\n');return {hero:c.hero,p};
}
const c0=p=>p.map(b=>/^if /.test(b[1])).lastIndexOf(true);
const sizeOf=(h,w)=>{const [,a,b]=HERO.get(h).cos[0];return Math.max(10,Math.round(w/Math.max(a,b)*10)*10)};
// Рисунките са оригиналните файлове на Scratch: h/N.json са костюми, b/N.json са сцени, thumbs.json са малки картинки за менютата
let THUMB={h:{},b:{}};
async function loadHeroes(){const r=await fetch('thumbs.json');if(!r.ok)throw Error('thumbs.json');THUMB=await r.json()}
const heroThumb=h=>THUMB.h[HERO.get(h).file],bgThumb=b=>THUMB.b[b];
const once=new Map(),memo=(k,f)=>{if(!once.has(k)){const p=f();p.catch(()=>once.delete(k));once.set(k,p)}return once.get(k)};
const pack=f=>memo(f,async()=>{const r=await fetch(f);if(!r.ok)throw Error(f);return r.json()});
const toImg=blob=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=typeof blob==='string'?blob:URL.createObjectURL(blob)});
// Ефектът „цвят“, смятан както в Scratch: завърта цвета, а белите и черните места леко се оцветяват
function tint(img,w,h,e){
  const v=document.createElement('canvas');v.width=w*3;v.height=h*3;const x=v.getContext('2d');x.drawImage(img,0,0,v.width,v.height);
  const D=x.getImageData(0,0,v.width,v.height),d=D.data,sh=(e/200)%1;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;
    const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,M=Math.max(r,g,b),c=M-Math.min(r,g,b);let hh=!c?0:M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4,S=M?c/M:0,V=M;
    if(V<.055){hh=0;S=1;V=.055}else if(S<.09){hh=0;S=.09}
    hh=(hh+sh*6)%6;const f=n=>{const k=(n+hh)%6;return Math.round(255*(V-V*S*Math.max(0,Math.min(k,4-k,1))))};d[i]=f(5);d[i+1]=f(3);d[i+2]=f(1)}
  x.putImageData(D,0,0);return v;
}
// Костюм i на героя. nw и nh са истинските размери на сцената 480 x 360 при размер 100
const heroImg=(name,i=0,e=0)=>memo(name+'|'+i+'|'+e,async()=>{
  const h=HERO.get(name),[,w,hh]=h.cos[i],t=(await pack(`h/${h.pack}.json`))[h.file][i];
  let m=await toImg(t.startsWith('data:')?t:new Blob([t],{type:'image/svg+xml'}));if(e)m=tint(m,w,hh,e);m.nw=w;m.nh=hh;return m});
const bgImg=b=>memo('bg|'+b,async()=>toImg((await pack(`b/${BDS[b]}.json`))[b]));
const blockCache=new Map();
function blocks(code){
  if(!blockCache.has(code))blockCache.set(code,(async()=>{
    const d=scratchblocks.parse(code,{languages:['en']});d.translate(scratchblocks.allLanguages.bg);
    const v=scratchblocks.newView(d,{style:'scratch3'});v.render();
    const xml=v.exportSVGString();
    return {img:await toImg(new Blob([xml],{type:'image/svg+xml'})),w:v.width,h:v.height,xml};
  })());
  return blockCache.get(code);
}

const W=1123,H=794,F='"Helvetica Neue",Helvetica,Arial,"Liberation Sans",sans-serif',INK='#1e293b';
const font=(x,s,w=700)=>{x.font=`${w} ${s}px ${F}`};
function text(x,s,px,py,size,o={}){font(x,size,o.w||700);x.fillStyle=o.c||INK;x.textAlign=o.a||'left';x.textBaseline='alphabetic';
  if(o.max){let z=size;while(x.measureText(s).width>o.max&&z>10)font(x,--z,o.w||700)}x.fillText(s,px,py)}
function wrap(x,s,px,py,max,lh){let l='';x.textAlign='left';for(const w of s.split(' ')){const t=l?l+' '+w:w;if(x.measureText(t).width>max&&l){x.fillText(l,px,py);py+=lh;l=w}else l=t}x.fillText(l,px,py);return py+lh}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
// Героят в истинския си размер на сцената. Намалява се само ако не се побира
const capOf=(i,s,mw,mh)=>Math.min(1,mw/(i.nw*s),mh/(i.nh*s));
function real(x,i,cx,cy,o={}){const s=o.s||1,k=s*(o.q||capOf(i,s,o.mw||999,o.mh||999)),w=i.nw*k,h=i.nh*k;x.save();x.globalAlpha=o.o||1;x.drawImage(i,cx-w/2,(o.floor?cy-h:cy-h/2),w,h);x.restore()}
function fit(x,i,cx,cy,mw,mh,o={}){const k=Math.min(mw/i.width,mh/i.height),w=i.width*k,h=i.height*k;x.save();x.globalAlpha=o.o||1;x.drawImage(i,cx-w/2,cy-h/2,w,h);x.restore()}
function flag(x,a,b,s){x.save();x.translate(a,b);x.scale(s/40,s/40);x.lineCap='round';x.strokeStyle='#45993d';x.lineWidth=4;x.stroke(new Path2D('M8 5v31'));const p=new Path2D('M8 6c9-5 14 5 25 0v17c-11 5-16-5-25 0z');x.fillStyle='#4cbf56';x.fill(p);x.lineWidth=2;x.stroke(p);x.restore()}
function star(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a))}x.closePath();x.fillStyle='#FFBF00';x.fill();x.strokeStyle='#a87900';x.lineWidth=1.5;x.lineJoin='round';x.stroke()}
// Бяла стрелка с тъмен контур: личи и на снежна, и на нощна сцена
function arrow(x,path,ex,ey,ang){
  for(const [c,w,g] of [[INK,13,4],['#fff',7,0]]){x.save();x.strokeStyle=x.fillStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();path(x);x.stroke();
    x.translate(ex,ey);x.rotate(ang);x.beginPath();x.moveTo(16,0);x.lineTo(-10,-16);x.lineTo(-10,16);x.closePath();x.fill();if(g){x.lineWidth=7;x.lineJoin='round';x.stroke()}x.restore()}
}
const line=(x,a,b,c,d)=>arrow(x,q=>{q.moveTo(a,b);q.lineTo(c,d)},c,d,Math.atan2(d-b,c-a));
function bubble(x,s,cx,y){
  font(x,25);const w=Math.max(80,x.measureText(s).width+36),l=Math.min(Math.max(8,cx-w/2),472-w);
  rr(x,l,y,w,52,14);x.fillStyle='#fff';x.fill();x.strokeStyle='#64748b';x.lineWidth=3;x.stroke();
  x.beginPath();x.moveTo(l+26,y+50);x.lineTo(l+18,y+70);x.lineTo(l+46,y+50);x.fill();x.beginPath();x.moveTo(l+26,y+52);x.lineTo(l+18,y+70);x.lineTo(l+46,y+52);x.stroke();
  text(x,s,l+w/2,y+35,25,{a:'center'});
}
function note(x,a,b){for(const [c,w] of [[INK,11],['#fff',5]]){x.strokeStyle=x.fillStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.ellipse(a,b,9,7,0,0,7);x.fill();if(w>5)x.stroke();x.beginPath();x.moveTo(a+8,b);x.lineTo(a+8,b-34);x.lineTo(a+24,b-26);x.stroke()}}

async function scene(x,c){ // сцена 480 x 360
  const C=costumes(c),L1=c.level===1,H=c.hero,I=(i,e)=>heroImg(H,i,e);
  const [bg,a,b]=await Promise.all([bgImg(c.bg),I(C.start),I(C.end)]);
  x.drawImage(bg,0,0,480,360);
  const say=isStory(c)?lineOf(c,0):c.v!==2&&c.level===3?clean(c.say):null,snd=c.level>(c.v===2&&isStory(c)?3:2),two=(s,mw,mh)=>Math.min(capOf(a,1,mw,mh),capOf(b,s,mw,mh));
  switch(c.v===2&&L1&&isStory(c)?'say':c.act){
    case 'say':real(x,a,190,225,{mw:300,mh:235});bubble(x,say||clean(c.say),300,30);break;
    case 'sound':real(x,a,200,200,{mw:300,mh:300});note(x,390,150);note(x,440,105);note(x,430,205);break;
    case 'walk':{const q=two(1,185,190);real(x,a,110,302,{q,floor:1});real(x,b,365,302,{q,floor:1});line(x,95,324,375,324);if(say)bubble(x,say,150,30);break}
    case 'color':{const [d,e]=await Promise.all([I(C.start,L1?25:100),I(C.start,L1?50:250)]),q=capOf(a,1,140,190);[[a,85],[d,238],[e,392]].forEach(([i,cx])=>real(x,i,cx,300,{q,floor:1}));if(!L1)line(x,70,324,400,324);if(say)bubble(x,say,140,30);break}
    case 'grow':{const s=L1?1.5:2,q=Math.min(capOf(b,s,280,320),capOf(a,1,130,250));real(x,a,85,336,{q,floor:1});real(x,b,325,336,{q:q,s,floor:1});line(x,75,70,150,70);if(say)bubble(x,say,110,10);break}
    case 'rise':{const q=two(1,220,150);real(x,a,225,275,{q,o:.6});real(x,b,225,90,{q});line(x,75,300,75,75);if(say)bubble(x,say,385,60);break}
    case 'jump':{const q=two(1,220,150);real(x,a,225,275,{q,o:.6});real(x,a,225,90,{q});line(x,75,300,75,75);line(x,365,140,365,300);if(say)bubble(x,say,395,25);break}
    case 'pose':{const n=Math.min(3,HERO.get(H).cos.length),im=await Promise.all([...Array(n).keys()].map(i=>I(C.next(i)))),q=Math.min(...im.map(i=>capOf(i,1,n===3?145:210,220)));im.forEach((i,j)=>real(x,i,n===3?85+j*155:125+j*230,338,{q,floor:1}));if(say)bubble(x,say,140,20);break}
    case 'spin':real(x,a,210,205,{mw:150,mh:150});{const r=115,s=2.5,e=Math.PI*2+.65;arrow(x,q=>q.arc(210,205,r,s,e),210+r*Math.cos(e),205+r*Math.sin(e),e+Math.PI/2)}if(say)bubble(x,say,395,25);break;
  }
  if(snd)note(x,425,say&&AFTER.includes(c.act)?165:130);
}
async function storyScene(x,c,k){ // сцена k от сюжет, 480 x 360
  const hs=heroesOf(c),H=hs.length,pos=H===1?[200]:H===2?[125,355]:[85,240,395];
  const ls=[];for(let i=0;i<nLines(c);i++)if(sceneOfLine(c,i)===k)ls.push(i);
  const show=ls.slice(0,H===1?1:H===2?2:3),top=20+show.length*62;
  x.drawImage(await bgImg(bgsOf(c)[k]),0,0,480,360);
  const C=H===1?costumes(c):null,ims=await Promise.all(hs.map((h,i)=>heroImg(h,C?C.says[ls[0]]??C.start:cosOf(c,i)))),mh=338-top-4,q=Math.min(...ims.map(i=>capOf(i,1,H===1?300:H===2?215:155,mh)));
  ims.forEach((im,i)=>real(x,im,pos[i],348,{q,floor:1}));
  show.forEach((i,j)=>{const s=lineOf(c,i),cx=pos[i%H];font(x,27);const w=x.measureText(s).width+34,l=Math.min(Math.max(8,cx-w/2),472-w),y=14+j*62;
    const tail=()=>{x.beginPath();x.moveTo(cx-10,y+48);x.lineTo(cx,y+66);x.lineTo(cx+12,y+48)};
    rr(x,l,y,w,50,14);x.fillStyle='#fff';x.fill();x.strokeStyle='#475569';x.lineWidth=3;x.stroke();
    if(j===show.length-1){tail();x.fill();x.beginPath();x.moveTo(cx-10,y+50);x.lineTo(cx,y+66);x.lineTo(cx+12,y+50);x.stroke()}
    text(x,s,l+w/2,y+34,27,{a:'center'})});
}
async function framed(x,l,t,w,fn){const h=w*.75;x.save();rr(x,l,t,w,h,14);x.save();x.clip();x.translate(l,t);x.scale(w/480,w/480);await fn();x.restore();rr(x,l,t,w,h,14);x.strokeStyle='#94a3b8';x.lineWidth=2.5;x.stroke();x.restore()}
async function noCat(x,cx,cy){x.save();x.translate(cx,cy);fit(x,await heroImg('Cat'),0,0,64,62);x.strokeStyle='#dc2626';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(-30,-28);x.lineTo(30,28);x.moveTo(30,-28);x.lineTo(-30,28);x.stroke();x.restore()}
function caption(x,c,k,l,y,w){if(bgsOf(c).length>1){x.beginPath();x.arc(l+11,y-5,11,0,7);x.fillStyle=INK;x.fill();text(x,String(k+1),l+11,y,15,{c:'#fff',a:'center'});text(x,bgsOf(c)[k],l+28,y,15,{max:w-30})}else text(x,bgsOf(c)[k],l+w/2,y,15,{a:'center',max:w})}
function groups(x,l,t,p){const g=[...new Set(p.map(q=>q[0]))];g.forEach((q,i)=>{const a=l+38+i*77;x.beginPath();x.arc(a,t+61,21,0,7);x.fillStyle=CAT[q][1];x.fill();text(x,CAT[q][0],a,t+103,13,{a:'center'})});return g.length*77}
function head(x,c,n){
  x.fillStyle='#fff';x.fillRect(0,0,W,H);
  x.beginPath();x.arc(80,74,32,0,7);x.fillStyle=INK;x.fill();text(x,String(n),80,86,34,{c:'#fff',a:'center'});
  text(x,titleOf(c),130,89,44,{max:900-c.level*38});
  for(let i=0;i<c.level;i++)star(x,1058-i*38,74,18);
}
// Сцена на игра, 480 x 360. Лабиринтът се рисува.
async function gameBg(x,g){if(g.bg!=='maze')return x.drawImage(await bgImg(g.bg),0,0,480,360);x.fillStyle='#fff';x.fillRect(0,0,480,360);x.fillStyle='#0000ff';x.fillRect(130,120,20,240);x.fillRect(310,0,20,240)}
async function gameScene(x,c){
  const g=c.g,G=GAMES[g.k],P=G.pic;await gameBg(x,g);
  const R=gameRoles(g),V=gameVars(g);
  for(const [r,a,b,,o] of P.it)if(R.includes(r))real(x,await heroImg(g.r[r]),a,b,{s:sizeOf(g.r[r],G.size[r])/100,o});
  for(const a of (P.ar||[]).slice(0,g.lv<3?G.ar:99))line(x,...a);for(const a of P.notes||[])note(x,...a);
  if(P.say)bubble(x,fill(P.say[0],g),P.say[1],P.say[2]);
  if(P.cur){x.save();x.translate(...P.cur);x.scale(1.7,1.7);const q=new Path2D('M0 0v22l5-5 4 9 4-2-4-8h7z');x.fillStyle='#fff';x.fill(q);x.strokeStyle='#000';x.lineWidth=1.6;x.stroke(q);x.restore()}
  if(P.mon&&V.includes(P.mon.split(' ')[0])){const [a,n]=P.mon.split(' '),[l,t]=P.monAt||[12,12];font(x,21);const w=x.measureText(a).width;rr(x,l,t,w+62,36,8);x.fillStyle='#e6f0ff';x.fill();x.strokeStyle='#94a3b8';x.lineWidth=2;x.stroke();text(x,a,l+10,t+25,21);rr(x,l+w+18,t+5,36,26,6);x.fillStyle='#FF8C1A';x.fill();text(x,n,l+w+36,t+25,20,{a:'center',c:'#fff'})}
}
const line2=(x,a,b,c,d)=>{x.beginPath();x.moveTo(a,b-6);x.lineTo(a,d+4);x.lineTo(c,d+4);x.lineTo(c,b-6);x.stroke()};
async function drawPrep(x,c,n){ // карта за подготовка на играта
  const g=c.g,G=GAMES[g.k];head(x,c,n);
  await framed(x,48,126,560,()=>gameScene(x,c));
  box(x,48,564,560,190,'Как се играе');font(x,24,400);x.fillStyle=INK;wrap(x,g.lv<3?G.lg:g.lv===5?G.goal+' '+G.pg:G.goal,64,626,528,31);
  const rows=[[async(a,b)=>noCat(x,a,b),'Махни котето','']];
  rows.push([async(a,b)=>{x.save();x.beginPath();x.rect(a-44,b-33,88,66);x.clip();x.translate(a-44,b-33);x.scale(88/480,66/360);await gameBg(x,g);x.restore();x.strokeStyle='#94a3b8';x.lineWidth=2;x.strokeRect(a-44,b-33,88,66)},g.bg==='maze'?'Нарисувай сини стени':g.bg,g.bg==='maze'?'Фон → Рисуване. Стените са дебели.':'сцена']);
  for(const r of gameRoles(g))rows.push([async(a,b)=>fit(x,await heroImg(g.r[r]),a,b,84,62),g.r[r],'размер '+sizeOf(g.r[r],G.size[r])]);
  for(const v of gameVars(g))rows.push([async(a,b)=>{font(x,19);const w=x.measureText(v).width+26;rr(x,a-w/2,b-19,w,38,19);x.fillStyle='#FF8C1A';x.fill();text(x,v,a,b+7,19,{c:'#fff',a:'center'})},v,'Създаване на променлива']);
  box(x,636,126,439,628,'Подготви');const h=Math.min(100,580/rows.length);
  for(let i=0;i<rows.length;i++){const y=166+h*i+h/2;x.beginPath();x.arc(668,y,16,0,7);x.fillStyle=INK;x.fill();text(x,String(i+1),668,y+7,19,{c:'#fff',a:'center'});await rows[i][0](746,y);text(x,rows[i][1],806,y-(rows[i][2]?3:-7),21,{max:256});if(rows[i][2])text(x,rows[i][2],806,y+21,16,{w:400,max:256})}
}
async function drawStep(x,c,n){ // една стъпка: един скрипт за един герой
  const st=stepOf(c),bs=[];for(const q of gameScript(c).p.code.split('\n\n'))bs.push(await blocks(q));head(x,c,n);
  const gap=14,bw=Math.max(...bs.map(b=>b.w)),bh=bs.reduce((a,b)=>a+b.h,0),k=Math.min(560/bw,(626-gap*(bs.length-1))/bh,1.9);
  let by=128+(626-bh*k-gap*(bs.length-1))/2;for(const b of bs){x.drawImage(b.img,48+(560-bw*k)/2,by,b.w*k,b.h*k);by+=b.h*k+gap}
  box(x,636,126,439,122,'Избери героя под сцената');fit(x,await heroImg(c.hero),700,204,96,70);text(x,c.hero,770,212,28,{max:290});
  await framed(x,636,262,439,()=>gameScene(x,c));
  box(x,636,606,439,148,'Пробвай');
  if(st[3]==='flag')flag(x,650,648,64);
  else if(st[3]==='click'){fit(x,await heroImg(/when I receive/.test(st[4][0])?c.g.r.a:c.hero),682,684,62,58);x.save();x.translate(694,690);x.scale(1.3,1.3);const q=new Path2D('M0 0v22l5-5 4 9 4-2-4-8h7z');x.fillStyle='#fff';x.fill(q);x.strokeStyle='#000';x.lineWidth=1.6;x.stroke(q);x.restore()}
  else if(!/стрелка/.test(st[4].join())){const m=st[4].join().match(/when \[(.+?) v\] key/)[1],w=m==='интервал'?66:44;x.strokeStyle='#475569';x.lineWidth=3;rr(x,682-w/2,662,w,44,8);x.stroke();if(w<60)text(x,m,682,693,26,{a:'center'});else line2(x,664,684,700,684)}
  else{x.strokeStyle='#475569';x.lineWidth=3;for(const [a,t] of [[668,650],[652,680],[684,680]]){rr(x,a-1,t,29,27,6);x.stroke()}}
  font(x,20,500);x.fillStyle=INK;wrap(x,fill(st[2],c.g),732,662,328,28);
}
// Карта с 2 или 3 герои: отделна колона с блокове за всеки
async function drawStory(x,c,n){
  head(x,c,n);
  const ss=scripts(c),N=ss.length,gap=14,bs=await Promise.all(ss.map(q=>blocks(codeOf(q.p)))),B=bgsOf(c).length;
  // Две подредби: сцените отдолу или отдясно. Избира се тази с по-едри блокове.
  const sum=bs.reduce((v,b)=>v+Math.max(b.w,150),0),tall=Math.max(...bs.map(b=>b.h)),fitK=(w,h)=>Math.min(1.75,(w-gap*(N-1)-28*N)/sum,h/tall);
  const kd=fitK(1027,352),kr=fitK(797,556),side=kr>kd*1.04,k=side?kr:kd,full=side?797:1027,ph=side?632:428;
  const spare=(full-gap*(N-1)-28*N-sum*k)/N;let l=48;
  for(let i=0;i<N;i++){
    const b=bs[i],pw=Math.max(b.w,150)*k+28+spare;rr(x,l,120,pw,ph,18);x.strokeStyle='#cbd5e1';x.lineWidth=2;x.stroke();
    fit(x,await heroImg(ss[i].hero),l+42,155,56,54);text(x,ss[i].hero,l+80,163,22,{max:pw-95});
    x.drawImage(b.img,l+14,188,b.w*k,b.h*k);l+=pw+gap;
  }
  const go=async(l,t)=>{if(c.level===1){text(x,'Щракни върху',l,t+20,19);text(x,'всеки герой',l,t+45,19);for(let i=0;i<N;i++)fit(x,await heroImg(ss[i].hero),l+26+i*58,t+100,50,62)}else{flag(x,l,t,66);text(x,'Натисни',l,t+97,19);text(x,'зеленото флагче',l,t+122,19)}};
  if(side){
    const w=B===3?172:218,o=857+(218-w)/2;for(let j=0;j<B;j++){const t=120+j*(w*.75+28);await framed(x,o,t,w,()=>storyScene(x,c,j));caption(x,c,j,o,t+w*.75+19,w)}
    if(B===1){box(x,857,345,218,150,'Подготви');await noCat(x,966,410);text(x,'Махни котето',966,475,15,{a:'center'});box(x,857,560,218,192,'Пусни');await go(873,605)}
    else{box(x,857,598,218,154,'Подготви и пусни');await noCat(x,908,668);text(x,'Махни',908,731,15,{a:'center'});flag(x,984,632,70);text(x,'Натисни',1020,731,15,{a:'center'})}
    return;
  }
  const sw=218;for(let j=0;j<B;j++){const l=48+j*(sw+12);await framed(x,l,560,sw,()=>storyScene(x,c,j));caption(x,c,j,l,746,sw)}
  l=48+B*(sw+12);
  box(x,l,560,128,190,'Подготви');await noCat(x,l+64,645);text(x,'Махни котето',l+64,722,14.5,{a:'center'});l+=140;
  if(B===1){const p=ss.flatMap(q=>flat(q.p)),g=new Set(p.map(q=>q[0])).size;box(x,l,560,g*77+8,190,'Групи блокове');x.save();x.translate(0,24);groups(x,l+3,560,p);x.restore();l+=g*77+20}
  box(x,l,560,1075-l,190,'Пусни');await go(l+16,605);
}
function box(x,l,t,w,h,s){rr(x,l,t,w,h,18);x.strokeStyle='#cbd5e1';x.lineWidth=2;x.stroke();text(x,s,l+16,t+27,18)}

// „Махни костюма“: истинските костюми, а върху излишните има червен хикс
async function drawRemove(x,name,out,l,t,w){
  box(x,l,t,w,128,'');rr(x,l+12,t+9,118,28,8);x.fillStyle='#855CD6';x.fill();x.save();x.translate(l+27,t+23);x.rotate(.7);x.fillStyle='#fff';x.fillRect(-3,-11,6,12);x.beginPath();x.ellipse(0,5,5,7,0,0,7);x.fill();x.restore();text(x,'Костюми',l+42,t+29,17,{c:'#fff'});
  text(x,out.length>1?'Махни тези с хикс':'Махни този с хикс',l+142,t+30,18);
  const cs=HERO.get(name).cos,s=(w-20)/cs.length;
  for(let i=0;i<cs.length;i++){const cx=l+10+s*(i+.5),cy=t+82,z=Math.min(s-8,92);rr(x,cx-z/2,cy-38,z,76,8);const no=out.includes(i);x.fillStyle=no?'#fca5a5':'#86efac';x.fill();x.strokeStyle=no?'#dc2626':'#16a34a';x.lineWidth=2.5;x.stroke();
    fit(x,await heroImg(name,i),cx,cy,z-10,64,{o:no?.8:1});if(no){x.save();x.strokeStyle='#dc2626';x.lineWidth=6;x.lineCap='round';const r=Math.min(24,z/2-6);x.beginPath();x.moveTo(cx-r,cy-r);x.lineTo(cx+r,cy+r);x.moveTo(cx+r,cy-r);x.lineTo(cx-r,cy+r);x.stroke();x.restore()}}
}
async function drawCard(x,c,n){ // карта 1123 x 794
  if(c.g)return c.step<0?drawPrep(x,c,n):drawStep(x,c,n);
  if(c.hero2)return drawStory(x,c,n);
  const h=HERO.get(c.hero),p=program(c),b=await blocks(codeOf(p)),hero=await heroImg(c.hero),B=bgsOf(c).length,out=removed(c);
  head(x,c,n);
  const mw=560,big=b.h>480,mh=big?628:496,k=Math.min(mw/b.w,mh/b.h,2.2);x.drawImage(b.img,48+(mw-b.w*k)/2,126+(mh-b.h*k)/2,b.w*k,b.h*k);
  const sx=636,sw=439;
  if(out.length){ // място за карето с костюмите
    const w=B===1?270:B===2?213:140,g=(sw-B*w)/(B+1);for(let j=0;j<B;j++){const l=sx+g+j*(w+g),t=B===1?122:B===2?140:165;await framed(x,l,t,w,()=>B===1?scene(x,c):storyScene(x,c,j));if(B>1)caption(x,c,j,l,t+w*.75+19,w)}
    await drawRemove(x,c.hero,out,sx,334,sw);
  }else if(B===1)await framed(x,sx,130,sw,()=>scene(x,c));
  else{const w=B===2?213:186,o=B===2?80:0;for(let j=0;j<B;j++){const l=B===3&&j===2?sx+(sw-w)/2:sx+(j%2)*(sw-w),t=126+o+(j>1?170:0);await framed(x,l,t,w,()=>storyScene(x,c,j));caption(x,c,j,l,t+w*.75+19,w)}}
  const py=474;box(x,sx,py,sw,144,'Подготви');
  await noCat(x,sx+66,py+72);text(x,'Махни котето',sx+66,py+130,15,{a:'center'});
  fit(x,hero,sx+215,py+72,120,60);text(x,h.name,sx+215,py+130,16,{a:'center',max:140});
  if(B===1){fit(x,await bgImg(c.bg),sx+360,py+72,100,60);text(x,c.bg,sx+360,py+130,16,{a:'center',max:145})}
  else{const U=[...new Set(bgsOf(c))],q=U.length;for(let j=0;j<q;j++)fit(x,await bgImg(U[j]),sx+360+(j-(q-1)/2)*22,py+66+(j-(q-1)/2)*12,80,48);text(x,q>1?q+' сцени':U[0],sx+360,py+130,16,{a:'center'})}
  const fy=638,fl=flat(p),many=fl.length>6,bw=many?new Set(fl.map(q=>q[0])).size*77+18:Math.max(170,fl.length*77+18);if(!big)box(x,48,fy,bw,118,many?'Групи блокове':'Вземи блокове');
  if(big);else if(many)groups(x,57,fy,fl);
  else fl.forEach((q,i)=>{const a=48+9+38+i*77;x.beginPath();x.arc(a,fy+61,21,0,7);x.fillStyle=CAT[q[0]][1];x.fill();text(x,String(i+1),a,fy+69,23,{c:'#000',a:'center'});text(x,CAT[q[0]][0],a,fy+103,13,{a:'center'})});
  const t=typed(c),rw=250;
  if(t.length){font(x,20);const ws=t.map(s=>x.measureText(s).width+28),tw=Math.max(110,ws.reduce((s,w)=>s+w+8,24));let a=big?636:48+bw+12;const lim=1075-rw-12-a,kk=Math.min(1,lim/tw);box(x,a,fy,Math.min(tw,lim),118,'Напиши');a+=16;
    x.save();x.translate(a,fy+44);x.scale(kk,kk);let q=0;t.forEach((s,i)=>{rr(x,q,0,ws[i],40,20);x.strokeStyle='#475569';x.lineWidth=3;x.stroke();text(x,s,q+ws[i]/2,27,20,{a:'center'});q+=ws[i]+8});x.restore()}
  const ax=1075-rw;box(x,ax,fy,rw,118,'Пусни');
  const n5=c.level===1&&!(c.v===2&&isStory(c))&&!['say','sound'].includes(c.act)?' 5 пъти':'';
  if(c.ev==='flag'){flag(x,ax+12,fy+42,54);text(x,'Натисни'+n5,ax+76,fy+66,19);text(x,'зеленото флагче',ax+76,fy+89,19,{max:160})}
  else if(c.ev==='click'){fit(x,hero,ax+46,fy+70,64,58);text(x,'Щракни'+n5,ax+88,fy+66,19);text(x,'върху героя',ax+88,fy+89,19)}
  else{rr(x,ax+16,fy+50,86,38,8);x.strokeStyle='#475569';x.lineWidth=3;x.stroke();x.beginPath();x.moveTo(ax+36,fy+68);x.lineTo(ax+36,fy+76);x.lineTo(ax+82,fy+76);x.lineTo(ax+82,fy+68);x.stroke();text(x,'Натисни'+n5,ax+116,fy+66,19,{max:126});text(x,'интервал',ax+116,fy+89,19)}
}
async function drawCut(x,c,n,q){ // блоковете на един скрипт, разбъркани, за изрязване
  x.fillStyle='#fff';x.fillRect(0,0,W,H);text(x,`Блокове за карта ${n}: ${titleOf(c)}${c.hero2?' ('+HERO.get(q.hero).d+')':''}`,48,66,26,{max:900});text(x,'Изрежи по пунктира. Подреди блоковете както на картата.',48,96,17,{w:400});
  fit(x,await heroImg(q.hero),1030,66,90,76);
  const bs=await Promise.all(flat(q.p).map(q=>blocks(q[2]?q[1]+'\nend':q[1])));
  const o=bs.map((_,i)=>i).sort((a,b)=>(a*5+2)%7-(b*5+2)%7);
  let k=Math.min(1.55,...bs.map(b=>(500-28)/b.w)),pos;
  for(;;k*=.94){const y=[120,120];pos=o.map(i=>{const col=y[0]<=y[1]?0:1,t=y[col];y[col]+=bs[i].h*k+38;return [i,48+col*520,t]});if(Math.max(...y)<790)break}
  for(const [i,l,t] of pos){const b=bs[i],w=b.w*k,h=b.h*k;x.save();x.setLineDash([8,7]);x.strokeStyle='#64748b';x.lineWidth=1.5;x.strokeRect(l,t,w+24,h+24);x.restore();x.drawImage(b.img,l+12,t+12,w,h)}
}
async function drawTeacher(x,set){
  x.fillStyle='#fff';x.fillRect(0,0,W,H);text(x,'За учителя: '+set.title,48,76,32,{max:1027});
  const L=48,R=592,M=483;let y=124;const head=(s,a,b)=>{text(x,s,a,b,20);return b+27},sm=set.cards.some(c=>c.hero2||c.bg2||c.g),para=(s,a,b)=>{font(x,sm?14:15.5,400);x.fillStyle=INK;return wrap(x,s,a,b,M,sm?17.5:21)+(sm?4:5)};
  y=head('Преди часа',L,y);for(const s of ['• Scratch трябва да е на български: горе вляво Settings → Language → Български.','• Всяка карта започва с нов проект.','• Имената на героите, сцените и звуците в Scratch са на английски, затова на картата има и картинка, и име.'])y=para(s,L,y);
  y=head('Как се подготвя сцената',L,y+14);for(const s of ['1. Махнете котето: кошчето върху картинката му под сцената.','2. Изберете герой: бутонът с котката долу вдясно. Напишете името в търсачката.','3. Изберете фон: бутонът с картинката най-долу вдясно.','4. Щракнете върху героя под сцената, преди да се редят блокове. Иначе блоковете отиват при фона.'])y=para(s,L,y);
  y=head('Ако нещо не се получи',L,y+14);for(const s of ['• Героят излезе настрани: издърпайте го с мишката.','• Героят остана голям: напишете 100 в полето „Размер“ под сцената.','• Героят остана с друг цвят: натиснете червения знак за стоп.','• Махане на костюм: изберете героя, отворете „Костюми“ горе вляво, щракнете костюма и после кошчето върху него.','• Героят остана завъртян: напишете 90 в полето „Посока“ под сцената.',...(set.cards.some(c=>c.hero2)?['• При няколко герои: наредете ги на сцената един до друг, както на картинката. Всеки герой има свои блокове.','• Героите говорят едновременно: проверете секундите в блок „изчакай“.']:[]),...(set.cards.some(c=>c.g)?['• Игра: всички карти са за един и същ проект. След всяка карта пробвайте и запазете.','• Името на героя в блока „допира ли“ се избира от менюто. Героят трябва вече да е добавен.']:[]),...(set.cards.some(c=>c.bg2)?['• При няколко сцени: добавете ги всички преди блоковете. Иначе ги няма в менюто на „смени фона“. Започва се от сцена 1.']:[])])y=para(s,L,y);
  y=head('Картите',R,124);
  set.cards.forEach((c,i)=>{text(x,`${i+1}. ${titleOf(c)}`,R,y,16.5,{max:M-70});for(let s=0;s<c.level;s++)star(x,R+M-10-s*19,y-6,8);const n=countOf(c),t=typed(c);text(x,c.g&&c.step<0?`Игра: ${Object.values(c.g.r).join(', ')}`:c.g?`${c.hero} · ${n} ${n===1?'блок':'блока'}`:`${heroesOf(c).join(' + ')}, ${bgsOf(c).join(' + ')} · ${n} блока`+(t.length?` · пише се: ${t.join(', ')}`:''),R,y+20,14.5,{w:400,max:M,c:'#475569'});y+=set.cards.length>9?46:52});
  text(x,'Героите, сцените и блоковете са от Scratch, проект на Scratch Foundation (scratch.mit.edu), лиценз CC BY-SA 2.0. Картите не са официален материал на Scratch.',48,770,12,{w:400,c:'#475569',max:1027});
}

// Малък PDF: всяка страница е едно изображение
async function makePDF(set,o,step){
  const jobs=[...set.cards.map((c,i)=>x=>drawCard(x,c,i+1))];
  if(o.cut)set.cards.forEach((c,i)=>scripts(c).forEach(q=>jobs.push(x=>drawCut(x,c,i+1,q))));
  if(o.teacher)jobs.push(x=>drawTeacher(x,set));
  const per=o.two?2:1,pages=[];
  for(let i=0;i<jobs.length;i+=per){
    const cv=document.createElement('canvas'),x=cv.getContext('2d');
    if(per===1){cv.width=W*2;cv.height=H*2;x.scale(2,2);await jobs[i](x)}
    else{cv.width=1654;cv.height=2339;x.fillStyle='#fff';x.fillRect(0,0,1654,2339);
      for(let j=0;j<2&&jobs[i+j];j++){x.save();x.translate(0,j*1169.5);x.scale(1654/W,1169.5/H);await jobs[i+j](x);x.restore()}
      x.setLineDash([14,12]);x.strokeStyle='#94a3b8';x.lineWidth=2;x.beginPath();x.moveTo(0,1169.5);x.lineTo(1654,1169.5);x.stroke()}
    const bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));
    pages.push({w:cv.width,h:cv.height,d:new Uint8Array(await bl.arrayBuffer())});cv.width=0;step?.(Math.min(i+per,jobs.length),jobs.length);
  }
  const [pw,ph]=o.two?[595.28,841.89]:[841.89,595.28],enc=new TextEncoder(),out=[],off=[];let pos=0;
  const put=d=>{const u=typeof d==='string'?enc.encode(d):d;out.push(u);pos+=u.length},obj=(n,...b)=>{off[n]=pos;put(n+' 0 obj\n');b.forEach(put);put('\nendobj\n')};
  put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  pages.forEach((p,i)=>{const n=3+i*3,s=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Contents ${n+1} 0 R/Resources<</XObject<</I ${n+2} 0 R>>>>>>`);obj(n+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);obj(n+2,`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.d.length}>>stream\n`,p.d,'\nendstream')});
  const xr=pos;put(`xref\n0 ${off.length}\n0000000000 65535 f \n`+off.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${off.length}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(out,{type:'application/pdf'});
}
