// Reproducible checks for actual local Figma data; no external packages.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const files=['figma-icons.js','actual-foundations.js','components-data.js','actual-components.js','app.js'];
const ctx={window:{},document:undefined,console,CSS:{escape:x=>x}};
vm.createContext(ctx);
for(const f of files)vm.runInContext(read(f),ctx,{filename:f});
const c=ctx.window.DS_COMPONENTS,foundations=ctx.window.DS_FOUNDATIONS,d=c.data;
const groups=Object.entries(d.groups),sets=groups.flatMap(([,g])=>g.sets);
assert.equal(groups.length,12);
assert.equal(sets.length,34);
assert.equal(sets.filter(s=>s.kind==='set').length,32);
assert.equal(sets.filter(s=>s.kind==='component').length,2);
assert.equal(sets.filter(s=>s.kind==='set').reduce((n,s)=>n+s.variants.length,0),691);
assert.equal(d.sourceCounts.componentsIncludingVariants,1512);
assert.equal(Object.keys(ctx.window.DS_ICON_SVGS).length,819);
assert.equal(c.chooseTheme(d.groups.number,'dark'),'light');
assert.equal(c.chooseTheme(d.groups.uploader,'dark'),'light');
assert.equal(c.chooseTheme(d.groups.button,'dark'),'dark');
let previewCount=0,withSvg=0,limited=0;
for(const [id,g] of groups){
 for(const set of g.sets){
  const keys=c.variantKeys(set),known=new Set();
  assert(set.variants.length>0);
  for(const v of set.variants){
   assert(Number.isFinite(v.width)&&Number.isFinite(v.height),v.id);
   let combo=JSON.stringify(keys.map(k=>v.properties[k]));
   assert(!known.has(combo),set.id+' duplicate combination');known.add(combo);
   if(set.kind==='set'){
    assert.deepEqual(Object.keys(v.properties).sort().join('|'),keys.sort().join('|'));
    for(const k of keys)assert(set.definitions[k].variantOptions.includes(v.properties[k]),set.id+' '+k);
    assert.equal(c.matchVariant(set,v.properties,v)?.id,v.id);
   }
   const html=c.preview(id,set,v,c.texts(set));
   assert(html.includes('data-source-variant="'+v.id+'"'),v.id);
   assert(!html.includes('undefined'),v.id);
   if(v.properties.State==='disabled'&&id!=='badges')assert(html.includes('disabled'),v.id);
   if(html.includes('data:image/svg+xml,'))withSvg++;
   if(v.layerStatus==='limited_by_design')limited++;
   previewCount++;
  }
  assert(set.variants.some(v=>v.id===c.initialVariant(set).id));
 }
}
assert.equal(previewCount,693);
assert(withSvg>300,'Expected many original icon previews');
const routes=vm.runInContext('keys.map(x=>x.id)',ctx);
assert.equal(routes.length,20);assert.equal(new Set(routes).size,20);
assert(routes.includes('agents')&&routes.includes('grids'));
const shell=read('index.html');
const local=[...shell.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(x=>x[1]);
for(const p of local)assert(fs.existsSync(path.join(__dirname,p)),p);
for(const k of ['typography','colors','grids','spacing','icons'])assert(typeof foundations[k]==='function');
for(const id of groups.map(([id])=>id)){
 const page=vm.runInContext('window.DS_COMPONENTS.renderPage('+JSON.stringify(id)+',docs['+JSON.stringify(id)+'],header)',ctx);
 assert(page.includes('fg-stage')&&page.includes('demo-reset')&&page.includes('fg-detail')&&page.includes('Пример'),id);
 assert(!page.includes('fg-summary')&&!page.includes('FIGMA + WEB'),id+' compact shell');
}
// Exercise the actual mount/event code on a lightweight DOM fixture.
// This validates state transitions, not browser rendering or native keyboard behavior.
function fakeElement(tag='div'){
 return {
  tagName:tag.toUpperCase(),dataset:{},textContent:'',_html:'',controls:[],
  focus(){},scrollIntoView(){},querySelector(){return null},
  querySelectorAll(sel){return sel==='[data-variant-key]'?this.controls:[]},
  set innerHTML(value){
   this._html=value;
   this.controls=[...value.matchAll(/<input type="radio" name="[^"]+" data-variant-key="([^"]+)" value="([^"]+)"( checked)?>/g)].map(m=>({type:'radio',dataset:{variantKey:m[1]},value:m[2],checked:!!m[3]}));
  },
  get innerHTML(){return this._html}
 };
}
let mounts=0,radioChanges=0,darkChanges=0;
for(const [id,group] of groups){
 const dom=Object.fromEntries(['fg-stage','fg-variant-preview','demo-feedback','demo-settings','fg-detail','figma-theme','figma-set','copy-code','code-example','demo-reset'].map(k=>[k,fakeElement()]));
 ctx.document={documentElement:{dataset:{theme:'light'}},getElementById:k=>dom[k]||null,querySelectorAll:()=>[],querySelector:()=>null};
 c.mount(id);
 const sourceId=()=>dom['fg-variant-preview'].innerHTML.match(/data-source-variant="([^"]+)"/)?.[1];
 const initial=sourceId();
 assert(initial&&dom['fg-variant-preview'].innerHTML.includes('data-source-theme="light"'),id+' initial light');
 assert(dom['fg-detail'].innerHTML.includes('Все варианты')&&dom['fg-detail'].innerHTML.includes('Данные Figma / код'),id+' compact detail');
 assert.equal((dom['fg-detail'].innerHTML.match(/<details /g)||[]).length,2,id+' only two detail sections');
 const alternate=dom['demo-settings'].controls.find(el=>!el.checked);
 if(alternate){
  alternate.checked=true;alternate.onchange();
  const next=sourceId();assert(next&&next!==initial,id+' changed variant');
  assert(group.sets.some(set=>set.variants.some(v=>v.id===next)),id+' real variant only');radioChanges++;
 }
 if(group.sets.some(s=>s.theme==='dark')){
  dom['figma-theme'].onchange({target:{value:'dark'}});
  assert(dom['fg-variant-preview'].innerHTML.includes('data-source-theme="dark"'),id+' source dark');darkChanges++;
 }
 dom['demo-reset'].onclick();
 assert.equal(sourceId(),initial,id+' reset source ID');
 assert(dom['fg-variant-preview'].innerHTML.includes('data-source-theme="light"'),id+' reset to light');
 mounts++;
}
assert.equal(mounts,12);assert.equal(radioChanges,12);assert.equal(darkChanges,10);
console.log('PASS: '+mounts+' mounted groups; '+radioChanges+' radio variant changes; '+darkChanges+' source theme changes; all Reset controls restore light and exact initial source ID.');
console.log('PASS: 20 routes, 12 component groups, 32 real component sets, 691 variants, 2 separate panels and 819 SVG icons.');
console.log('PASS: all '+previewCount+' previews render from unique exported combinations; '+withSvg+' previews contain original SVG geometry; '+limited+' source previews have limited layer summaries.');
console.log('PASS: dark source sets are required for dark variants; Number/Uploader fall back explicitly to light; local dependency files exist.');
console.log('NOTE: Data/rendering test only; browser interaction, viewport and accessibility require separate tests.');
