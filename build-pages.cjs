const fs=require('node:fs');
const path=require('node:path');
const base=(process.env.SITE_URL||'https://kuznecoffdesign.github.io/kuznecoff-next/').replace(/\/?$/,'/');
const routes=['',...['work','services'].flatMap(dir=>fs.readdirSync(path.join(__dirname,dir),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>`${dir}/${x.name}/`))];
for(const route of routes){let file=path.join(__dirname,route,'index.html');let html=fs.readFileSync(file,'utf8');html=html.replace(/(<link rel="canonical" href=")[^"]+/g,'$1'+base+route).replace(/(<meta property="og:url" content=")[^"]+/g,'$1'+base+route);fs.writeFileSync(file,html);}
fs.writeFileSync(path.join(__dirname,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
fs.writeFileSync(path.join(__dirname,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(x=>`  <url><loc>${base+x}</loc></url>`).join('\n')+'\n</urlset>\n');
require('./typography.cjs').run(__dirname);
