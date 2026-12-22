'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname, port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{res.writeHead(400);return res.end();}
  if(pathname==='/')pathname='/index.html';
  const target=path.resolve(root,'.'+pathname);
  if(!target.startsWith(root+path.sep)||!mime[path.extname(target)]){res.writeHead(404);return res.end();}
  fs.stat(target,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404);return res.end();}
    fs.realpath(target,(e,real)=>{
      if(e||!real.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
      res.writeHead(200,{'Content-Type':mime[path.extname(target)],'Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'"});
      if(req.method==='HEAD')return res.end();fs.createReadStream(real).pipe(res);
    });
  });
});
server.listen(port,'127.0.0.1',()=>console.log('КИТ: http://127.0.0.1:'+port+'/ (local only)'));
server.on('error',e=>{console.error(e.message);process.exitCode=1;});
