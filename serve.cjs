const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.ttf':'font/ttf','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    let local=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(local!==root&&!local.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    if(fs.statSync(local).isDirectory())local=path.join(local,'index.html');
    const ext=path.extname(local);
    if(!types[ext]){res.writeHead(404);return res.end();}
    res.writeHead(200,{'Content-Type':types[ext],'X-Content-Type-Options':'nosniff'});
    fs.createReadStream(local).pipe(res);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(8173,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:8173'));
