'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {generated,check}=require('./agent-data.cjs');
const verify=process.argv.includes('--check');
for(const [name,value] of Object.entries(generated())){
 const target=path.join(__dirname,'design-system',name);
 const content=JSON.stringify(value,null,2)+'\n';
 if(verify)assert.equal(fs.readFileSync(target,'utf8'),content,'Stale: '+name);
 else{fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content)}
}
if(verify)check();else console.log('Agent contracts generated from public snapshot');
