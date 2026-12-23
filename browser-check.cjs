const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'_preview');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  try{const local=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(local!==root&&!local.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    const stat=await fs.stat(local);const file=stat.isDirectory()?path.join(local,'index.html'):local;const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch();
    for(const viewport of [{width:1440,height:900},{width:768,height:900},{width:390,height:844}]){
      const ctx=await browser.newContext({viewport,reducedMotion:'reduce'});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
      await page.locator('.audit-choice').first().waitFor({state:'visible'});
      assert.equal(await page.locator('h1').count(),1);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
      assert.equal(overflow,false,'Horizontal overflow at '+viewport.width);
      assert.equal(await page.locator('[data-audit-note]:visible').count(),1);
      for(const key of ['choice','action','offer']){
        const btn=page.locator('[data-audit-step="'+key+'"]');await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
        assert.equal(await page.locator('[data-audit-note="'+key+'"]').isVisible(),true);assert.equal(await page.locator('[data-audit-note]:visible').count(),1);
      }
      const audit=page.locator('.audit-screen img');assert.equal(await audit.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true);
      assert.equal(await page.locator('[data-content]:visible').count(),1);
      for(const key of ['site','vk','maps']){
        const btn=page.locator('[data-panel="'+key+'"]');await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
        const panel=page.locator('[data-content="'+key+'"]');assert.equal(await panel.isVisible(),true);
        assert.equal(await panel.locator('img').evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true);
      }
      assert.equal(await page.locator('[data-content]:visible').count(),1);
      await page.locator('[data-filter="maps"]').click();assert.equal(await page.locator('[data-categories]:visible').count(),6);
      await page.locator('[data-filter="all"]').click();assert.equal(await page.locator('[data-categories]:visible').count(),8);
      await page.locator('#calc-profit').fill('15000');assert.equal(await page.locator('#calc-result').textContent(),'1');
      assert.deepEqual(errors,[],'JS errors at '+viewport.width);
      console.log('PASS '+viewport.width+'px: audit, three journey steps, original images, filters, calculator and no horizontal overflow');
      await ctx.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
