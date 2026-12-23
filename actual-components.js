/* Component catalog from export; browser interactions are an explicitly marked adaptation. */
(function(global){
'use strict';
const DATA=global.DS_COMPONENT_DATA;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const px=n=>Number.isFinite(n)?Math.round(n*100)/100+'px':'';
const num=n=>Number.isFinite(n)?Math.round(n*100)/100:'—';
const themeName=t=>t==='dark'?'Тёмная':'Светлая';
const realPaint=arr=>Array.isArray(arr)?arr.find(p=>p.visible!==false&&p.type==='SOLID'&&p.color):null;
const paint=arr=>{let p=realPaint(arr);return p?(Number.isFinite(p.opacity)&&p.opacity<1?'rgba('+[p.color.r,p.color.g,p.color.b].map(x=>Math.round(x*255)).join(',')+','+p.opacity+')':p.derivedHex||'rgb('+[p.color.r,p.color.g,p.color.b].map(x=>Math.round(x*255)).join(',')+')'):''};
const propName=k=>k.split('#')[0];
const variants=set=>set.kind==='set'?set.variants:[...set.variants];
const variantKeys=set=>Object.entries(set.definitions).filter(([,v])=>v.type==='VARIANT').map(([k])=>k);
const asStyle=(node,{geometry=false,layout=false,type=false}={})=>{
 if(!node)return '';
 let parts=[],add=(k,v)=>{if(v!==''&&v!==undefined&&v!==null)parts.push(k+':'+v)};
 let fill=paint(node.fills),stroke=paint(node.strokes);
 if(fill)add(type?'color':'background-color',fill);else if(!type&&Array.isArray(node.fills)&&!node.fills.length)add('background-color','transparent');
 if(!type&&Array.isArray(node.strokes)){if(stroke){add('border-color',stroke);add('border-style','solid');add('border-width',px(node.strokeWeight)||'1px')}else{add('border-width','0');add('border-style','none')}}
 if(type){if(node.fontName?.family)add('font-family',/^[\w\s-]+$/.test(node.fontName.family)?'"'+node.fontName.family+'",system-ui,sans-serif':'system-ui,sans-serif');add('font-size',px(node.fontSize));if(Number.isFinite(node.fontWeight))add('font-weight',node.fontWeight);if(node.lineHeight?.unit==='PERCENT')add('line-height',node.lineHeight.value/100);else if(node.lineHeight?.unit==='PIXELS')add('line-height',px(node.lineHeight.value));if(node.letterSpacing?.unit==='PERCENT')add('letter-spacing',node.letterSpacing.value/100+'em');else if(node.letterSpacing?.unit==='PIXELS')add('letter-spacing',px(node.letterSpacing.value))}
 else {
  if(Number.isFinite(node.cornerRadius))add('border-radius',px(node.cornerRadius));else if(['topLeftRadius','topRightRadius','bottomRightRadius','bottomLeftRadius'].every(k=>Number.isFinite(node[k])))add('border-radius',['topLeftRadius','topRightRadius','bottomRightRadius','bottomLeftRadius'].map(k=>px(node[k])).join(' '));
  if(geometry){add('width',px(node.width));add('min-height',px(node.height))}
  if(layout){add('gap',px(node.itemSpacing));add('padding', ['paddingTop','paddingRight','paddingBottom','paddingLeft'].map(k=>px(node[k])||'0').join(' '))}
 }
 if(Number.isFinite(node.opacity)&&node.opacity!==1)add('opacity',node.opacity);
 return parts.join(';');
};
function nodes(v){return (v.layers||[]).filter(x=>x.visible!==false)}
function find(v,name,type){return nodes(v).find(x=>x.name===name&&(!type||x.type===type))}
function descendant(v,node,type){if(!node)return null;return nodes(v).find(x=>x.parentId===node.id&&(!type||x.type===type))}
function textLayer(v,name){return find(v,name,'TEXT')||nodes(v).find(x=>x.type==='TEXT')}
function styleText(v,name){return asStyle(textLayer(v,name),{type:true})}
function texts(set){return Object.fromEntries(Object.entries(set.definitions).filter(([,d])=>d.type!=='VARIANT').map(([key,d])=>[propName(key),d.defaultValue]))}
function getValue(props,key,fallback=''){return props[key]===undefined?fallback:props[key]}
function attribStyle(style){return ' style="'+esc(style)+'"'}
function innerText(v,name,text,cls='',override=''){return '<span class="'+esc(cls)+'"'+attribStyle(styleText(v,name)+(override?';color:'+override:''))+'>'+esc(text)+'</span>'}
function dimensions(v){return num(v.width)+' × '+num(v.height)+' px'}
function figmaLink(id){return 'https://www.figma.com/design/X7wtdyCqykxlfwDKdm9HkM/?node-id='+encodeURIComponent(id.replace(':','-'))}
function icon(name,v,nodeName,fallback='◆',overrideColor=''){
 let layer=find(v,nodeName);
 let color=overrideColor||(layer?paint(descendant(v,layer,'VECTOR')?.fills):'');
 let sourceSvg=layer?.iconId&&global.DS_ICON_SVGS?.[layer.iconId];
 // Use original exported SVG geometry whenever a component ID can be inferred from
 // original child IDs (or a unique source name). Tint single-color assets to the actual
 // visible descendant paint; this is a web adaptation of Figma instance paint.
 let visual=esc(fallback);
 if(sourceSvg){
  const solidMatches=[...sourceSvg.matchAll(/(?:fill|stroke)="(#[a-f0-9]{3,8})"/gi)].map(m=>m[1].toLowerCase());
  if(color&&new Set(solidMatches).size===1)sourceSvg=sourceSvg.replace(/((?:fill|stroke)=")#[a-f0-9]{3,8}"/gi,'$1'+color+'"');
  visual='<img alt="" draggable="false" src="data:image/svg+xml,'+encodeURIComponent(sourceSvg)+'">';
 }
 return '<span class="fg-glyph" aria-hidden="true" style="color:'+esc(color||'currentColor')+';width:'+esc(px(layer?.width)||'1em')+';height:'+esc(px(layer?.height)||'1em')+'"'+(layer?.iconId?' data-figma-icon="'+esc(layer.iconId)+'"':'')+'>'+visual+'</span>'
}
function chooseTheme(group,theme){return group.sets.some(s=>s.theme===theme)?theme:'light'}
function setsOf(id,theme){return (DATA.groups[id]?.sets||[]).filter(s=>s.theme===theme)}
function matchVariant(set,constraints,current){
 const matches=set.variants.filter(v=>Object.entries(constraints).every(([k,val])=>String(v.properties[k])===String(val)));
 if(!matches.length)return null;
 if(!current)return matches[0];
 return matches.slice().sort((a,b)=>Object.keys(current.properties).reduce((n,k)=>n+(b.properties[k]===current.properties[k]?1:0)-(a.properties[k]===current.properties[k]?1:0),0))[0];
}
function initialVariant(set){let wanted=Object.fromEntries(variantKeys(set).map(k=>[k,set.definitions[k].defaultValue]));return matchVariant(set,wanted)||set.variants[0]}
function rootStyle(v){return asStyle(v,{geometry:true,layout:true})}
// Button and counter are horizontal HUG in Figma: retain vertical size and padding,
// calculate intrinsic width from the current text instead of freezing exported width.
function hugHorizontalStyle(v){
 if(!v)return '';
 return v.layoutSizingHorizontal==='HUG'?asStyle(v,{layout:true})+';width:max-content;min-height:'+px(v.height):rootStyle(v);
}
// Presentation-only accessibility adjustments; original Figma data remains intact.
const buttonPalette={ink:'#0B0C10',white:'#FFFFFF',grey400:'#9A9DAC',grey500:'#71748A',grey600:'#545768',grey800:'#22242E',pink500:'#FF0E83'};
function buttonContrast(fg,bg){
 const lum=s=>{if(!/^#[0-9a-f]{6}$/i.test(s||''))return NaN;return s.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(t=>t<=.04045?t/12.92:((t+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0)};
 const a=lum(fg),b=lum(bg);return Number.isFinite(a)&&Number.isFinite(b)?(Math.max(a,b)+.05)/(Math.min(a,b)+.05):0;
}
function buttonPresentation(set,v){
 const dark=set.theme==='dark',disabled=v.properties.State==='disabled',style=v.properties.Style,state=v.properties.State;
 const original={background:paint(v.fills)||(dark?buttonPalette.ink:'#F7F7F9'),label:paint(textLayer(v,'Label')?.fills),counterBg:paint(find(v,'Counter','FRAME')?.fills),counterText:paint(find(v,'Value','TEXT')?.fills)};
 const iconNode=find(v,v.properties.Icons==='right'?'Arrow_right':'Home');
 original.icon=paint(descendant(v,iconNode,'VECTOR')?.fills);
 const p={...original};
 const target=disabled?3:4.5;
 // Visual identity override requested by the authors: strong white label/icon
 // on all active filled Accent/Primary states, even where the original bright
 // background does not reach the previous 4.5:1 readability target.
 const whiteIdentity=!disabled&&['Accent','Primary'].includes(style);
 if(whiteIdentity)p.label=buttonPalette.white;
 if(dark&&style==='Link'&&!disabled)p.label=buttonPalette.pink500;
 if(!whiteIdentity&&buttonContrast(p.label,p.background)<target){
  const candidates=disabled?(dark?[buttonPalette.grey400,buttonPalette.white]:[buttonPalette.grey500,buttonPalette.grey600]):[buttonPalette.ink,buttonPalette.white];
  p.label=candidates.find(c=>buttonContrast(c,p.background)>=target)||candidates.sort((a,b)=>buttonContrast(b,p.background)-buttonContrast(a,p.background))[0];
 }
 // Button icons are semantically the same foreground as the text; recolor actual SVG geometry.
 p.icon=p.label;
 if(dark&&disabled){p.counterBg=buttonPalette.grey800;p.counterText=buttonPalette.grey400}
 else if(dark&&(style==='Accent'||style==='Primary')){p.counterBg=buttonPalette.white;p.counterText=buttonPalette.ink}
 else if(dark&&style==='Secondary'){p.counterBg=buttonPalette.grey800;p.counterText=buttonPalette.white}
 if(buttonContrast(p.counterText,p.counterBg)<target){
  const candidates=disabled?(dark?[buttonPalette.grey400,buttonPalette.white]:[buttonPalette.grey500,buttonPalette.grey600]):[buttonPalette.ink,buttonPalette.white];
  p.counterText=candidates.find(c=>buttonContrast(c,p.counterBg)>=target)||candidates.sort((a,b)=>buttonContrast(b,p.counterBg)-buttonContrast(a,p.counterBg))[0];
 }
 p.identityContrastException=whiteIdentity&&buttonContrast(p.label,p.background)<4.5;
 p.changed=p.label!==original.label||p.counterBg!==original.counterBg||p.counterText!==original.counterText||(v.properties.Icons!=='none'&&!!original.icon&&p.icon!==original.icon);
 return p;
}
function renderControl(v,set,kind,p,disabled){
 const type=kind||v.properties.Control||set.name.split('/').pop().trim(),raw=v.properties.Checked==='true';
 let actual=v;
 if(set.name==='control / labeled'){
  let childSet=setsOf('switches',set.theme).find(s=>s.name==='control / '+type);
  actual=childSet&&matchVariant(childSet,{State:v.properties.State,Checked:v.properties.Checked})||v;
 }
 const ell=find(actual,'Ellipse','ELLIPSE'),base=type==='radio'?ell||actual:actual;
 const bit=type==='toggle'?ell:null;
 let fg='<span class="fg-control-mark"'+attribStyle(asStyle(base,{geometry:true,layout:true})+(type==='radio'?';border-radius:50%':''))+' aria-hidden="true">';
 if(type==='toggle'&&bit)fg+='<span class="fg-toggle-dot"'+attribStyle(asStyle(bit,{geometry:true})+';border-radius:50%;left:'+px(bit.x)+';top:'+px(bit.y))+'></span>';
 else if(raw){let inner=nodes(actual).find(l=>l.type==='ELLIPSE'&&l.id!==ell?.id);fg+=inner?'<span class="fg-radio-dot"'+attribStyle(asStyle(inner,{geometry:true})+';border-radius:50%')+'></span>':'<span>'+ (type==='radio'?'●':'✓')+'</span>'}
 fg+='</span>';
 let text=set.name==='control / labeled'?'<span class="fg-control-labels">'+innerText(v,'Label',getValue(p,'Label','Label'))+(getValue(p,'Show description',true)?innerText(v,'Description',getValue(p,'Description','')):'')+'</span>':'<span class="sr-only">'+esc(type)+'</span>';
 return '<label class="fg-control"'+attribStyle(set.name==='control / labeled'?rootStyle(v):'')+'><input data-live="checked" type="'+(type==='radio'?'radio':'checkbox')+'"'+(type==='toggle'?' role="switch"':'')+(raw?' checked':'')+(disabled?' disabled':'')+'>'+fg+text+'</label>';
}
function preview(id,set,v,p){
 const st=v.properties.State,dis=st==='disabled',disabled=dis?' disabled':'',error=st==='error'?' aria-invalid="true"':'',style=rootStyle(v);
 let result='';
 if(id==='button'){
  const colors=buttonPresentation(set,v);
  let leading=v.properties.Icons==='left'?icon('Home',v,'Home','⌂',colors.icon):'',trailing=v.properties.Icons==='right'?icon('Arrow_right',v,'Arrow_right','→',colors.icon):'',label=innerText(v,'Label',getValue(p,'Label','Button'),'fg-button-label',colors.label);
  let counter=find(v,'Counter','FRAME'),count=getValue(p,'Counter',true)&&counter?'<span class="fg-counter"'+attribStyle(hugHorizontalStyle(counter)+';background-color:'+colors.counterBg)+'>'+innerText(v,'Value',getValue(p,'Counter value','12'),'fg-counter-value',colors.counterText)+'</span>':'';
  result='<button type="button" class="fg-button fg-action-button" data-live="button" data-contrast-adjusted="'+String(colors.changed)+'" data-design-contrast-exception="'+String(colors.identityContrastException)+'"'+attribStyle(hugHorizontalStyle(v))+disabled+'>'+leading+label+count+trailing+'</button>'
 }else if(id==='chips'){
  let toggle=set.name==='chip / toggle';result='<button type="button" class="fg-button" data-live="'+(toggle?'chip':'remove')+'"'+(toggle?' aria-pressed="'+(v.properties.Selected==='true')+'"':'')+attribStyle(style)+disabled+'>'+innerText(v,'Label',getValue(p,'Label','Чипс'))+(toggle?'':icon('Close_round',v,'Close_round','×'))+'</button>';
 }else if(id==='badges'){
  let text=set.name==='badge / text';
  result='<span class="fg-button fg-static"'+attribStyle(style)+'>'+(text?(getValue(p,'Left icon',true)?icon('Leading icon',v,'Leading icon','›'):'')+innerText(v,'Label',getValue(p,'Label','Badge'))+(getValue(p,'Right icon',true)?icon('Trailing icon',v,'Trailing icon','‹'):''):icon('Done',v,'Done','✓')+'<span class="sr-only">Badge</span>')+'</span>';
 }else if(id==='switches'){
  result=renderControl(v,set,null,p,dis);
 }else if(['inputs','textarea','select','multiselect'].includes(id)){
  const field=find(v,'Field','FRAME');
  const fieldCss=asStyle(field,{geometry:true,layout:true}),valueCss=styleText(v,'Value');
  const label=getValue(p,'Label',set.name),hint=getValue(p,'Hint',''),required=getValue(p,'Required',false);
  const showLabel=getValue(p,'Show label',true),showHint=getValue(p,'Show hint',true);
  const value=getValue(p,'Value',''),placeholder=getValue(p,'Placeholder',value);
  const desc=(showHint?' aria-describedby="fg-hint"':'')+(required?' aria-required="true"':'');
  let fieldHTML;
  if(id==='inputs'){fieldHTML='<div class="fg-field-inline"'+attribStyle(fieldCss)+'>'+(getValue(p,'Left icon',false)?icon('Left icon',v,'Left icon','◇'):'')+'<input class="fg-native-value" id="fg-value" type="text"'+attribStyle(valueCss)+' value="'+esc(v.properties.Filled==='true'?value:'')+'" placeholder="'+esc(placeholder)+'"'+disabled+error+desc+' aria-label="'+esc(label)+'">'+(getValue(p,'Right icon',true)?icon('Right icon',v,'Right icon','×'):'')+'</div>'}
  else if(id==='textarea')fieldHTML='<textarea id="fg-value" class="fg-native-field"'+attribStyle(fieldCss+';'+valueCss)+' placeholder="'+esc(value)+'"'+disabled+error+desc+' aria-label="'+esc(label)+'"></textarea>';
  else if(id==='select')fieldHTML='<select id="fg-value" class="fg-native-field"'+attribStyle(fieldCss+';'+valueCss)+disabled+error+desc+' aria-label="'+esc(label)+'"><option value="">'+esc(value)+'</option><option>Москва</option><option>Санкт-Петербург</option><option>Казань</option></select>';
  else {
   const chip=find(v,'Chip','FRAME'),counter=textLayer(v,'Counter');fieldHTML='<div class="fg-multi"'+attribStyle(fieldCss)+'><span id="fg-multi-tags" class="fg-multi-tags"><span'+attribStyle(asStyle(chip,{geometry:true,layout:true}))+' class="fg-multi-tag">Москва</span><span'+attribStyle(asStyle(chip,{geometry:true,layout:true}))+' class="fg-multi-tag">Казань</span><span'+attribStyle(asStyle(counter,{type:true}))+'>'+esc(getValue(p,'Counter','+2'))+'</span></span><button class="fg-multi-open" type="button" data-live="multi-open" id="fg-value" aria-expanded="false" aria-controls="fg-multi-list" aria-label="Выбрать города"'+disabled+error+desc+'>⌄</button><div class="fg-multi-list" id="fg-multi-list" hidden>'+['Москва','Казань','Санкт-Петербург','Пермь'].map((x,i)=>'<label><input type="checkbox" value="'+x+'"'+(i<2?' checked':'')+disabled+'> '+x+'</label>').join('')+'</div></div>'
  }
  result='<div class="fg-field-wrap"'+attribStyle(style)+'>'+(showLabel?'<label for="fg-value" class="fg-label"'+attribStyle(styleText(v,'Label'))+'>'+esc(label)+(required?innerText(v,'Required','*'):'')+'</label>':'')+fieldHTML+(showHint?'<div id="fg-hint" class="fg-hint"'+attribStyle(styleText(v,'Hint'))+'>'+esc(hint)+'</div>':'')+'</div>';
 }else if(id==='dropdown'){
  if(set.kind==='component'){
   let itemSet=setsOf('dropdown',set.theme).find(s=>s.name==='dropdown / item'),items=nodes(v).filter(n=>n.depth===1&&n.type==='INSTANCE');
   result='<div role="group" aria-label="Пример панели Dropdown" class="fg-dropdown-panel"'+attribStyle(style)+'>'+items.map((item,i)=>{let row=matchVariant(itemSet,{State:item.variantProperties?.State||'default'})||item;return '<button type="button" data-live="dropdown-item" class="fg-button fg-dropdown-item"'+attribStyle(rootStyle(row)+';'+styleText(row,'Label'))+'>Элемент '+(i+1)+'</button>'}).join('')+'</div>';
  }else result='<button type="button" data-live="dropdown-item" class="fg-button fg-dropdown-item"'+attribStyle(style+';'+styleText(v,'Label'))+disabled+'>Элемент меню'+(st==='selected'?' ✓':'')+'</button>';
 }else if(id==='dragdrop'){
  result='<label class="fg-drop"'+attribStyle(style)+' data-live="dropzone">'+icon('Upload',v,'Upload','↑')+innerText(v,'Title',getValue(p,'Title','Перетащите файл сюда'))+innerText(v,'Hint',getValue(p,'Hint','или выберите на компьютере'))+'<input class="fg-file-native" data-live="file" type="file" aria-label="Выбрать файл"'+disabled+'></label>';
 }else if(id==='uploader'){
  result='<label class="fg-upload"'+attribStyle(style)+'>'+icon('Folder',v,'Folder','▱')+innerText(v,'FileName',getValue(p,'File name','Выберите файл'),'fg-file-label')+innerText(v,'Action',getValue(p,'Action','Обзор'))+'<input class="fg-file-native" data-live="file" type="file" aria-label="Выбрать файл"'+disabled+'></label>';
 }else if(id==='number'){
  let minus=find(v,'Minus','FRAME'),plus=find(v,'Plus','FRAME');
  result='<div class="fg-number"'+attribStyle(style)+'><input type="number" class="fg-native-value" id="fg-number" value="'+esc(getValue(p,'Value','12'))+'"'+attribStyle(styleText(v,'Value'))+disabled+error+' aria-label="Число"><button type="button" data-delta="-1" aria-label="Уменьшить"'+attribStyle(asStyle(minus,{geometry:true,layout:true})) +disabled+'>−</button><button type="button" data-delta="1" aria-label="Увеличить"'+attribStyle(asStyle(plus,{geometry:true,layout:true}))+disabled+'>+</button></div>';
 }
 return '<div class="fg-preview" data-source-variant="'+esc(v.id)+'" data-source-theme="'+set.theme+'">'+result+'</div>';
}
function renderPage(id,doc,header){
 return header(id,doc.name,doc.desc)+'<section class="playground fg-playground" aria-label="Интерактивный пример"><div class="pg-header"><strong>Пример</strong><button type="button" class="reset" id="demo-reset">Сбросить ↺</button></div><div class="pg-body"><div class="demo-stage" id="fg-stage"><div id="fg-variant-preview"></div><div class="feedback" id="demo-feedback" role="status" aria-live="polite"></div></div><div class="pg-settings" id="demo-settings"></div></div></section><section class="fg-detail" id="fg-detail"></section>';
}
const fieldOrder=['Style','Size','State','Icons','Selected','Control','Checked','Filled'];
const fieldLabels={Style:'Вид',Size:'Размер',State:'Состояние',Icons:'Иконка',Selected:'Выбран',Control:'Элемент',Checked:'Включён',Filled:'Заполнено'};
const optionLabel=(key,value)=>({Icons:{left:'Слева',right:'Справа',none:'Нет'},Selected:{true:'Да',false:'Нет'},Checked:{true:'Да',false:'Нет'},Filled:{true:'Да',false:'Нет'}}[key]?.[value]||value);
function variantControl(set,v,k){
 let opts=[...new Set(set.variants.map(x=>String(x.properties[k])))],label=fieldLabels[k]||k;
 if(opts.length>6)return '<label class="setting"><span>'+esc(label)+'</span><select data-variant-key="'+esc(k)+'">'+opts.map(o=>'<option value="'+esc(o)+'"'+(String(v.properties[k])===o?' selected':'')+'>'+esc(optionLabel(k,o))+'</option>').join('')+'</select></label>';
 return '<fieldset class="fg-setting"><legend>'+esc(label)+'</legend><div class="fg-options">'+opts.map(o=>'<label class="fg-option"><input type="radio" name="fg-'+esc(k)+'" data-variant-key="'+esc(k)+'" value="'+esc(o)+'"'+(String(v.properties[k])===o?' checked':'')+'><span>'+esc(optionLabel(k,o))+'</span></label>').join('')+'</div></fieldset>';
}
function sourceTable(group){
 return '<div class="table-wrap fg-source-list"><table><thead><tr><th>Набор / компонент</th><th>Тема</th><th>Варианты</th><th>Источник</th></tr></thead><tbody>'+group.sets.map(s=>'<tr><td><button class="fg-link-button" data-select-set="'+esc(s.id)+'">'+esc(s.name)+'</button><div class="meta">'+(s.kind==='set'?'COMPONENT_SET':'COMPONENT')+'</div></td><td>'+themeName(s.theme)+'</td><td>'+(s.kind==='set'?s.variants.length:'Отдельный')+'</td><td><a href="'+figmaLink(s.id)+'" target="_blank" rel="noopener noreferrer">'+esc(s.id)+' ↗</a></td></tr>').join('')+'</tbody></table></div>';
}
function propertyTable(set){
 let entries=Object.entries(set.definitions);
 if(!entries.length)return '<p class="meta">Публичных component properties нет.</p>';
 return '<div class="table-wrap"><table><thead><tr><th>Имя свойства (Figma)</th><th>Тип</th><th>Значение по умолчанию / варианты</th></tr></thead><tbody>'+entries.map(([key,def])=>'<tr><td><code>'+esc(key)+'</code></td><td>'+esc(def.type)+'</td><td>'+esc(JSON.stringify(def.defaultValue))+(def.variantOptions?'<div class="meta">'+esc(def.variantOptions.join(' · '))+'</div>':'')+'</td></tr>').join('')+'</tbody></table></div>';
}
function matrix(set,selected){
 const keys=variantKeys(set);
 if(set.kind!=='set')return '<p class="meta">Отдельный компонент, матрица вариантов отсутствует.</p>';
 return '<div class="table-wrap fg-matrix"><table><thead><tr><th>Вариант</th>'+keys.map(k=>'<th>'+esc(k)+'</th>').join('')+'<th>Размер</th><th>Figma ID</th></tr></thead><tbody>'+set.variants.map(v=>'<tr'+(v.id===selected.id?' class="fg-active-row"':'')+'><td><button class="fg-link-button" data-select-variant="'+esc(v.id)+'">'+(v.id===selected.id?'✓ Открыт':'Открыть')+'</button></td>'+keys.map(k=>'<td>'+esc(v.properties[k])+'</td>').join('')+'<td>'+dimensions(v)+'</td><td><a href="'+figmaLink(v.id)+'" target="_blank" rel="noopener noreferrer">'+esc(v.id)+'</a></td></tr>').join('')+'</tbody></table></div>';
}
function layerTable(v){
 let rows=[v,...nodes(v).filter(n=>n.type!=='VECTOR')];
 return '<div class="table-wrap"><table><thead><tr><th>Слой</th><th>Размер</th><th>Заливка / текст</th><th>Обводка</th><th>Радиус</th></tr></thead><tbody>'+rows.map(n=>'<tr><td>'+esc(n.name)+'<div class="meta">'+esc(n.type)+'</div></td><td>'+dimensions(n)+'</td><td>'+swatch(n.fills)+'</td><td>'+swatch(n.strokes)+(paint(n.strokes)?' · '+num(n.strokeWeight)+' px':'')+'</td><td>'+num(n.cornerRadius)+'</td></tr>').join('')+'</tbody></table></div>';
}
function swatch(x){let v=paint(x);return v?'<span class="fg-color-chip"><i'+attribStyle('background:'+v)+'></i>'+esc(v)+'</span>':'<span class="meta">'+(Array.isArray(x)&&x.length?'Несолидная / скрытая':'—')+'</span>'}
function contrastWarn(v,id,set){
 let field=find(v,'Field','FRAME');let bg=realPaint(v.fills);let fg=realPaint(textLayer(v,'Label')?.fills);if(!bg&&field){bg=realPaint(field.fills);fg=realPaint(find(v,'Value','TEXT')?.fills)}
 if(!fg||!bg||bg.opacity!==1||fg.opacity!==1)return '';
 const lum=c=>[c.r,c.g,c.b].map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
 let values=[lum(bg.color),lum(fg.color)].sort((a,b)=>a-b),ratio=(values[1]+.05)/(values[0]+.05);
 return ratio<4.5?'<div class="fg-contrast-warning" role="note">Контраст исходных заливки и текста Figma: '+ratio.toFixed(2)+':1. '+(id==='button'&&buttonPresentation(set,v).identityContrastException?'<p class="fg-small-note">Белый текст и иконка сохранены по визуальному решению авторов: измеренный контраст '+buttonContrast(buttonPresentation(set,v).label,buttonPresentation(set,v).background).toFixed(2)+':1. Для повышенной читаемости нужен более тёмный фон кнопки.</p>':'')+(id==='button'&&buttonPresentation(set,v).changed?'В веб-примере предусмотрена адаптация цветов; исходный макет не изменён.':'Для обычного текста ориентир 4.5:1. Исходные цвета сохранены.')+'</div>':'';
}
function mount(id,{copy}={}){
 const $=x=>document.getElementById(x),group=DATA.groups[id];
 let sourceTheme=chooseTheme(group,document.documentElement?.dataset?.theme==='dark'?'dark':'light'),set=setsOf(id,sourceTheme)[0],v=initialVariant(set),p=texts(set),detailsOpen={};
 const feedback=t=>{$('demo-feedback').textContent=t};
 function updateVariant(next,focusKey='',msg=''){
  if(next)v=next;draw(focusKey);if(msg)feedback(msg);
 }
 function updateSet(next,focusKey=''){
  set=next;sourceTheme=set.theme;v=initialVariant(set);p=texts(set);detailsOpen={};draw(focusKey)
 }
 function draw(focusKey=''){
  const motionBefore=global.KITMotion?.snapshotPreview($('fg-variant-preview'));
  let allThemes=[...new Set(group.sets.map(s=>s.theme))];
  $('fg-stage').dataset.figmaTheme=sourceTheme;
  $('fg-variant-preview').innerHTML=preview(id,set,v,p);
  $('demo-feedback').textContent='';
  const themeInfo=allThemes.length===1?'Только светлая версия в Figma.':'';
  const sourceSets=setsOf(id,sourceTheme);
  const componentProps=Object.entries(set.definitions).filter(([k,d])=>d.type==='TEXT'||d.type==='BOOLEAN');
  const extra=componentProps.length?'<details class="fg-extra" data-detail="extra"'+(detailsOpen.extra?' open':'')+'><summary>Доп. свойства</summary><div class="fg-extra-fields">'+componentProps.map(([k,d])=>d.type==='BOOLEAN'?'<label class="fg-check"><input type="checkbox" data-property="'+esc(propName(k))+'"'+(p[propName(k)]?' checked':'')+'><span>'+esc(propName(k))+'</span></label>':'<label class="setting fg-property"><span>'+esc(propName(k))+'</span><input type="text" class="field" data-property="'+esc(propName(k))+'" value="'+esc(p[propName(k)])+'"></label>').join('')+'</div></details>':'';
  const ordered=variantKeys(set).sort((a,b)=>{let x=fieldOrder.indexOf(a),y=fieldOrder.indexOf(b);return (x<0?99:x)-(y<0?99:y)});
  $('demo-settings').innerHTML='<label class="setting fg-select-theme"><span>Тема примера</span><select id="figma-theme"'+(allThemes.length===1?' disabled':'')+'>'+allThemes.map(t=>'<option value="'+t+'"'+(t===sourceTheme?' selected':'')+'>'+themeName(t)+'</option>').join('')+'</select></label>'+(themeInfo?'<p class="fg-small-note">'+themeInfo+'</p>':'')+'<label class="setting fg-set-select"'+(sourceSets.length===1?' hidden':'')+'><span>Компонент</span><select id="figma-set">'+sourceSets.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===set.id?' selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label>'+ordered.map(k=>variantControl(set,v,k)).join('')+extra;
  const selectedInfo='ID '+v.id+' · '+(Object.entries(v.properties).map(([k,v])=>k+'='+v).join(' · ')||'Standalone');
  $('fg-detail').innerHTML='<details class="fg-details" data-detail="matrix"'+(detailsOpen.matrix?' open':'')+'><summary>Все варианты <span>'+(set.kind==='set'?set.variants.length:'1 компонент')+'</span></summary>'+matrix(set,v)+'</details><details class="fg-details" data-detail="data"'+(detailsOpen.data?' open':'')+'><summary>Данные Figma / код</summary><div class="fg-data-content"><p class="fg-small-note">Размеры, свойства и доступные цвета слоёв взяты из Figma. Интерактивность и адаптивная вёрстка — веб-адаптация; не пиксельная копия. Слои выгружены глубиной до 2 / 40 узлов. Иконки — SVG при найденном соответствии, иначе условные знаки.</p><div class="fg-code-row"><code id="code-example">'+esc(selectedInfo)+'</code><button type="button" class="copy-code" id="copy-code">Копировать</button></div><div class="fg-metrics"><div><small>Figma</small><a href="'+figmaLink(v.id)+'" target="_blank" rel="noopener noreferrer">'+esc(v.id)+' ↗</a></div><div><small>Размер</small><b>'+dimensions(v)+'</b></div><div><small>Радиус</small><b>'+num(v.cornerRadius)+' px</b></div><div><small>Отступы (В П Н Л)</small><b>'+['paddingTop','paddingRight','paddingBottom','paddingLeft'].map(k=>num(v[k])).join(' / ')+'</b></div><div><small>Gap</small><b>'+num(v.itemSpacing)+' px</b></div><div><small>Слои экспорта</small><b>'+esc(v.layerStatus)+'</b></div></div>'+(id==='button'&&buttonPresentation(set,v).changed?'<p class="fg-small-note">Веб-пример: цвета текста, иконки и счётчика адаптированы. Ниже приведены неизменённые исходные параметры Figma.</p>':'')+contrastWarn(v,id,set)+'<h3>Свойства Figma</h3>'+propertyTable(set)+'<h3>Доступные цвета и размеры слоёв</h3>'+layerTable(v)+'<h3>Исходные компоненты</h3>'+sourceTable(group)+'</div></details>';
  document.querySelectorAll('#fg-detail details,#demo-settings details').forEach(d=>d.addEventListener('toggle',()=>{detailsOpen[d.dataset.detail]=d.open}));
  $('figma-theme').onchange=e=>{let next=setsOf(id,e.target.value).find(s=>s.name===set.name)||setsOf(id,e.target.value)[0];updateSet(next,'#figma-theme')};
  $('figma-set').onchange=e=>updateSet(group.sets.find(x=>x.id===e.target.value),'#figma-set');
  $('demo-settings').querySelectorAll('[data-variant-key]').forEach(el=>el.onchange=()=>{if(el.type==='radio'&&!el.checked)return;let k=el.dataset.variantKey;let focus='[data-variant-key="'+CSS.escape(k)+'"]'+(el.type==='radio'?':checked':'');updateVariant(matchVariant(set,{[k]:el.value},v),focus)});
  $('demo-settings').querySelectorAll('[data-property]').forEach(el=>{
   if(id==='button'&&el.type==='text'){
    el.oninput=()=>{p[el.dataset.property]=el.value;$('fg-variant-preview').innerHTML=preview(id,set,v,p);wire()};
   }else el.onchange=()=>{p[el.dataset.property]=el.type==='checkbox'?el.checked:el.value;draw('[data-property="'+CSS.escape(el.dataset.property)+'"]')};
  });
  $('fg-detail').querySelectorAll('[data-select-variant]').forEach(b=>b.onclick=()=>{detailsOpen.matrix=true;updateVariant(set.variants.find(x=>x.id===b.dataset.selectVariant));$('fg-stage').scrollIntoView({block:'nearest'})});
  $('copy-code').onclick=()=>copy?.($('code-example').textContent);
  $('fg-detail').querySelectorAll('[data-select-set]').forEach(el=>el.onclick=()=>{updateSet(group.sets.find(x=>x.id===el.dataset.selectSet));$('fg-stage').scrollIntoView({block:'nearest'})});
  if(focusKey){const next=document.querySelector(focusKey);if(next)next.focus({preventScroll:true})}
  wire();
  global.KITMotion?.morphPreview(motionBefore,$('fg-variant-preview'));
 }
 function wire(){
  let stage=$('fg-variant-preview'),state=v.properties.State;
  stage.querySelectorAll('[data-live="button"]').forEach(el=>el.onclick=()=>feedback('Действие выполнено локально.'));
  stage.querySelectorAll('[data-live="chip"]').forEach(el=>el.onclick=()=>updateVariant(matchVariant(set,{...v.properties,Selected:v.properties.Selected==='true'?'false':'true'},v),'[data-live="chip"]','Выбор изменён.'));
  stage.querySelectorAll('[data-live="remove"]').forEach(el=>el.onclick=()=>{stage.innerHTML='<p class="meta">Чип удалён. Нажмите «Сбросить».</p>';feedback('Чип удалён локально.')});
  stage.querySelectorAll('[data-live="checked"]').forEach(el=>el.onchange=()=>{let selected=el.checked?'true':'false';updateVariant(matchVariant(set,{...v.properties,Checked:selected},v),'[data-live="checked"]','Выбор изменён.')});
  stage.querySelectorAll('[data-live="dropdown-item"]').forEach(el=>el.onclick=()=>{if(set.kind==='set'){let selected=matchVariant(set,{State:'selected'},v);if(selected)updateVariant(selected,'[data-live="dropdown-item"]','Выбран элемент.');else feedback('Выбран элемент.')}else feedback('Выбран '+el.textContent)});
  const value=$('fg-value');if(value)value.oninput=()=>{feedback('Значение изменено локально.');};
  if(id==='multiselect'){
   const open=stage.querySelector('[data-live="multi-open"]'),list=$('fg-multi-list');
   if(open&&list){open.onclick=()=>{list.hidden=!list.hidden;open.setAttribute('aria-expanded',String(!list.hidden))};list.onchange=()=>{const checked=[...list.querySelectorAll('input:checked')];$('fg-multi-tags').textContent=checked.map(x=>x.value).join(', ')||'Не выбрано';feedback('Выбрано: '+checked.length)};list.onkeydown=e=>{if(e.key==='Escape'){list.hidden=true;open.setAttribute('aria-expanded','false');open.focus()}}}
  }
  let file=stage.querySelector('[data-live="file"]'),zone=stage.querySelector('[data-live="dropzone"]');
  if(file)file.onchange=()=>{if(file.files?.length){feedback('Выбран файл: '+[...file.files].map(f=>f.name).join(', ')+' (локально)');if(id==='uploader'){let label=stage.querySelector('.fg-file-label');if(label)label.textContent=file.files[0].name}}};
  if(zone){zone.ondragover=e=>{e.preventDefault();if(state!=='disabled')zone.dataset.dragging='true'};zone.ondragleave=()=>zone.removeAttribute('data-dragging');zone.ondrop=e=>{e.preventDefault();zone.removeAttribute('data-dragging');if(state!=='disabled'&&e.dataTransfer.files.length)feedback('Выбран файл: '+[...e.dataTransfer.files].map(f=>f.name).join(', ')+' (локально)')}};
  stage.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>{let i=$('fg-number');i.value=String((Number(i.value)||0)+Number(b.dataset.delta));feedback('Значение: '+i.value)});
 }
 $('demo-reset').onclick=()=>{sourceTheme=chooseTheme(group,document.documentElement?.dataset?.theme==='dark'?'dark':'light');set=setsOf(id,sourceTheme)[0];v=initialVariant(set);p=texts(set);detailsOpen={};draw()};
 global.DS_COMPONENTS.syncSiteTheme=mode=>{
  const theme=chooseTheme(group,mode);if(theme===sourceTheme)return;
  const next=setsOf(id,theme).find(s=>s.name===set.name)||setsOf(id,theme)[0];if(!next)return;
  const oldProps=v.properties,oldValues=p;set=next;sourceTheme=theme;v=matchVariant(next,oldProps)||initialVariant(next);p={...texts(next),...Object.fromEntries(Object.entries(oldValues).filter(([k])=>k in texts(next)))};draw();
 };
 draw();
}
global.DS_COMPONENTS={data:DATA,renderPage,mount,preview,chooseTheme,setsOf,variantKeys,matchVariant,initialVariant,texts,asStyle,dimensions,buttonPresentation,buttonContrast};
})(typeof window==='undefined'?globalThis:window);
