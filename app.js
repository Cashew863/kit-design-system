'use strict';
/* Documentation shell. Component and foundation values are loaded from the local Figma JSON export. */
const navGroups = [
  {title:'Документация',items:[['start','Начало работы'],['agents','Работа с агентами']]},
  {title:'Основы',items:[['typography','Типографика'],['colors','Цвета и темы'],['grids','Сетки и структура'],['spacing','Отступы и размеры'],['icons','Иконки']]},
  {title:'Компоненты',items:[['button','Button'],['chips','Chips'],['badges','Badges'],['switches','Switches'],['inputs','Inputs'],['textarea','TextArea'],['select','Select'],['dropdown','Dropdown'],['multiselect','MultiSelect'],['dragdrop','Drag&Drop'],['uploader','Uploader'],['number','Number']]}
];
const docs = {
 button:{name:'Button',desc:'Запускает действие.',control:'Используйте одну основную кнопку для ключевого действия.',avoid:'Не заменяйте кнопкой обычную навигационную ссылку.'},
 chips:{name:'Chips',desc:'Компактный элемент выбора, фильтра или категории.',control:'Повторяющиеся фильтры, которые можно быстро включить и выключить.',avoid:'Не применяйте чипы для длинного текста или сложных действий.'},
 badges:{name:'Badges',desc:'Коротко сообщают статус объекта или дополнительное свойство.',control:'Подпишите статус текстом и только затем подкрепите цветом.',avoid:'Не полагайтесь только на цвет или делайте badge кнопкой.'},
 switches:{name:'Switches',desc:'Выключатель с двумя взаимоисключающими состояниями.',control:'Используйте для изменения настройки, эффект которой понятен сразу.',avoid:'Не применяйте для действия, которое требует подтверждения или сохранения формы.'},
 inputs:{name:'Inputs',desc:'Однострочные поля для ввода и редактирования данных.',control:'Давайте видимый label, подсказку и ясное сообщение об ошибке.',avoid:'Не используйте placeholder как единственную подпись.'},
 textarea:{name:'TextArea',desc:'Многострочное поле для комментариев и описаний.',control:'Покажите допустимую длину и поясните назначение поля.',avoid:'Не ограничивайте высоту так, чтобы текст невозможно было прочитать.'},
 select:{name:'Select',desc:'Выбор одного значения из заданного списка.',control:'Используйте, когда возможен один ответ среди нескольких вариантов.',avoid:'Не скрывайте критически важные варианты без понятного label.'},
 dropdown:{name:'Dropdown',desc:'Выпадающий список действий, доступный по триггеру.',control:'Используйте для группы связанных второстепенных операций.',avoid:'Не скрывайте главное действие внутри меню.'},
 multiselect:{name:'MultiSelect',desc:'Позволяет одновременно выбрать несколько вариантов.',control:'Отображайте число выбранных вариантов и способ их снять.',avoid:'Не применяйте, когда правильным может быть только один ответ.'},
 dragdrop:{name:'Drag&Drop',desc:'Зона перетаскивания файлов с альтернативным выбором через диалог.',control:'Всегда оставляйте доступный с клавиатуры способ выбора.',avoid:'Не ограничивайте загрузку только жестом перетаскивания.'},
 uploader:{name:'Uploader',desc:'Выбор и предварительное отображение загружаемых файлов.',control:'Укажите формат, лимиты и результат выбора.',avoid:'Не показывайте успешную загрузку на сервер, если файл только выбран локально.'},
 number:{name:'Number',desc:'Числовое поле с шагом изменения значения.',control:'Явно указывайте единицы, границы и шаг.',avoid:'Не применяйте для идентификаторов, телефонов и других строк из цифр.'}
};
const keys = [{id:'home',title:'Обзор',group:'Главная'},...navGroups.flatMap(group=>group.items.map(item=>({id:item[0],title:item[1],group:group.title})))];
const byKey=Object.fromEntries(keys.map(v=>[v.id,v]));
const routeAliases={main:'home',examples:'start'};
const $=id=>document.getElementById(id);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>safe(s.toLowerCase());
const icons={plus:'M12 5v14M5 12h14',minus:'M5 12h14',cross:'M6 6l12 12M18 6 6 18',check:'m5 12 4 4L19 6',chevron:'m6 9 6 6 6-6',search:'M16 16l4 4M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',upload:'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',arrow:'M4 12h16m-6-6 6 6-6 6',info:'M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',settings:'M12 9v6m-3-3h6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',user:'M4 20c0-5 3-7 8-7s8 2 8 7M12 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z',mail:'M3 5h18v14H3zM3 5l9 8 9-8'};
let toastTimer;
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2200)}
async function copy(text){try {await navigator.clipboard.writeText(text);toast('Скопировано')}catch {const previousFocus=document.activeElement;const input=document.createElement('textarea');input.value=text;input.setAttribute('readonly','');input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();let okay=false;try{okay=document.execCommand('copy')}catch{}input.remove();if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus({preventScroll:true});if(okay)toast('Скопировано');else toast('Значение: '+text)}}
function setTheme(mode,remember=false){
 const next=mode==='dark'?'dark':'light';document.documentElement.dataset.theme=next;
 if(remember)try{localStorage.setItem('ds-theme',next)}catch(e){}
 const toggle=$('theme-toggle');if(toggle){toggle.setAttribute('aria-pressed',String(next==='dark'));toggle.setAttribute('aria-label',next==='dark'?'Включить светлую тему':'Включить тёмную тему');toggle.innerHTML=sourceIcon(next==='dark'?'56:15106':'56:15067','theme-icon')+'<span class="theme-label">'+(next==='dark'?'Светлая тема':'Тёмная тема')+'</span>'}
 if(remember){window.KITMotion?.theme(toggle);const route=currentRoute();if(route==='colors')window.DS_FOUNDATIONS?.syncColorTheme?.();if(docs[route])window.DS_COMPONENTS?.syncSiteTheme?.(next);}
}
function currentRoute(){const r=location.hash.slice(1);return byKey[r]?r:routeAliases[r]||'home'}
function nav(id){$('navigation').innerHTML=navGroups.map(group=>'<details class="nav-group"'+(group.items.some(([key])=>key===id)?' open':'')+'><summary>'+safe(group.title)+'</summary><div class="nav-items">'+group.items.map(([key,name])=>'<a href="#'+key+'"'+(key===id?' aria-current="page"':'')+'>'+safe(name)+'</a>').join('')+'</div></details>').join('')}
function header(id,title,desc){return '<header class="page-header"><h1>'+safe(title)+'</h1><p>'+safe(desc)+'</p></header>'}
function tile(id,desc,index){return '<a href="#'+id+'" class="tile"><span class="tile-top"><span class="index">'+String(index).padStart(2,'0')+'</span><span class="tile-arrow">↗</span></span><strong>'+safe(byKey[id].title)+'</strong><span>'+safe(desc)+'</span></a>'}
function section(title,small=''){return '<div class="section-heading"><h2>'+safe(title)+'</h2><small>'+safe(small)+'</small></div>'}
function notice(text){return '<div class="notice"><strong>Статус</strong><p>'+safe(text)+'</p></div>'}
// Original SVGs extracted with "node ds.cjs svg <id>". Avoid loading the entire icon catalog for the shell.
function sourceIcon(id,cls=''){
 return '<img aria-hidden="true" alt="" class="'+cls+'" src="shell-icons/'+id.replace(':','-')+'.svg">';
}
// Each sheet is an original paint style. Only the illustration changes palettes.
const families = ['Blue', 'Pink', 'Green', 'Yellow', 'Red'];
let paletteIndex = 0;
function whaleArt(){
 const currents = Array.from({length:11},(_,i)=>{
  const n=i-5;
  return `<path d="M0 ${185+n*9} C150 ${18+n*15} 375 ${362+n*13} 660 ${120+n*10}"/>`;
 }).join('');
 const sheets = [4,3,2,1,0].map(i=>`
   <g transform="translate(${i*24} ${i*6})">
     <g class="whale-sheet" style="--depth:${i};--tone:var(--tone-${i})">
       <use href="#whale-form" class="whale-edge" y="4"/>
       <use href="#whale-form" class="whale-face"/>
       ${i===0?'<circle class="whale-eye" cx="197.6" cy="176.95" r="13.375"/>':''}
     </g>
   </g>`).join('');
 return `<div class="palette">
   <button type="button" class="palette-next" aria-label="Сменить цвет кита" aria-describedby="paint-value">
     <svg class="whale-art" viewBox="0 0 660 340" fill="none" aria-hidden="true" focusable="false">
       <defs>
         <g id="whale-form"><use href="#kit-whale" transform="translate(112 -21) scale(5.35)"/></g>
         <linearGradient id="current-ink">
           <stop stop-color="var(--tone-1)" stop-opacity="0"/>
           <stop offset=".26" stop-color="var(--tone-1)"/>
           <stop offset=".74" stop-color="var(--tone-1)"/>
           <stop offset="1" stop-color="var(--tone-1)" stop-opacity="0"/>
         </linearGradient>
       </defs>
       <g class="currents" stroke="url(#current-ink)" stroke-width="1">${currents}</g>
       <g stroke="currentColor" stroke-width="1.3">
         <path d="M118 43h14m-7-7v14M118 292h14m-7-7v14M544 43h14m-7-7v14M544 292h14m-7-7v14"/>
       </g>
       <g class="whale-stack">${sheets}</g>
     </svg>
     <span class="palette-pointer" aria-hidden="true">
       <svg viewBox="0 0 30 32" width="30" height="32" fill="currentColor"><path d="M2 2L28 17L16 19L10 30Z" stroke="var(--site-canvas)" stroke-width="2.5" stroke-linejoin="round"/></svg>
       <span>Сменить цвет</span>
     </span>
   </button>
   <button class="palette-copy" type="button">
     <span class="paint-swatch"></span>
     <span id="paint-value" aria-live="polite" aria-atomic="true"><b></b> <span></span></span>
     ${sourceIcon('56:15740','copy-glyph')}
   </button>
 </div>`;
}
function mountPalette(){
 const stage=document.querySelector('.palette'),label=$('paint-value');
 const copyPaint=stage.querySelector('.palette-copy');
 const styles=getComputedStyle(document.documentElement);
 function update(){
  const name=families[paletteIndex],prefix='--figma-color-'+name.toLowerCase()+'-';
  const hex=styles.getPropertyValue(prefix+'500').trim();
  for(let i=0;i<5;i++)stage.style.setProperty('--tone-'+i,'var('+prefix+(500-i*100)+')');
  label.firstElementChild.textContent=name+' 500';
  label.lastElementChild.textContent=hex;
  copyPaint.setAttribute('aria-label','Копировать '+name+' 500, '+hex);
  copyPaint.title='Скопировать '+hex;
 }
 update();
 stage.querySelector('.palette-next').onclick=()=>{
  paletteIndex=(paletteIndex+1)%families.length;
  update();
  window.KITMotion?.swim(stage);
 };
 copyPaint.onclick=()=>copy(label.lastElementChild.textContent);
}
function homeCard(id,title,desc,visual){
 return `<a class="landing-card" href="#${id}">
   <div class="landing-card-copy">
     <h2>${safe(title)}</h2>${sourceIcon('56:13727','section-arrow')}
     <p>${safe(desc)}</p>
   </div>
   <div aria-hidden="true" class="landing-visual">${visual}</div>
 </a>`;
}
function home(){
 const pages=`<div class="motion-doc-art">
    <div class="doc-sheet"></div><div class="doc-sheet"></div>
    <div class="visual-doc">${sourceIcon('56:5890','landing-icon')}<span></span><span></span><span></span></div>
  </div>`;
 const type=`<div class="visual-foundations">
    <span class="sample-aa"><i></i>Aa<i></i></span>
    <div class="color-strip"><i></i><i></i><i></i><i></i><i></i></div>
  </div>`;
 const parts=`<div class="visual-components">
    <span class="mini-input">Поле ввода</span>
    <span class="mini-button">Button ${sourceIcon('56:13727','mini-icon')}</span>
    <span class="mini-chip">Выбрано</span>
  </div>`;
 return `<section class="landing-intro" aria-labelledby="landing-title">
    <div class="landing-copy">
      <h1 id="landing-title">КИТ</h1>
      <p>Дизайн-система для создания интерфейсов.</p>
      <div class="landing-actions">
        <a class="ds-action" href="https://github.com/Cashew863/kit-design-system" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a class="ds-action ds-outline" href="https://www.figma.com/design/X7wtdyCqykxlfwDKdm9HkM/?node-id=122-331" target="_blank" rel="noopener noreferrer">Figma ↗</a>
      </div>
    </div>
    ${whaleArt()}
  </section>
  <div class="landing-grid">
    ${homeCard('start','Документация','Начало работы и рекомендации для агентов.',pages)}
    ${homeCard('typography','Основы','Цвет, типографика, отступы, сетки и иконки.',type)}
    ${homeCard('button','Компоненты','Интерактивные примеры, варианты и состояния.',parts)}
  </div>`;
}
function start(){return header('start','Начало работы','Материалы и инструменты для использования дизайн-системы.')+'<div class="resource-grid resource-grid-with-git"><a class="resource-card" href="https://github.com/Cashew863/kit-design-system" target="_blank" rel="noopener noreferrer">'+sourceIcon('56:5887','resource-icon')+'<h2>GitHub</h2><p>Контракты компонентов, токены, SVG и инструкции для агентов.</p><span class="resource-action">Открыть репозиторий ↗</span></a><a class="resource-card" href="https://www.figma.com/design/X7wtdyCqykxlfwDKdm9HkM/?node-id=122-331" target="_blank" rel="noopener noreferrer">'+sourceIcon('56:5890','resource-icon')+'<h2>Figma</h2><p>Исходные стили, переменные, компоненты.</p><span class="resource-action">Открыть файл ↗</span></a><a class="resource-card" href="tokens.css" target="_blank" rel="noopener">'+sourceIcon('56:5887','resource-icon')+'<h2>Токены CSS</h2><p>Проверенные значения и стили для вёрстки.</p><span class="resource-action">Открыть файл ↗</span></a></div><a class="wide-resource" href="#agents"><div><h2>Работа с агентами</h2><p>Инструкция и команды для работы с дизайн-системой.</p></div>'+sourceIcon('56:13727','resource-icon')+'</a><details class="docs-extra"><summary>Об источнике данных</summary><p>Локальная выгрузка из Figma от 22.12.2026. Веб-примеры адаптированы; при отсутствии исходных слоёв и свойств используйте ссылку на компонент. У Number и Uploader нет подтверждённых тёмных наборов.</p></details>'}
const agentPrompt='Используй авторскую дизайн-систему КИТ из https://github.com/Cashew863/kit-design-system. Открой START-HERE.md и AGENTS.md, выбери нужные контракты, токены и SVG. Используй реальные варианты и точные свойства из каталога. Соблюдай стили Inter, цвета, размеры, состояния и доступность. Если необходимого варианта нет, отметь это как адаптацию. Проверь данные и готовый интерфейс. Задачу интерфейса я опишу отдельно.';
const agentCommands=[['Поиск по задаче','node ds.cjs query кнопка'],['Найти компонент','node ds.cjs component Button'],['Проверить вариант',`node ds.cjs select button '{"Size":"medium","State":"focused"}' dark`],['Получить токен','node ds.cjs token Pink'],['Найти иконку','node ds.cjs icon Add'],['Проверить данные','npm test']];
function agents(){return header('agents','Работа с агентами','Используйте дизайн-систему как источник для задач вёрстки.')+'<section class="agent-card"><div class="agent-card-head"><h2>Инструкция для агента</h2><button class="ds-action ds-outline ds-sm" data-doc-copy="prompt" type="button">Копировать</button></div><p class="agent-prompt">'+safe(agentPrompt)+'</p></section><section class="agent-commands"><h2>Локальные команды</h2><p class="meta">Выполняйте в скачанном репозитории КИТ (Node.js 18+).</p><div class="command-list">'+agentCommands.map(([label,cmd],i)=>'<div class="command-row"><span>'+safe(label)+'</span><code>'+safe(cmd)+'</code><button class="ds-action ds-outline ds-sm" data-doc-copy="'+i+'" type="button" aria-label="Копировать '+safe(label)+'">Копировать</button></div>').join('')+'</div></section><a class="wide-resource agent-repo-link" href="https://github.com/Cashew863/kit-design-system" target="_blank" rel="noopener noreferrer"><div><h2>Репозиторий на GitHub</h2><p>Откройте START-HERE, контракты и машиночитаемые данные КИТ.</p></div>'+sourceIcon('56:13727','resource-icon')+'</a>'}
function examples(){return header('examples','Примеры страниц','Одна композиция показывает, как разные группы компонентов могут работать вместе.')+notice('Этот пример — веб-композиция на основе структуры системы, не копия Page examples. Исходные варианты доступны на отдельных страницах компонентов.')+'<div class="example-panel"><h3>Новый проект <span class="badge neutral">Черновик</span></h3><p>Проверьте взаимодействие с формой, не отправляя данные на сервер.</p><form id="example-form"><label class="demo-field" style="width:100%">Название проекта<input class="field" required placeholder="Например, Исследование"></label><label class="demo-field" style="width:100%">Команда<select class="field"><option>Дизайн</option><option>Разработка</option><option>Продукт</option></select></label><label class="demo-field" style="width:100%">Описание<textarea class="field" placeholder="Цель и контекст"></textarea></label><label class="switch"><input type="checkbox" role="switch"><span class="switch-track"></span><span>Уведомления</span></label><div class="demo-group"><button class="demo-btn">Сохранить</button><button class="demo-btn outline" type="reset">Очистить</button></div><div id="example-feedback" class="feedback" role="status"></div></form></div>'}
// Keep search metadata available immediately. Fetch full SVG and variant data only on demand.
const modules=new Map();
function loadScript(src){
 if(!modules.has(src)){
  const ready=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=src;
   script.onload=resolve;
   script.onerror=()=>{modules.delete(src);script.remove();reject(new Error('Не удалось загрузить '+src))};
   document.head.append(script);
  });
  modules.set(src,ready);
 }
 return modules.get(src);
}
function routeAssets(id){
 if(id!=='icons'&&!docs[id])return;
 const icons=loadScript('figma-icons.js?v=077fc46d4fea');
 if(id==='icons')return icons;
 const components=loadScript('components-data.js?v=e7b7d0271555')
   .then(()=>loadScript('actual-components.js?v=598e91639503'));
 return Promise.all([icons,components]);
}
let navigationId=0;
async function render(focus=false){
 const id=currentRoute(),ticket=++navigationId,content=$('content');
 const shellBefore=window.KITMotion?.captureShell(id);
 document.body.dataset.route=id;
 nav(id);
 document.title=id==='home'?'КИТ — дизайн-система':byKey[id].title+' · КИТ';
 window.KITMotion?.shell(shellBefore,id);
 if(focus){window.scrollTo(0,0);$('main').focus({preventScroll:true})}
 content.removeAttribute('aria-busy');
 if(pendingCatalogSearch?.id!==id)pendingCatalogSearch=null;
 const assets=routeAssets(id);
 if(assets){
  content.setAttribute('aria-busy','true');
  const loading=setTimeout(()=>{
   if(ticket===navigationId)content.innerHTML=header(id,byKey[id].title,'Загрузка…');
  },140);
  try{await assets}
  catch(error){
   if(ticket!==navigationId)return;
   console.error(error);
   content.innerHTML=header(id,byKey[id].title,'Не удалось загрузить данные раздела.')+
    '<button type="button" class="ds-action" id="reload-section">Повторить</button>';
   $('reload-section').onclick=()=>render(true);
   return;
  }finally{
   clearTimeout(loading);
   if(ticket===navigationId)content.removeAttribute('aria-busy');
  }
  // A slower request must never replace a more recent route.
  if(ticket!==navigationId||currentRoute()!==id)return;
 }
 const foundations=window.DS_FOUNDATIONS;
 const pageFns={home,start,agents};
 if(['typography','colors','grids','spacing','icons'].includes(id)){
  $('content').innerHTML=foundations&&typeof foundations[id]==='function'?foundations[id]():header(id,byKey[id].title,'Модуль основ ещё загружается.');
  if(foundations?.mount)foundations.mount(id);
 }else if(docs[id]){
  const c=window.DS_COMPONENTS;
  $('content').innerHTML=c.renderPage(id,docs[id],header);
  c.mount(id,{copy});
 }else {
  content.innerHTML=pageFns[id]();
  if(id==='home')mountPalette();
 }
 if(id==='agents')document.querySelectorAll('[data-doc-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.docCopy==='prompt'?agentPrompt:agentCommands[Number(b.dataset.docCopy)][1]));
 if(id==='examples'){$('example-form').onsubmit=e=>{e.preventDefault();$('example-feedback').textContent='Форма заполнена локально. Данные не отправлены.'};$('example-form').onreset=()=>$('example-feedback').textContent=''};
 if(pendingCatalogSearch?.id===id){const p=pendingCatalogSearch;pendingCatalogSearch=null;applyCatalogSearch(id,p.query)}
 window.KITMotion?.page(content);
}
function setMenu(open){const sidebar=$('sidebar'),was=sidebar.classList.contains('open');sidebar.classList.toggle('open',open);if(open&&!was)window.KITMotion?.menu(sidebar);$('mobile-toggle').setAttribute('aria-expanded',String(open));$('mobile-toggle').setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')}
// Local, multilingual documentation search; ranked by title/alias before descriptions.
const SEARCH_ALIASES={
 home:"кит|kit|главная|главная страница|домой|обзор|дизайн система|дизайн-система|design system|homepage",
 start:"начало работы|документация|инструкция|гайд|руководство|как начать|подключение|установка|начать|getting started",
 agents:"работа с агентами|агент|агенты|нейросеть|ии|искусственный интеллект|ai|промпт|prompt|команды|cli|код",
 typography:"типографика|шрифт|шрифты|текст|заголовок|подзаголовок|гарнитура|кегль|размер текста|межстрочный интервал|начертание|inter|font|type|text styles",
 colors:"цвета|цвет|палитра|цветовая палитра|темы|тёмная тема|светлая тема|цветовые токены|hex|rgb|color|colour|palette|theme|фон|заливка|контраст|поверхность",
 grids:"сетка|сетки|колонки|колонки и структура|грид|layout|grid|брейкпоинт|адаптив|структура|модульная сетка",
 spacing:"отступ|отступы|размер|размеры|паддинг|падинг|маржин|промежуток|интервал|скругление|радиус|spacing|padding|gap|radius|margin",
 icons:"иконка|иконки|иконок|значок|значки|пиктограмма|пиктограммы|svg|вектор|векторная графика|icon|icons|iconography",
 button:"кнопка|кнопки|баттон|батон|баттоны|button|buttons|cta|кнопочка|нажать|клик|выполнить действие|счётчик кнопки",
 chips:"чип|чипы|чипсы|тег|теги|метка фильтра|таблетка|фильтр|токен выбора|chip|chips|tag|pill",
 badges:"бейдж|бэйдж|бедж|бейджик|бейджи|значок статуса|метка|ярлык|статус|маркер|индикатор статуса|badge|badges|label status",
 switches:"переключатель|переключатели|выключатель|тумблер|свитч|тогл|тоггл|чекбокс|чекбоксы|галочка|флажок|радиокнопка|радио кнопка|radio|checkbox|check box|switch|toggle|on off",
 inputs:"поле ввода|поле для ввода|поле ввода текста|поле формы|инпут|инпуты|инпуты форма|текстовое поле|строка ввода|ввести текст|input|inputs|text field|field",
 textarea:"текстовая область|многострочное поле|многострочный ввод|текстовое поле многострочное|текстовое поле для комментария|текстовое поле для описания|комментарий|описание|текстареа|textarea|text area",
 select:"селект|выбрать значение|выбор значения|одиночный выбор|один вариант|выпадающий список|выпадающий список выбора|раскрывающийся список|select|single select|combobox",
 dropdown:"дропдаун|дропдаун меню|выпадающее меню|раскрывающееся меню|меню действий|список действий|меню|dropdown|drop down",
 multiselect:"мультиселект|множественный выбор|множественный список|выбрать несколько|несколько вариантов|несколько значений|выбор нескольких|multiselect|multi select",
 dragdrop:"драг дроп|драг энд дроп|перетаскивание|перетащить|перенос файла|зона перетаскивания|дропзона|drag and drop|drag & drop|drag drop|dropzone",
 uploader:"аплоадер|загрузка файлов|загрузить файл|выбрать файл|добавить файл|прикрепить файл|вложение|загрузчик|uploader|file upload",
 number:"число|числа|числовое поле|числовой ввод|ввод числа|количество|счётчик|счетчик|степпер|number|numeric|stepper|number input"
};
const SEARCH_NORM=s=>String(s||'').toLocaleLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gi,' ').trim();
function stemSearch(t){if(!/^[а-я]{4,}$/i.test(t))return t;return t.replace(/(?:иями|ями|ами|ого|ему|ому|ыми|ими|ов|ев|ей|ая|яя|ое|ее|ые|ие|ой|ый|ий|ом|ем|ах|ях|а|я|у|ю|ы|и|е|о)$/i,'')}
function searchWords(s){return SEARCH_NORM(s).split(/s+/).filter(Boolean).map(stemSearch)}
function editOne(a,b){if(Math.abs(a.length-b.length)>1)return false;if(a===b)return true;let i=0,j=0,edits=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++edits>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++}return edits+(i<a.length||j<b.length?1:0)<=1}
function rankedSearch(query){
 const q=SEARCH_NORM(query),qw=searchWords(q);if(!q)return keys.map(k=>({...k,score:1}));
 const scoreFor=(value,base)=>{
  const t=SEARCH_NORM(value),tw=searchWords(t);
  if(t===q)return base+100;
  if(t.startsWith(q+" ")||t.includes(" "+q+" ")||t.endsWith(" "+q))return base+60;
  if(qw.join(" ")===tw.join(" "))return base+80;
  if(qw.every(x=>tw.some(y=>x===y||(x.length>=3&&y.startsWith(x)))))return base+35;
  if(qw.every(x=>tw.some(y=>x===y||(x.length>=5&&y.length>=4&&editOne(x,y)))))return base+5;
  return 0;
 };
 return keys.map(k=>{let aliases=(SEARCH_ALIASES[k.id]||"").split("|");let score=Math.max(scoreFor(k.title,350),scoreFor(k.id,330),...aliases.map(v=>scoreFor(v,250)),scoreFor([docs[k.id]?.desc,docs[k.id]?.control,docs[k.id]?.avoid].filter(Boolean).join(" "),70),scoreFor(k.group,20));return {...k,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
let pendingCatalogSearch=null;
function applyCatalogSearch(id,query){
 if(id==='icons'){document.querySelector('[data-icon-filter="all"]')?.click();document.querySelector('[data-icon-style-filter="all"]')?.click()}
 const field=$(id==='icons'?'fd-icon-search':'fd-color-search');if(field){field.value=query;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus({preventScroll:true})}
}
function matchCaption(n){const d=n%10,t=n%100;return n+' '+(t>=11&&t<=14?'совпадений':d===1?'совпадение':d>=2&&d<=4?'совпадения':'совпадений')}
function filterSearch(){
 const raw=$('search-field').value.trim(),matches=rankedSearch(raw),catalog=raw?window.DS_FOUNDATIONS?.searchCatalog?.(raw,document.documentElement.dataset.theme):null;
 const results=matches.map(k=>({id:k.id,title:k.title,detail:k.group,score:k.score}));
 if(catalog?.icons)results.push({id:'icons',title:'Иконки: '+raw,detail:matchCaption(catalog.icons),score:190,query:raw});
 if(catalog?.colors)results.push({id:'colors',title:'Цвета: '+raw,detail:matchCaption(catalog.colors),score:195,query:raw});
 results.sort((a,b)=>b.score-a.score);
 $('search-results').innerHTML=results.length?results.map(k=>'<a class="result" href="#'+k.id+'"'+(k.query?' data-catalog-query="'+safe(k.query)+'"':'')+'><strong>'+safe(k.title)+'</strong><small>'+safe(k.detail)+'</small></a>').join(''):'<p class="meta">Ничего не найдено. Попробуйте «кнопка», «шрифт» или «стрелка».</p>';
}
function openSearch(){const d=$('search-dialog');if(!d.open){d.showModal();$('search-field').value='';filterSearch();$('search-field').focus();window.KITMotion?.dialog(d)}}
function init(){let theme=document.documentElement.dataset.theme;try{theme=localStorage.getItem('ds-theme')||theme}catch(e){}setTheme(theme);render();if($('theme-toggle'))$('theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true);$('mobile-toggle').onclick=()=>setMenu(!$('sidebar').classList.contains('open'));$('search-trigger').onclick=openSearch;$('search-close').onclick=()=>$('search-dialog').close();$('search-field').oninput=filterSearch;$('search-field').onkeydown=e=>{let first=$('search-results').querySelector('a');if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}if(e.key==='Enter'){e.preventDefault();if(first){$('search-dialog').close();first.click()}}};document.querySelector('.skip-link').onclick=e=>{e.preventDefault();$('main').focus({preventScroll:true})};$('search-results').onclick=e=>{const a=e.target.closest('a');if(!a)return;if($('search-dialog').open)$('search-dialog').close();const id=a.hash.slice(1),query=a.dataset.catalogQuery;if(query){if(currentRoute()===id){e.preventDefault();window.scrollTo(0,0);applyCatalogSearch(id,query)}else pendingCatalogSearch={id,query};}else if(a.hash===location.hash)$('main').focus({preventScroll:true})};$('search-results').onkeydown=e=>{const items=[...$('search-results').querySelectorAll('a')];const i=items.indexOf(document.activeElement);if(i<0)return;if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='ArrowUp'&&i===0){$('search-field').focus();return}const j=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?Math.min(i+1,items.length-1):Math.max(i-1,0);items[j]?.focus()}};document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape')setMenu(false)});window.addEventListener('hashchange',()=>{setMenu(false);render(true)})}
if(typeof document!=='undefined')init();
