(() => {
'use strict';
const data=window.ARCHIVE;
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
let lang='en',activeSlide=0,gameFilter='horror',designFilter='all',currentDetail=null,currentPhoto=0,lastFocus=null;
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let motionWanted=true,themeFrame=0,themeTimer=0,transitionTimer=0,themeCandidate='studio',committedTheme='studio';
try { motionWanted=localStorage.getItem('sunfiesta-archive-motion')!=='off' } catch {}
const leadIds={horror:'mirwana',winter:'coffee',arcade:'neon',puzzle:'echo',sim:'garage'};
const genres=[
 {id:'horror',en:'Horror',ru:'Хорроры',sk:'Horory',mark:'REC • SP',index:'01'},
 {id:'winter',en:'Winter games',ru:'Новогодние игры',sk:'Zimné hry',mark:'✦',index:'02'},
 {id:'arcade',en:'Arcade',ru:'Аркады',sk:'Arkády',mark:'◆',index:'03'},
 {id:'puzzle',en:'Puzzles',ru:'Головоломки',sk:'Logické hry',mark:'+',index:'04'},
 {id:'sim',en:'Simulation',ru:'Симуляторы',sk:'Simulátory',mark:'▤',index:'05'}
];
const languages=['en','ru','sk'];
const queryLanguage=new URL(location.href).searchParams.get('lang');
const requestedGenre=location.hash.replace('#genre-','');if(genres.some(g=>g.id===requestedGenre))gameFilter=requestedGenre;
try {
 const saved=localStorage.getItem('sunfiesta-archive-lang');
 lang=languages.includes(queryLanguage)?queryLanguage:languages.includes(saved)?saved:'en';
 if(languages.includes(queryLanguage))localStorage.setItem('sunfiesta-archive-lang',lang);
} catch { if(languages.includes(queryLanguage))lang=queryLanguage }

const words={
en:{show:'View',play:'Play ↗',download:'Get game ↗',game:'Explore the game',winter:'Explore collection',watch:'Watch trailer',gallery:'View image',titles:'projects',results:'projects shown',prototype:'Prototype / unreleased',released:'Released',concept:'Concept',search:'Find a game',empty:'No matching projects. Try another search.',close:'Close details',next:'Next feature',prev:'Previous feature',lang:'Switch to Russian',horror:'Horror',winterCat:'Winter',puzzle:'Puzzle',sim:'Simulation',arcade:'Arcade',graphic:'Graphics',website:'Web design',interactive:'Interactive'},
ru:{show:'Смотреть',play:'Играть ↗',download:'Скачать ↗',game:'Открыть игру',winter:'Открыть подборку',watch:'Смотреть трейлер',gallery:'Открыть изображение',titles:'проектов',results:'показано проектов',prototype:'Прототип / не выпущен',released:'Релиз',concept:'Концепт',search:'Найти игру',empty:'Ничего не найдено. Попробуй другой запрос.',close:'Закрыть детали',next:'Следующий проект',prev:'Предыдущий проект',lang:'Переключить на английский',horror:'Хоррор',winterCat:'Зима',puzzle:'Головоломка',sim:'Симулятор',arcade:'Аркада',graphic:'Графика',website:'Веб-дизайн',interactive:'Интерактив'}
};
words.sk={show:'Zobraziť',play:'Hrať ↗',download:'Stiahnuť ↗',game:'Otvoriť hru',winter:'Otvoriť kolekciu',watch:'Pozrieť upútavku',gallery:'Zobraziť obrázok',titles:'projektov',results:'zobrazených projektov',prototype:'Prototyp / nevydaný',released:'Vydaná hra',concept:'Koncept',search:'Nájsť hru',empty:'Nenašli sa žiadne projekty. Skús hľadať iný výraz.',close:'Zatvoriť podrobnosti',next:'Nasledujúci projekt',prev:'Predchádzajúci projekt',lang:'Jazyk stránky',horror:'Horor',winterCat:'Zima',puzzle:'Logická hra',sim:'Simulátor',arcade:'Arkáda',graphic:'Grafika',website:'Webdizajn',interactive:'Interaktívne'};
Object.assign(words.en,{lang:'Site language',nav:'Main navigation',home:'SunFiestaDev home',featured:'Featured projects',gameFilters:'Game filters',designFilters:'Design filters',nextImage:'Next image',prevImage:'Previous image',artwork:'Project artwork',gameplay:'Gameplay',trailerCover:'Trailer cover',image:'Image',logo:'SunFiestaDev — Game Development',motionOff:'Turn visual effects off',motionOn:'Turn visual effects on',reduce:'System reduced motion is enabled',fxOn:'FX ON',fxOff:'FX OFF',pageTitle:'SunFiestaDev — My projects',pageDescription:'Independent games, design concepts and interactive web projects.'});
Object.assign(words.ru,{lang:'Язык сайта',nav:'Главная навигация',home:'Главная SunFiestaDev',featured:'Избранные проекты',gameFilters:'Фильтры игр',designFilters:'Фильтры дизайна',nextImage:'Следующее изображение',prevImage:'Предыдущее изображение',artwork:'Изображение проекта',gameplay:'Кадр игры',trailerCover:'Обложка трейлера',image:'Изображение',logo:'SunFiestaDev — разработка игр',motionOff:'Выключить эффекты',motionOn:'Включить эффекты',reduce:'Системное ограничение движения включено',fxOn:'FX ВКЛ',fxOff:'FX ВЫКЛ',pageTitle:'SunFiestaDev — Мои проекты',pageDescription:'Независимые игры, дизайн-концепты и интерактивные веб-проекты.'});
Object.assign(words.sk,{nav:'Hlavná navigácia',home:'Domov SunFiestaDev',featured:'Vybrané projekty',gameFilters:'Filtrovanie hier',designFilters:'Filtrovanie dizajnu',nextImage:'Nasledujúci obrázok',prevImage:'Predchádzajúci obrázok',artwork:'Náhľad projektu',gameplay:'Ukážka hry',trailerCover:'Obálka upútavky',image:'Obrázok',logo:'SunFiestaDev — vývoj hier',motionOff:'Vypnúť vizuálne efekty',motionOn:'Zapnúť vizuálne efekty',reduce:'V systéme je zapnuté obmedzenie pohybu',fxOn:'FX ZAP',fxOff:'FX VYP',pageTitle:'SunFiestaDev — Moje projekty',pageDescription:'Nezávislé hry, dizajnové koncepty a interaktívne webové projekty.'});
Object.assign(words.en,{development:'In development',follow:'Follow development',playClip:'Play development video',pauseClip:'Pause development video',replayClip:'Replay development video',clipError:'Video could not be played. Try again.'});
Object.assign(words.ru,{development:'В разработке',follow:'Следить за разработкой',playClip:'Воспроизвести видео разработки',pauseClip:'Приостановить видео разработки',replayClip:'Повторить видео разработки',clipError:'Не удалось воспроизвести видео. Попробуй ещё раз.'});
Object.assign(words.sk,{development:'Vo vývoji',follow:'Sledovať vývoj',playClip:'Prehrať video z vývoja',pauseClip:'Pozastaviť video z vývoja',replayClip:'Znova prehrať video z vývoja',clipError:'Video sa nepodarilo prehrať. Skús to znova.'});
let t=k=>words[lang][k]||words.en[k]||k;
const category=v=>t(v==='winter'?'winterCat':v);
function make(tag,cls,txt){let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function elLink(href,txt,cls){let a=make('a',cls,txt);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function cover(item,flag){
 const b=make('button','cover-button');b.type='button';b.setAttribute('aria-label',t('show')+' '+item.title);
 const im=make('img');im.src=item.img;im.alt=t('artwork')+': '+item.title;im.loading='lazy';im.decoding='async';b.append(im);
 if(flag)b.append(make('span','flag',flag));
 b.addEventListener('click',()=>openDetail(item,b));return b;
}
function countGames(n){
 if(lang==='en')return n+' '+(n===1?'game':'games');
 if(lang==='sk')return n+' '+(n===1?'hra':n>=2&&n<=4?'hry':'hier');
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
 panel.setAttribute('aria-label',genre[lang]);
 if(genre.id==='winter')panel.append(elLink('https://izitonfog.github.io/sunfiesta-winter-arcade/',t('winter')+' ↗','winter-collection-link'));
 const grid=make('div','category-cards');
 list.forEach(g=>grid.append(gameCard(g)));panel.append(grid);return panel;
}
const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function renderGames(){
 const target=q('#game-grid'),s=fold(q('#game-search').value.trim());
 let list=data.games.filter(g=>(s||g.cat===gameFilter)&&(!s||fold([g.title,g.en,g.ru,g.sk,g.cat,category(g.cat),t(g.status),genres.find(x=>x.id===g.cat)?.[lang]].join(' ')).includes(s)));
 target.replaceChildren();
 if(s){const grid=make('div','search-results-grid');list.forEach(g=>grid.append(gameCard(g)));target.append(grid)}else{genres.forEach(genre=>{const matches=list.filter(g=>g.cat===genre.id);if(matches.length)target.append(genrePanel(genre,matches))})}
 qa('#game-filters [data-filter]').forEach(el=>{const selected=!s&&el.dataset.filter===gameFilter;el.classList.toggle('active',selected);el.setAttribute('aria-pressed',String(selected))});
 if(!list.length)target.append(make('p','empty',t('empty')));
 q('#game-results').textContent=countGames(list.length);
 scheduleTheme();
}
function findTheme(){
 const marker=Math.min(innerHeight*.40,340),panels=qa('.genre-section');
 const mirwana=q('#mirwana')?.getBoundingClientRect();if(mirwana&&mirwana.top<=marker&&mirwana.bottom>=marker)return 'horror';
 const upcoming=q('#bootcamp')?.getBoundingClientRect();
 if(upcoming&&upcoming.top<=marker&&upcoming.bottom>=marker)return 'horror';
 const active=panels.find(el=>{const rect=el.getBoundingClientRect();return rect.top<=marker&&rect.bottom>=marker});
 if(active)return active.dataset.genre;
 const gamesRect=q('#games').getBoundingClientRect();
 if(!q('#game-search').value.trim()&&panels.some(el=>el.dataset.genre===gameFilter)&&gamesRect.top<=marker+60&&gamesRect.bottom>=marker)return gameFilter;
 // Keep the current room in its small inter-section gap instead of flickering to studio.
 const current=panels.find(el=>el.dataset.genre===committedTheme);
 if(current){
  const rect=current.getBoundingClientRect();
  if(rect.top<=marker+22&&rect.bottom>=marker-22)return committedTheme;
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
  transitionTimer=setTimeout(()=>delete document.body.dataset.transition,420)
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
  },next==='studio'?160:200);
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
 b.textContent=effective?t('fxOn'):t('fxOff');b.setAttribute('aria-pressed',String(effective));
 b.disabled=motionPref.matches;
 b.title=b.disabled?t('reduce'):(effective?t('motionOff'):t('motionOn'));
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
 data.videos.forEach(v=>{const a=elLink(v.href,'','film-card'),wrap=make('div','film-cover'),im=make('img');im.src=v.img;im.alt=t('trailerCover')+': '+v.title;im.loading='lazy';im.decoding='async';wrap.append(im,make('span','play-icon','▶'));a.append(wrap,make('h3',null,v.title),make('p',null,v[lang]));box.append(a)});
}
function detailMedia(){
 if(!currentDetail)return;const images=[currentDetail.img,...(currentDetail.screens||[])];currentPhoto=(currentPhoto+images.length)%images.length;
 q('#detail-image').src=images[currentPhoto];q('#detail-image').alt=t('image')+' '+String(currentPhoto+1)+' — '+currentDetail.title;
 const cap=q('#detail-image-caption'),caption=currentDetail.captions?.[currentPhoto]?.[lang];cap.hidden=!caption;cap.textContent=caption||'';if(caption)q('#detail-image').alt=currentDetail.title+' — '+caption;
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
 if(d.updateLink)links.append(elLink(d.updateLink,t('follow')+' ↗','button'));
}
function openDetail(item,opener,photo=0){
 currentDetail=item;currentPhoto=photo;lastFocus=opener||document.activeElement;detailMedia();detailCopy();q('#detail').showModal();document.body.style.overflow='hidden';q('#detail-close').focus();
}
qa('[data-mw-photo]').forEach(button=>button.addEventListener('click',()=>openDetail(data.games.find(g=>g.id==='mirwana'),button,Number(button.dataset.mwPhoto))));
qa('[data-bc-photo]').forEach(button=>button.addEventListener('click',()=>openDetail(data.bootcamp,button,Number(button.dataset.bcPhoto))));
const devClip=q('#bootcamp-clip'),devToggle=q('#bootcamp-video-toggle'),devWrap=q('#bootcamp-clip-wrap');
let clipFailed=false;
function updateClipControl(){
 const playing=!devClip.paused&&!devClip.ended;
 const label=playing?t('pauseClip'):devClip.ended?t('replayClip'):t('playClip');
 devWrap.classList.toggle('is-playing',playing);devToggle.setAttribute('aria-pressed',String(playing));devToggle.setAttribute('aria-label',label);devToggle.title=label;
 q('#bootcamp-video-icon').textContent=playing?'Ⅱ':devClip.ended?'↻':'▶';
 q('#bootcamp-video-status').textContent=clipFailed?t('clipError'):'';
}
devToggle.addEventListener('click',async()=>{
 clipFailed=false;
 if(devClip.paused||devClip.ended){
  if(devClip.ended)devClip.currentTime=0;
  devClip.muted=true;
  try{await devClip.play()}catch{clipFailed=true;updateClipControl()}
 }else devClip.pause();
});
for(const event of ['play','pause','ended'])devClip.addEventListener(event,updateClipControl);
devClip.addEventListener('error',()=>{clipFailed=true;updateClipControl()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!devClip.paused)devClip.pause()});
q('#detail').addEventListener('close',()=>{document.body.style.overflow='';if(lastFocus?.isConnected)lastFocus.focus();currentDetail=null});
q('#detail').addEventListener('click',e=>{if(e.target===q('#detail'))q('#detail').close()});
q('#detail-close').addEventListener('click',()=>q('#detail').close());
q('#detail-prev').addEventListener('click',()=>{currentPhoto--;detailMedia()});q('#detail-next').addEventListener('click',()=>{currentPhoto++;detailMedia()});
q('#detail').addEventListener('keydown',e=>{if(!q('#detail-pager').hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();currentPhoto+=e.key==='ArrowLeft'?-1:1;detailMedia()}});
function wireFilters(id,set,render){
 q(id).addEventListener('click',e=>{
  const b=e.target.closest('[data-filter]');if(!b)return;
  set(b.dataset.filter);if(id==='#game-filters'){q('#game-search').value='';history.replaceState(null,'','#genre-'+gameFilter)}qa(id+' [data-filter]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b))});render();
  if(id==='#game-filters'){clearTimeout(themeTimer);themeTimer=0;const explicit=gameFilter!=='all'?gameFilter:findTheme();themeCandidate=explicit;commitTheme(explicit)}
 })
}
wireFilters('#game-filters',x=>gameFilter=x,renderGames);wireFilters('#design-filters',x=>designFilter=x,renderDesign);
q('#game-search').addEventListener('input',renderGames);
q('#back-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'instant'}));
function setLanguage(){
 document.documentElement.lang=lang;document.title=t('pageTitle');
 q('.milestone strong').textContent=lang==='en'?'2,911':'2\u202f911';
 q('meta[name="description"]').content=t('pageDescription');
 const ogTitle=q('meta[property="og:title"]'),ogDesc=q('meta[property="og:description"]');
 if(ogTitle)ogTitle.content=t('pageTitle');if(ogDesc)ogDesc.content=t('pageDescription');
 qa('[data-en][data-ru][data-sk]').forEach(n=>n.textContent=n.dataset[lang]);
 qa('[data-alt-en]').forEach(n=>n.alt=n.getAttribute('data-alt-'+lang));
 qa('[data-aria-en]').forEach(n=>n.setAttribute('aria-label',n.getAttribute('data-aria-'+lang)));
 q('#language').value=lang;q('#language').setAttribute('aria-label',t('lang'));q('#language').title=t('lang');
 q('#game-search').placeholder=t('search');q('#game-search').setAttribute('aria-label',t('search'));
 q('.masthead .wordmark').setAttribute('aria-label',t('home'));
 q('.masthead nav').setAttribute('aria-label',t('nav'));
 q('#game-filters').setAttribute('aria-label',t('gameFilters'));
 q('#design-filters').setAttribute('aria-label',t('designFilters'));
 q('#detail-close').setAttribute('aria-label',t('close'));
 q('#detail-prev').setAttribute('aria-label',t('prevImage'));q('#detail-next').setAttribute('aria-label',t('nextImage'));
 q('.source-link').href='credits.html?lang='+lang;
 renderGames();renderDesign();renderVideos();detailCopy();if(currentDetail)detailMedia();updateMotion();updateClipControl();
}
q('#language').addEventListener('change',e=>{
 const selected=e.target.value;if(!languages.includes(selected))return;
 lang=selected;try{localStorage.setItem('sunfiesta-archive-lang',lang)}catch{}
 try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u.href)}catch{}
 setLanguage();
});

setLanguage();
if(location.hash.startsWith('#genre-'))requestAnimationFrame(()=>q(location.hash)?.scrollIntoView());
window.addEventListener('hashchange',()=>{const genre=location.hash.replace('#genre-','');if(genres.some(g=>g.id===genre)){gameFilter=genre;q('#game-search').value='';renderGames();requestAnimationFrame(()=>q('#genre-'+genre)?.scrollIntoView())}});
})();
