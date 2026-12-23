const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname;
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(p,x.name)):[path.join(p,x.name)])}
const pages=walk(root).filter(p=>p.endsWith('.html') && !p.endsWith('home-new.html'));
let refs=0;
for(const file of pages){
  const html=fs.readFileSync(file,'utf8');
  assert.equal((html.match(/<h1(?:\s|>)/gi)||[]).length,1,file+' H1');
  assert.ok(html.includes('lang="ru"'),file+' RU');
  assert.ok(html.includes('<title>'),file+' title');
  if(file.endsWith('index.html')){
    assert.ok(html.includes('name="description"'),file+' description');
    assert.ok(html.includes('rel="canonical"'),file+' canonical');
  }
  for(const [,v] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(https?:|mailto:|data:)/i.test(v))continue;
    const [url,fragment]=v.split('#');
    let dst=url?path.resolve(path.dirname(file),decodeURIComponent(url.split('?')[0])):file;
    assert.ok(fs.existsSync(dst),file+' broken: '+v);
    if(fs.statSync(dst).isDirectory())dst=path.join(dst,'index.html');
    assert.ok(fs.existsSync(dst),file+' broken index: '+v);
    if(fragment&&dst.endsWith('.html'))assert.ok(fs.readFileSync(dst,'utf8').includes('id="'+fragment+'"'),file+' broken anchor: '+v);
    refs++;
  }
}
assert.equal(pages.length,14);
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert.equal((sitemap.match(/<loc>/g)||[]).length,13);
console.log('PASS '+pages.length+' HTML pages, '+refs+' internal links and assets, 13 sitemap URLs');
