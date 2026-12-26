(() => {
'use strict';
const data=window.ARCHIVE;
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
let lang='en',activeSlide=0,gameFilter='all',designFilter='all',currentDetail=null,currentPhoto=0,lastFocus=null;
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let motionWanted=true,themeFrame=0,themeTimer=0,transitionTimer=0,themeCandidate='studio',committedTheme='studio';
try { motionWanted=localStorage.getItem('sunfiesta-archive-motion')!=='off' } catch {}
const leadIds={horror:'mirwana',winter:'coffee',arcade:'neon',puzzle:'echo',sim:'garage'};
const genres=[
 {id:'horror',en:'Horror',ru:'Хорроры',mark:'REC • SP',index:'01'},
 {id:'winter',en:'Winter games',ru:'Новогодние игры',mark:'✦',index:'02'},
 {id:'arcade',en:'Arcade',ru:'Аркады',mark:'◆',index:'03'},
 {id:'puzzle',en:'Puzzles',ru:'Головоломки',mark:'+',index:'04'},
 {id:'sim',en:'Simulation',ru:'Симуляторы',mark:'▤',index:'05'}
];
try { lang=localStorage.getItem('sunfiesta-archive-lang')==='ru'?'ru':'en' } catch {}
const words={
en:{show:'View',play:'Play ↗',download:'Get game ↗',game:'Explore the game',winter:'Explore collection',watch:'Watch trailer',gallery:'View image',titles:'projects',results:'projects shown',prototype:'Prototype / unreleased',released:'Released',concept:'Concept / demonstration',search:'Find a game',empty:'No matching projects. Try another search.',close:'Close details',next:'Next feature',prev:'Previous feature',lang:'Switch to Russian',horror:'Horror',winterCat:'Winter',puzzle:'Puzzle',sim:'Simulation',arcade:'Arcade',graphic:'Graphics',website:'Web design',interactive:'Interactive'},
ru:{show:'Смотреть',play:'Играть ↗',download:'Скачать ↗',game:'Открыть игру',winter:'Открыть подборку',watch:'Смотреть трейлер',gallery:'Открыть изображение',titles:'проектов',results:'показано проектов',prototype:'Прототип / не выпущен',released:'Релиз',concept:'Концепт / демонстрация',search:'Найти игру',empty:'Ничего не найдено. Попробуй другой запрос.',close:'Закрыть детали',next:'Следующий проект',prev:'Предыдущий проект',lang:'Переключить на английский',horror:'Хоррор',winterCat:'Зима',puzzle:'Головоломка',sim:'Симулятор',arcade:'Аркада',graphic:'Графика',website:'Веб-дизайн',interactive:'Интерактив'}
};
let t=k=>words[lang][k]||k;
const category=v=>t(v==='winter'?'winterCat':v);
const hero=[
 {id:'mirwana',title:'MIRWANA: <br>Grandma’s House',en:['01 / UNITY','First-person horror'],ru:['01 / UNITY','Хоррор от первого лица'],url:'https://sunfiesta.itch.io/mirwana',action:'game',alt:'MIRWANA: Grandma’s House gameplay screenshot'},
 {id:'coffee',title:'Christmas <br>Coffee',en:['02 / GODOT','Winter café simulator'],ru:['02 / GODOT','Зимний симулятор кофейни'],url:'https://sunfiesta.itch.io/christmas-coffee',action:'game',alt:'Christmas Coffee gameplay screenshot'},
 {id:'winter-reel',title:'The Night <br>Before Midnight',en:['03 / WEB','Six free winter games'],ru:['03 / WEB','Шесть бесплатных зимних игр'],url:'https://izitonfog.github.io/sunfiesta-winter-arcade/',action:'winter',alt:'Winter Arcade collection trailer cover'}
];
function make(tag,cls,txt){let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function elLink(href,txt,cls){let a=make('a',cls,txt);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function showSlide(index){
 activeSlide=(index+hero.length)%hero.length;
 const h=hero[activeSlide],img=q('#hero-img');
 img.src=data.hero[activeSlide].image;img.alt=h.alt;
 q('#hero-title').innerHTML=h.title;
 q('#hero-kicker').textContent=h[lang][0];q('#hero-desc').textContent=h[lang][1];
 const a=q('#hero-action');a.href=h.url;a.textContent=t(h.action)+' ↗';
 q('#hero-number').textContent=String(activeSlide+1).padStart(2,'0')+' / 03';
 qa('.feature-select').forEach((b,i)=>{b.classList.toggle('active',i===activeSlide);b.setAttribute('aria-pressed',String(i===activeSlide))});
}
function cover(item,flag){
 const b=make('button','cover-button');b.type='button';b.setAttribute('aria-label',t('show')+' '+item.title);
 const im=make('img');im.src=item.img;im.alt=item.title;im.loading='lazy';im.decoding='async';b.append(im);
 if(flag)b.append(make('span','flag',flag));
 b.addEventListener('click',()=>openDetail(item,b));return b;
}
function countGames(n){
 if(lang==='en')return n+' '+(n===1?'game':'games');
 const m=n%100,last=n%10;
 return n+' '+(m>=11&&m<=14?'игр':last===1?'игра':last>=2&&last<=4?'игры':'игр');
}
function gameCard(g){
 const card=make('article','game-card');card.dataset.id=g.id;card.append(cover(g,g.status==='prototype'?t(g.status):null));
 const info=make('div','game-info'),block=make('div');
 block.append(make('h4',null,g.title));info.append(block);
 if(g.play||g.itch)info.append(elLink(g.play||g.itch,g.play?t('play'):t('download')));
 else{const b=make('button',null,t('show')+' ↗');b.type='button';b.addEventListener('click',()=>openDetail(g,b));info.append(b)}
 card.append(info);return card;
}
function genrePanel(genre,list){
 const panel=make('section','genre-section');panel.dataset.genre=genre.id;panel.id='genre-'+genre.id;
 panel.setAttribute('aria-labelledby','genre-title-'+genre.id);
 const banner=make('div','genre-banner'),art=make('div','genre-art');art.setAttribute('aria-hidden','true');
 if(genre.id==='winter'){
  const lights=make('div','winter-lights');
  for(let i=0;i<12;i++){const light=make('i');light.style.setProperty('--i',i);lights.append(light)}
  art.append(lights);
  const snow=make('div','snowfall');
  for(let i=0;i<18;i++){const flake=make('i');flake.style.setProperty('--x',((i*19+11)%101)+'%');flake.style.setProperty('--delay',(-(i*1.63)%13)+'s');flake.style.setProperty('--duration',(11+i%7*1.45)+'s');flake.style.setProperty('--size',(2+i%3)+'px');snow.append(flake)}
  art.append(snow)
 }else if(genre.id==='horror'){
  art.append(make('div','vhs-lines'),make('div','vhs-head'));
 }else if(genre.id==='arcade'){
  for(let i=0;i<4;i++){const streak=make('i','arcade-streak');streak.style.setProperty('--i',i);art.append(streak)}
 }
 const text=make('div','genre-heading'),count=make('span','genre-count',genre.index+' / '+countGames(list.length)),title=make('h3','genre-title',genre[lang]);
 title.id='genre-title-'+genre.id;text.append(count,title);
 const mark=make('span','genre-mark',genre.mark);mark.setAttribute('aria-hidden','true');
 banner.append(art,text,mark);panel.append(banner);
 const grid=make('div','genre-grid');
 if(list.length===1){grid.classList.add('single-game');grid.append(gameCard(list[0]))}
 else{
  const lead=list.find(g=>g.id===leadIds[genre.id])||list[0];
  const leadCard=gameCard(lead);leadCard.classList.add('genre-lead');
  if(lead.id==='coffee'&&lead.screens?.length){const coverImage=leadCard.querySelector('.cover-button img');coverImage.src=lead.screens[0];coverImage.alt=lead.title+' gameplay'}
  const leadCorner=make('span','lead-corner');leadCorner.setAttribute('aria-hidden','true');leadCard.querySelector('.cover-button').append(leadCorner);
  if(lead.screens?.length){
   const preview=make('button','lead-preview');preview.type='button';preview.setAttribute('aria-label',t('show')+' '+lead.title+' — '+(lang==='ru'?'кадр игры':'gameplay'));
   const previewIndex=lead.id==='coffee'&&lead.screens.length>1?1:0;
   const image=make('img');image.src=lead.screens[previewIndex];image.alt=lead.title+' gameplay';image.loading='lazy';image.decoding='async';
   const corner=make('span','preview-corner','↗');corner.setAttribute('aria-hidden','true');
   preview.append(image,corner);preview.addEventListener('click',()=>openDetail(lead,preview,previewIndex+1));leadCard.append(preview)
  }
  const compact=make('div','genre-compact');list.filter(g=>g!==lead).forEach(g=>compact.append(gameCard(g)));
  grid.append(leadCard,compact);
 }
 panel.append(grid);return panel;
}
function renderGames(){
 const target=q('#game-grid'),s=q('#game-search').value.trim().toLowerCase();
 let list=data.games.filter(g=>(gameFilter==='all'||g.cat===gameFilter)&&(!s||[g.title,g.en,g.ru,g.cat,category(g.cat),t(g.status),genres.find(x=>x.id===g.cat)?.[lang]].join(' ').toLowerCase().includes(s)));
 target.replaceChildren();
 genres.forEach(genre=>{const matches=list.filter(g=>g.cat===genre.id);if(matches.length)target.append(genrePanel(genre,matches))});
 if(!list.length)target.append(make('p','empty',t('empty')));
 q('#game-results').textContent=list.length+' / '+data.games.length+' '+t('results');
 scheduleTheme();
}
function findTheme(){
 const marker=Math.min(innerHeight*.40,340),panels=qa('.genre-section');
 const active=panels.find(el=>{const rect=el.getBoundingClientRect();return rect.top<=marker&&rect.bottom>=marker});
 if(active)return active.dataset.genre;
 // Keep the current room in its small inter-section gap instead of flickering to studio.
 const current=panels.find(el=>el.dataset.genre===committedTheme);
 if(current){
  const rect=current.getBoundingClientRect();
  if(rect.top<=marker+40&&rect.bottom>=marker-40)return committedTheme;
 }
 return 'studio';
}
function applyCurrentClass(){qa('.genre-section').forEach(el=>el.classList.toggle('is-current',el.dataset.genre===committedTheme))}
function commitTheme(next){
 if(next===committedTheme){applyCurrentClass();return}
 committedTheme=next;document.body.dataset.theme=next;applyCurrentClass();
 clearTimeout(transitionTimer);delete document.body.dataset.transition;
 if(document.body.dataset.motion==='on'){
  // This is only a visual cut. No pause, interception or throttling of input.
  document.body.dataset.transition=next;
  transitionTimer=setTimeout(()=>delete document.body.dataset.transition,1200)
 }
}
function updateTheme(){
 themeFrame=0;const next=findTheme();
 if(next!==themeCandidate){
  themeCandidate=next;clearTimeout(themeTimer);themeTimer=0;
 }
 if(next===committedTheme){clearTimeout(themeTimer);themeTimer=0;applyCurrentClass();return}
 if(!themeTimer){
  themeTimer=setTimeout(()=>{
   themeTimer=0;
   const now=findTheme();
   if(now===themeCandidate)commitTheme(now);else scheduleTheme()
  },next==='studio'?520:680);
 }
}
function scheduleTheme(){if(!themeFrame)themeFrame=requestAnimationFrame(updateTheme)}
window.addEventListener('scroll',scheduleTheme,{passive:true});window.addEventListener('resize',scheduleTheme,{passive:true});
const globalSnow=q('#global-snow');
for(let i=0;i<26;i++){
 const flake=make('i');flake.style.setProperty('--x',((i*37+9)%101)+'%');flake.style.setProperty('--delay',(-(i*2.19)%22)+'s');flake.style.setProperty('--duration',(15+i%9*1.8)+'s');flake.style.setProperty('--size',(2+i%4)+'px');
 globalSnow.append(flake)
}
function updateMotion(){
 const effective=motionWanted&&!motionPref.matches,b=q('#motion-toggle');
 document.body.dataset.motion=effective?'on':'off';
 if(!effective){clearTimeout(transitionTimer);delete document.body.dataset.transition}
 b.textContent=effective?'FX ON':'FX OFF';b.setAttribute('aria-pressed',String(effective));
 b.disabled=motionPref.matches;
 b.title=b.disabled?(lang==='ru'?'Системное ограничение движения включено':'System reduced motion is enabled'):(lang==='ru'?(effective?'Выключить эффекты':'Включить эффекты'):(effective?'Turn visual effects off':'Turn visual effects on'));
 b.setAttribute('aria-label',b.title)
}
q('#motion-toggle').addEventListener('click',()=>{motionWanted=!motionWanted;try{localStorage.setItem('sunfiesta-archive-motion',motionWanted?'on':'off')}catch{}updateMotion()});
motionPref.addEventListener('change',updateMotion);
function renderDesign(){
 const target=q('#design-grid'),list=data.design.filter(d=>designFilter==='all'||d.cat===designFilter);
 target.replaceChildren();
 list.forEach(d=>{
  const card=make('article','design-card'+((designFilter==='all'&&['wrapatelier','notte'].includes(d.id))?' featured-design':''));
  card.dataset.id=d.id;card.append(cover(d));
  const title=make('div','design-card-title'),left=make('div');left.append(make('h3',null,d.title),make('p',null,d[lang]));title.append(left,make('span',null,category(d.cat)));card.append(title);target.append(card)
 });
}
function renderVideos(){
 const box=q('#film-list');box.replaceChildren();
 data.videos.forEach(v=>{const a=elLink(v.href,'','film-card'),wrap=make('div','film-cover'),im=make('img');im.src=v.img;im.alt=v.title+' trailer cover';im.loading='lazy';im.decoding='async';wrap.append(im,make('span','play-icon','▶'));a.append(wrap,make('h3',null,v.title),make('p',null,v[lang]));box.append(a)});
}
function detailMedia(){
 if(!currentDetail)return;const images=[currentDetail.img,...(currentDetail.screens||[])];currentPhoto=(currentPhoto+images.length)%images.length;
 q('#detail-image').src=images[currentPhoto];q('#detail-image').alt=currentDetail.title+' — '+String(currentPhoto+1);
 q('#detail-pager').hidden=images.length<2;q('#detail-image-count').textContent=(currentPhoto+1)+' / '+images.length;
}
function detailCopy(){
 if(!currentDetail)return;
 const d=currentDetail;
 q('#detail-kind').textContent=category(d.cat)+' · '+t(d.status);q('#detail-title').textContent=d.title;q('#detail-desc').textContent=d[lang];
 const links=q('#detail-links');links.replaceChildren();
 if(d.play)links.append(elLink(d.play,t('play'),'button'));
 if(d.itch)links.append(elLink(d.itch,t('download'),'button'));
 if(d.video)links.append(elLink(d.video,t('watch')+' ↗','button'));
}
function openDetail(item,opener,photo=0){
 currentDetail=item;currentPhoto=photo;lastFocus=opener||document.activeElement;detailMedia();detailCopy();q('#detail').showModal();document.body.style.overflow='hidden';q('#detail-close').focus();
}
q('#detail').addEventListener('close',()=>{document.body.style.overflow='';if(lastFocus?.isConnected)lastFocus.focus();currentDetail=null});
q('#detail').addEventListener('click',e=>{if(e.target===q('#detail'))q('#detail').close()});
q('#detail-close').addEventListener('click',()=>q('#detail').close());
q('#detail-prev').addEventListener('click',()=>{currentPhoto--;detailMedia()});q('#detail-next').addEventListener('click',()=>{currentPhoto++;detailMedia()});
q('#detail').addEventListener('keydown',e=>{if(!q('#detail-pager').hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();currentPhoto+=e.key==='ArrowLeft'?-1:1;detailMedia()}});
function wireFilters(id,set,render){
 q(id).addEventListener('click',e=>{
  const b=e.target.closest('[data-filter]');if(!b)return;
  set(b.dataset.filter);qa(id+' [data-filter]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b))});render()
 })
}
wireFilters('#game-filters',x=>gameFilter=x,renderGames);wireFilters('#design-filters',x=>designFilter=x,renderDesign);
q('#game-search').addEventListener('input',renderGames);
qa('.feature-select').forEach(b=>b.addEventListener('click',()=>showSlide(+b.dataset.slide)));
q('#hero-prev').addEventListener('click',()=>showSlide(activeSlide-1));q('#hero-next').addEventListener('click',()=>showSlide(activeSlide+1));
q('#back-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
function setLanguage(){
 document.documentElement.lang=lang;
 qa('[data-en][data-ru]').forEach(n=>n.textContent=n.dataset[lang]);
 q('#language').textContent=(lang==='en'?'RU':'EN')+' ↗';q('#language').setAttribute('aria-label',t('lang'));q('#language').title=t('lang');
 q('#game-search').placeholder=t('search');q('#game-search').setAttribute('aria-label',t('search'));
 q('#hero-next').setAttribute('aria-label',t('next'));q('#hero-prev').setAttribute('aria-label',t('prev'));q('#detail-close').setAttribute('aria-label',t('close'));
 showSlide(activeSlide);renderGames();renderDesign();renderVideos();detailCopy();updateMotion();
}
q('#language').addEventListener('click',()=>{lang=lang==='en'?'ru':'en';try{localStorage.setItem('sunfiesta-archive-lang',lang)}catch{}setLanguage()});
q('#browser-count').textContent=data.games.filter(g=>g.play).length;
q('#case-count').textContent=data.design.length;q('#film-count').textContent=data.videos.length;
setLanguage();
})();
