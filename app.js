(() => {
'use strict';
const data=window.ARCHIVE;
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
let lang='en',activeSlide=0,gameFilter='all',designFilter='all',currentDetail=null,currentPhoto=0,lastFocus=null;
try { lang=localStorage.getItem('sunfiesta-archive-lang')==='ru'?'ru':'en' } catch {}
const words={
en:{show:'View',play:'Play ↗',download:'Get game ↗',game:'Explore the game',winter:'Explore collection',watch:'Watch trailer',gallery:'View image',titles:'projects',results:'projects shown',prototype:'Prototype / unreleased',released:'Released',concept:'Concept / demonstration',search:'Find a game',empty:'No matching projects. Try another search.',close:'Close details',next:'Next feature',prev:'Previous feature',lang:'Switch to Russian',horror:'Horror',winterCat:'Winter',puzzle:'Puzzle',sim:'Simulation',arcade:'Arcade',graphic:'Graphics',website:'Web design',interactive:'Interactive'},
ru:{show:'Смотреть',play:'Играть ↗',download:'Скачать ↗',game:'Открыть игру',winter:'Открыть подборку',watch:'Смотреть трейлер',gallery:'Открыть изображение',titles:'проектов',results:'показано проектов',prototype:'Прототип / не выпущен',released:'Релиз',concept:'Концепт / демонстрация',search:'Найти игру',empty:'Ничего не найдено. Попробуй другой запрос.',close:'Закрыть детали',next:'Следующий проект',prev:'Предыдущий проект',lang:'Переключить на английский',horror:'Хоррор',winterCat:'Зима',puzzle:'Головоломка',sim:'Симулятор',arcade:'Аркада',graphic:'Графика',website:'Веб-дизайн',interactive:'Интерактив'}
};
let t=k=>words[lang][k]||k;
const category=v=>t(v==='winter'?'winterCat':v);
const hero=[
 {id:'mirwana',title:'MIRWANA: <br>Grandma’s House',en:['01 / UNITY · FIRST PERSON HORROR','A dark house. A live stream. Something beyond the chat.'],ru:['01 / UNITY · ПСИХОЛОГИЧЕСКИЙ ХОРРОР','Тёмный дом. Прямой эфир. И нечто за пределами чата.'],url:'https://sunfiesta.itch.io/mirwana',action:'game',alt:'MIRWANA: Grandma’s House gameplay screenshot'},
 {id:'coffee',title:'Christmas <br>Coffee',en:['02 / GODOT · IMMERSIVE SIMULATION','Snow outside. A warm café inside. Make every cup count.'],ru:['02 / GODOT · СИМУЛЯТОР','Снег на улице. Тепло в кофейне. Приготовь идеальный кофе.'],url:'https://sunfiesta.itch.io/christmas-coffee',action:'game',alt:'Christmas Coffee gameplay screenshot'},
 {id:'winter-reel',title:'The Night <br>Before Midnight',en:['03 / SIX WINTER GAMES · COLLECTION','One festive evening, six different small game worlds.'],ru:['03 / ШЕСТЬ ЗИМНИХ ИГР · ПОДБОРКА','Один праздничный вечер, шесть разных игровых миров.'],url:'https://izitonfog.github.io/sunfiesta-winter-arcade/',action:'winter',alt:'Winter Arcade collection trailer cover'}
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
function renderGames(){
 const target=q('#game-grid'),s=q('#game-search').value.trim().toLowerCase();
 let list=data.games.filter(g=>(gameFilter==='all'||g.cat===gameFilter)&&(!s||[g.title,g.en,g.ru,g.cat,category(g.cat),t(g.status)].join(' ').toLowerCase().includes(s)));
 target.replaceChildren();
 list.forEach(g=>{
  const card=make('article','game-card');card.dataset.id=g.id;card.append(cover(g,g.status==='prototype'?t(g.status):null));
  const info=make('div','game-info'),block=make('div');
  block.append(make('h3',null,g.title),make('small',null,category(g.cat)+(g.status==='prototype'?' · '+t(g.status):'')));info.append(block);
  if(g.play||g.itch)info.append(elLink(g.play||g.itch,g.play?t('play'):t('download')));
  else{const b=make('button',null,t('show')+' ↗');b.type='button';b.addEventListener('click',()=>openDetail(g,b));info.append(b)}
  card.append(info);target.append(card);
 });
 if(!list.length)target.append(make('p','empty',t('empty')));
 q('#game-results').textContent=list.length+' / '+data.games.length+' '+t('results');
}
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
function openDetail(item,opener){
 currentDetail=item;currentPhoto=0;lastFocus=opener||document.activeElement;detailMedia();detailCopy();q('#detail').showModal();document.body.style.overflow='hidden';q('#detail-close').focus();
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
 showSlide(activeSlide);renderGames();renderDesign();renderVideos();detailCopy();
}
q('#language').addEventListener('click',()=>{lang=lang==='en'?'ru':'en';try{localStorage.setItem('sunfiesta-archive-lang',lang)}catch{}setLanguage()});
q('#browser-count').textContent=data.games.filter(g=>g.play).length;
q('#case-count').textContent=data.design.length;q('#film-count').textContent=data.videos.length;
setLanguage();
})();
