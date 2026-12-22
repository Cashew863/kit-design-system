#!/usr/bin/env node
// Local, dependency-free foundations QA. Does not use browser, network or Figma.
"use strict";
const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict"),path=require("node:path");
const cwd=__dirname;
const {foundations:snapshot}=require("./public-data.cjs");
const context=vm.createContext({window:{},console});
for(const file of ["figma-icons.js","actual-foundations.js"]) vm.runInContext(fs.readFileSync(path.join(cwd,file),"utf8"),context,{filename:file});
const F=context.window.DS_FOUNDATIONS, iconMap=context.window.DS_ICON_SVGS;
const type=F.typography(),colors=F.colors(),icons=F.icons(),spacing=F.spacing();
const count=(str,re)=>[...str.matchAll(re)].length;
assert.equal(count(type,/class="fd-type-card"/g),14);
assert.equal(count(colors,/class="fd-color-card"/g),91);
assert.equal(count(icons,/class="fd-icon-card"/g),72);
assert.equal(count(icons,/data-icon-select=/g),72);
assert.equal(count(icons,/class="fd-icon-tab"/g),6);
assert.equal(count(icons,/data-fd-svg-id=/g),0);
assert(!icons.includes("figma.com"));
assert.equal(count(icons,/data:image\/svg\+xml,/g),72);
assert.equal(count(spacing,/<tr><th scope="row">/g),32);
const expected=snapshot.icons;
assert.equal(expected.length,819);assert.equal(Object.keys(iconMap).length,819);
for(const v of expected) assert(typeof iconMap[v.id]==="string"&&iconMap[v.id].includes("<svg"),v.id);
for(const v of snapshot.type) assert(type.includes(v.id),v.id);
for(const v of snapshot.paint) assert(colors.includes(v.id)&&colors.includes(v.hex),v.id);
for(const v of snapshot.variables) assert(colors.includes(v.id)&&colors.includes(v.modes[0].hex),v.id);
console.log("PASS 14 styles, 91 swatches, 32 examples, 819 exact SVG IDs, 72 SVG previews on initial page (public compact snapshot).");
const css=fs.readFileSync(path.join(cwd,"tokens.css"),"utf8").replace(/\/\*[\s\S]*?\*\//g,"");
assert(css.includes('fonts/InterVariable.woff2'));assert(fs.existsSync(path.join(cwd,"fonts","InterVariable.woff2")));
const map=s=>Object.fromEntries([...s.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/ig)].map(m=>[m[1],m[2].trim()]));
const light=Object.assign({},...Array.from(css.matchAll(/:root\s*\{([^}]+)\}/g),m=>map(m[1])));
const dark={...light,...map(css.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)[1])};
const resolve=(m,k)=>{let v=m[k];if(!v)throw Error(k);for(let i=0;i<8;i++){const c=v.match(/^var\((--[a-z0-9-]+)\)$/);if(!c)return v;v=m[c[1]];}throw Error("Circular alias "+k)};
function lum(v){assert(/^#[a-f\d]{6}$/i.test(v),v);return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255).map(s=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4).reduce((sum,s,i)=>sum+s*[.2126,.7152,.0722][i],0)}
const pairs=[["ink","panel",4.5],["ink","page",4.5],["muted","panel",4.5],["muted","raised",4.5],["accent","panel",4.5],[ "accent","accent-soft",4.5],["on-accent","accent",4.5],["on-accent","accent-hover",4.5],["pink","pink-soft",4.5],["pink","panel",4.5],["success","success-soft",4.5],["danger","danger-soft",4.5],["warning","warning-soft",4.5],["focus","panel",3],["focus","page",3],["control-line","panel",3],["control-line","page",3]];
for(const [name,theme] of [["light",light],["dark",dark]]){for(const [fg,bg,threshold] of pairs){const l=[lum(resolve(theme,"--"+fg)),lum(resolve(theme,"--"+bg))].sort((a,b)=>b-a);const ratio=(l[0]+.05)/(l[1]+.05);console.log(name+" "+fg+" / "+bg+" = "+ratio.toFixed(2)+":1");assert(ratio>=threshold,fg+" / "+bg)}}
console.log("PASS all 34 checked web-shell contrast ratios; not a claim of full accessibility.");
