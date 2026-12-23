// Make the deployed preview independent of the legacy site's images at runtime.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(process.argv[2]||'_preview');
const origin='https://kuznecoffdesign.github.io/kuznecoff-preview/images/cases/';
const pages=[path.join(root,'index.html'),...fs.readdirSync(path.join(root,'work'),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>path.join(root,'work',x.name,'index.html'))];
const files=new Map();
for(const p of pages){const html=fs.readFileSync(p,'utf8');for(const m of html.matchAll(/https:\/\/kuznecoffdesign\.github\.io\/kuznecoff-preview\/images\/cases\/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg)/g)){const rel=m[0].slice(origin.length);if(!rel.includes('..'))files.set(m[0],rel);}}
const queue=[...files];const downloaded=new Set();
async function worker(){while(queue.length){const [url,rel]=queue.shift();let ok=false;for(let attempt=0;attempt<3&&!ok;attempt++){try{const res=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'follow'});if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw Error(`HTTP ${res.status}`);const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length<100)throw Error('Empty image');const dest=path.join(root,'assets','cases',rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);downloaded.add(url);ok=true;}catch(e){if(attempt===2)console.warn(`Image fallback: ${url}: ${e.message}`);}}}}
Promise.all(Array.from({length:8},worker)).then(()=>{for(const p of pages){let html=fs.readFileSync(p,'utf8');for(const url of downloaded)html=html.replaceAll(url,(p===path.join(root,'index.html')?'assets/cases/':'../../assets/cases/')+files.get(url));fs.writeFileSync(p,html);}console.log(`Mirrored ${downloaded.size}/${files.size} original screenshots`);});
