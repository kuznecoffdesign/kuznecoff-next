const fs=require('node:fs'),path=require('node:path');
const shortWords='а|без|в|во|да|до|за|и|из|к|ко|на|над|не|ни|но|о|об|от|по|под|при|про|с|со|у|я';
const bind=new RegExp('(?<![\\p{L}\\p{N}])('+shortWords+')[ \\t]+(?=[«„“(\\p{L}\\p{N}])','giu');
function typeHTML(source){
  // Only renderable text; never alter attributes, URLs, scripts, styles or metadata.
  const bodyStart=source.search(/<body\b/i);
  if(bodyStart<0)return source;
  const head=source.slice(0,bodyStart).replace(/(<title>[^<]*<\/title>)/gi,x=>x.replace(/\u00a0/g,' '));
  return head+source.slice(bodyStart).split(/(<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]+>)/gi)
    .map((part,i)=>i%2===0?part.replace(/(?<![\p{L}\p{N}])(ли|же|бы|б|ж)\u00a0/giu,'$1 ').replace(bind,'$1\u00a0').replace(/([\p{L}\p{N}])[ \t]+(ли|же|бы|б|ж)(?![\p{L}\p{N}])/giu,'$1\u00a0$2'):part).join('')
    // Bind words across inline emphasis or links, where a space before a tag would otherwise remain breakable.
    .replace(new RegExp('(?<![\\p{L}\\p{N}])('+shortWords+')[ \\t]+(?=<(?:em|strong|b|i|span|a)\\b[^>]*>[«„“(\\p{L}\\p{N}])','giu'),'$1\u00a0');
}
function run(root=__dirname){
 const visit=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(entry.name.startsWith('.')||entry.name.startsWith('_')||entry.name==='node_modules')continue;const full=path.join(dir,entry.name);if(entry.isDirectory())visit(full);else if(entry.name.endsWith('.html')){const old=fs.readFileSync(full,'utf8'), next=typeHTML(old).replace(/(assets\/(?:style\.css|main\.js))\?v=\d+/g,'$1?v=5');if(old!==next)fs.writeFileSync(full,next);}}};visit(root);
}
if(require.main===module)run();
module.exports={typeHTML,run};
