'use strict';
const assert=require('node:assert/strict');
const {components,foundations,svgs}=require('./public-data.cjs');
const tasks={
 button:['Действие, подтверждение, отправка','button действие кнопка сохранить submit action'],
 chips:['Фильтры, выбор или удаление элемента','chip filter фильтр выбор удалить тег'],
 badges:['Метки и краткие признаки','badge label tag бейдж статус метка'],
 switches:['Одиночный выбор, независимые флаги, переключение','radio checkbox toggle switch флаг галочка выбор переключатель'],
 inputs:['Однострочный ввод, подпись, подсказка','input field текст поле email ввод форма'],
 textarea:['Многострочный ввод','textarea text area комментарий описание сообщение многострочный'],
 select:['Выбор одного значения','select выбор список город'],
 dropdown:['Пункты выпадающего списка и контейнер','dropdown menu меню список панель'],
 multiselect:['Выбор нескольких значений','multiselect multiple несколько множественный выбор'],
 dragdrop:['Перетаскивание файла','drag drop dropzone загрузить перетащить файл'],
 uploader:['Выбор файла','uploader upload загрузка файл обзор'],
 number:['Ввод числа','number numeric число количество счетчик счётчик']
};
const rows=Object.entries(components.groups).flatMap(([group,g])=>g.sets.map(s=>({group,...s})));
const brief=({group,id,name,theme,kind,path,definitions,variants})=>({group,id,name,theme,kind,path,definitions,variantCount:variants.length});
function query(q=''){
 const terms=q.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return Object.entries(tasks).filter(([group,[description,aliases]])=>terms.every(t=>[group,description,aliases,...rows.filter(s=>s.group===group).map(s=>s.name)].join(' ').toLowerCase().includes(t))).map(([group,[description]])=>({group,description,contract:'design-system/contracts/'+group+'.json',sets:rows.filter(s=>s.group===group).map(brief)}));
}
function select(name,props={},theme='light'){
 if(!['light','dark'].includes(theme))throw Error('theme must be light or dark');
 if(!props||Array.isArray(props)||typeof props!=='object')throw Error('props must be a JSON object');
 const matches=rows.filter(s=>[s.id,s.name.toLowerCase(),s.group].includes(name.toLowerCase())&&s.theme===theme);
 if(matches.length!==1)throw Error(matches.length?'Ambiguous: use set ID or exact set name: '+matches.map(s=>s.name+' ('+s.id+')').join(', '):'No exact set for '+name+' in '+theme+'; use query/component');
 const s=matches[0],axes=Object.entries(s.definitions).filter(([,d])=>d.type==='VARIANT');
 for(const [key,value]of Object.entries(props)){
   const d=s.definitions[key];
   if(!Object.hasOwn(s.definitions,key))throw Error('Unknown property: '+key);
   if(d.type==='VARIANT'&&!d.variantOptions.includes(value))throw Error('Invalid variant value for '+key+': '+JSON.stringify(value));
   if(d.type==='BOOLEAN'&&typeof value!=='boolean')throw Error('Expected boolean: '+key);
   if(d.type==='TEXT'&&typeof value!=='string')throw Error('Expected text: '+key);
   if(d.type==='INSTANCE_SWAP'&&value!==d.defaultValue)throw Error('Instance swap not verified; use exported default or verify in Figma: '+key);
 }
 const resolved=Object.fromEntries(Object.entries(s.definitions).map(([k,d])=>[k,Object.hasOwn(props,k)?props[k]:d.defaultValue]));
 const variants=s.variants.filter(v=>axes.every(([k])=>v.properties[k]===resolved[k]));
 if(variants.length!==1)throw Error('No unique exported variant for requested combination');
 return {snapshot:components.exportedAt,set:brief(s),properties:resolved,variant:variants[0],note:'Source snapshot; property overrides are not applied to the stored geometry. Web adaptations are documented separately.'};
}
function svg(id){
 if(!Object.hasOwn(svgs,id))throw Error('Unknown icon node ID: '+id);
 return svgs[id];
}
function generated(){
 const out={};
 out['catalog.json']={schema:'kit-agent-ready-v1',snapshot:components.exportedAt,groups:query().map(({group,description,contract,sets})=>({group,description,contract,sets:sets.map(({id,name,theme,kind,variantCount})=>({id,name,theme,kind,variantCount}))}))};
 out['foundations.json']={snapshot:foundations.timestamp,paint:foundations.paint,collections:foundations.collections,variables:foundations.variables,typography:foundations.type,gridStyles:foundations.gridStyles,effectStyles:foundations.effectStyles,stats:foundations.stats};
 out['icons.json']={snapshot:foundations.timestamp,icons:foundations.icons.map(i=>({...i,svgAvailable:Object.hasOwn(svgs,i.id)}))};
 for(const group of Object.keys(tasks)){
   out['contracts/'+group+'.json']={snapshot:components.exportedAt,group,purpose:tasks[group][0],sets:rows.filter(s=>s.group===group).map(s=>({...brief(s),variants:s.variants.map(v=>({id:v.id,name:v.name,properties:v.properties,layerStatus:v.layerStatus,width:v.width,height:v.height,layoutMode:v.layoutMode,layoutSizingHorizontal:v.layoutSizingHorizontal,layoutSizingVertical:v.layoutSizingVertical,itemSpacing:v.itemSpacing,padding:[v.paddingTop,v.paddingRight,v.paddingBottom,v.paddingLeft],cornerRadius:v.cornerRadius,fillStyleId:v.fillStyleId,strokeStyleId:v.strokeStyleId,fills:v.fills,strokes:v.strokes}))}))};
 }
 return out;
}
function check(){
 assert.equal(rows.filter(s=>s.kind==='set').length,32);
 assert.equal(rows.reduce((n,s)=>n+s.variants.length,0),693);
 assert.equal(foundations.icons.length,819);
 for(const s of rows){const d=select(s.id,{},s.theme);assert.ok(d.variant.id);for(const v of s.variants)assert.equal(select(s.id,v.properties,s.theme).variant.id,v.id)}
 assert.throws(()=>select('button',{State:'unknown'}));
 assert.throws(()=>select('number',{},'dark'));
 assert.throws(()=>select('chips',{}));
 assert.throws(()=>select('button',{Random:'x'}));assert.ok(svg(foundations.icons[0].id).includes('<svg'));assert.equal(query('кнопка')[0].group,'button');
 console.log('PASS agent contracts: 693 exact combinations, defaults, rejection tests, 819 icons indexed');
}
module.exports={query,select,svg,generated,check};
