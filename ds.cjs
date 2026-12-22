#!/usr/bin/env node
'use strict';
const cp=require('node:child_process');
const {foundations:d,components,svgs}=require('./public-data.cjs');
const command=process.argv[2],q=process.argv.slice(3).join(' ').toLowerCase();
const match=(...xs)=>xs.some(x=>String(x??'').toLowerCase().includes(q)),print=x=>console.log(JSON.stringify(x,null,2));
if(command==='component'){
 print(Object.entries(components.groups).flatMap(([section,g])=>g.sets.filter(s=>match(section,s.name,s.path.join('/'))).map(s=>({id:s.id,name:s.name,section,theme:s.theme,variantCount:s.variants.length,properties:s.definitions}))));
}else if(command==='token'){
 print({paint:d.paint.filter(x=>match(x.name,x.hex,x.css)).map(x=>({id:x.id,name:x.name,hex:x.hex,css:x.css})),variables:d.variables.filter(x=>match(x.name,x.collection,x.css)).map(x=>({id:x.id,name:x.name,collection:x.collection,modes:x.modes,css:x.css})),typography:d.type.filter(x=>match(x.name,x.css)).map(x=>({id:x.id,name:x.name,font:x.fontName,size:x.fontSize,lineHeight:x.lineHeight,letterSpacing:x.letterSpacing,css:x.css}))});
}else if(command==='icon'){
 print(d.icons.filter(x=>match(x.name,x.group,x.id)).slice(0,200).map(x=>({id:x.id,name:x.name,group:x.group,width:x.width,height:x.height,svg:svgs[x.id]})));
}else if(command==='check'){
 for(const test of ['tests.js','foundations-tests.cjs']){const r=cp.spawnSync(process.execPath,[test],{cwd:__dirname,stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1)}
}else console.log('КИТ CLI: node ds.cjs component Button | token Pink | icon Add | check');
