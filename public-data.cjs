/* Read the exact compact data already shipped to browsers, without the private Figma export. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const block=(source,prefix,suffix)=>{const start=source.indexOf(prefix),end=source.indexOf(suffix,start+prefix.length);assert(start>=0&&end>=0,'Missing generated data block');return JSON.parse(source.slice(start+prefix.length,end).trim())};
const foundations=block(read('actual-foundations.js'),'/* DATA_START */\nconst DATA=',';\n/* DATA_END */');
const components=JSON.parse(read('components-data.js').split('window.DS_COMPONENT_DATA=')[1].trim().replace(/;$/,''));
const svgs=JSON.parse(read('figma-icons.js').replace(/^window\.DS_ICON_SVGS\s*=\s*/,'').trim().replace(/;$/,''));
module.exports={foundations,components,svgs};
