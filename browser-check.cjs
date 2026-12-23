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
    const modes=[
      {viewport:{width:1440,height:900},reducedMotion:'no-preference',enhanced:true},
      {viewport:{width:1265,height:712},reducedMotion:'no-preference',enhanced:true},
      {viewport:{width:768,height:900},reducedMotion:'no-preference',enhanced:false},
      {viewport:{width:390,height:844},reducedMotion:'no-preference',enhanced:false},
      {viewport:{width:1440,height:900},reducedMotion:'reduce',enhanced:false},
      {viewport:{width:1440,height:900},javaScriptEnabled:false,enhanced:false}
    ];
    for(const {enhanced,...options} of modes){
      const ctx=await browser.newContext(options);const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
      await page.locator('.audit-summary').waitFor({state:'visible'});
      assert.equal(await page.locator('h1').count(),1);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
      assert.equal(overflow,false,'Horizontal overflow at '+options.viewport.width);
      assert.equal(await page.locator('.audit-summary li:visible').count(),3,'All audit points should be visible');
      assert.equal(await page.locator('.early-price-grid a:visible').count(),4,'Early price links');
      assert.equal(await page.locator('.case-preview img').count(),5,'Real work previews');
      for(const img of await page.locator('.case-preview img').all()){await img.scrollIntoViewIfNeeded();assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true)}
      if(options.viewport.width<=820&&options.javaScriptEnabled!==false){
        await page.locator('#value').evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY,behavior:'instant'}));
        await page.locator('.mobile-action').waitFor({state:'visible'});
        await page.locator('#audit .tagged-action').evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight/2,behavior:'instant'}));
        await page.locator('.mobile-action').waitFor({state:'hidden'});
      }
      const audit=page.locator('.audit-screen img');await audit.scrollIntoViewIfNeeded();assert.equal(await audit.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true);
      assert.equal(await page.locator('.story-copy:visible').count(),3);
      assert.equal(await page.locator('.story-enhanced').count(),enhanced?1:0);
      if(enhanced){
        for(const key of ['maps','site','vk','site','maps']){
          await page.locator('[data-story-step="'+key+'"]').evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight*.20,behavior:'instant'}));
          await page.locator('.story-frame.is-current[data-story-visual="'+key+'"]').waitFor({state:'visible'});
          assert.equal(await page.locator('.story-frame.is-current').count(),1);
          for(const img of await page.locator('.story-frame.is-current img').all())assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true);
          const pos=await page.locator('.story-sticky').evaluate(el=>({top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom,vh:innerHeight}));
          assert.ok(pos.top>=72&&pos.bottom<=pos.vh+1,'Sticky visual fits in viewport: '+JSON.stringify(pos));
        }
      }else{
        assert.equal(await page.locator('.story-step>.story-visual:visible').count(),3);
        for(const img of await page.locator('.story-step>.story-visual img').all()){await img.scrollIntoViewIfNeeded();assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true)}
      }
      assert.equal(await page.locator('.process-rail li').count(),5);
      assert.equal(await page.locator('.process-runway.is-enhanced').count(),enhanced?1:0);
      if(enhanced){
        const runway=page.locator('.process-runway');
        await runway.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY,behavior:'instant'}));
        await page.getByText('01 / 05',{exact:true}).waitFor({state:'visible'});
        await runway.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+el.offsetHeight-el.querySelector('.process-sticky').offsetHeight-50,behavior:'instant'}));
        await page.getByText('05 / 05',{exact:true}).waitFor({state:'visible'});
        const last=await page.locator('.process-rail li:last-child').evaluate(el=>({right:el.getBoundingClientRect().right,window:el.closest('.process-window').getBoundingClientRect().right}));
        assert.ok(last.right<=last.window+2,'Final card fully visible');
        await runway.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY-140,behavior:'instant'}));
        await page.getByText('01 / 05',{exact:true}).waitFor({state:'visible'});
      }else{
        assert.equal(await page.locator('.process-rail li:visible').count(),5);
      }
      for(const img of await page.locator('.deliver-grid-v5 img').all()){await img.scrollIntoViewIfNeeded();assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth>0}),true)}
      assert.ok((await page.locator('h1').textContent()).includes('с\u00a0сайта'));
      if(options.javaScriptEnabled!==false){
        await page.locator('[data-filter="maps"]').click();assert.equal(await page.locator('[data-categories]:visible').count(),6);
        await page.locator('[data-filter="all"]').click();assert.equal(await page.locator('[data-categories]:visible').count(),8);
        await page.locator('#calc-profit').fill('15000');assert.equal(await page.locator('#calc-result').textContent(),'1');
      }
      await page.goto('http://127.0.0.1:'+server.address().port+'/work/profmech/',{waitUntil:'domcontentloaded'});
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('h1.case-name-long').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getClientRects().length}),1,'Long case title must not break');
      assert.deepEqual(errors,[],'JS errors at '+options.viewport.width);
      console.log('PASS '+options.viewport.width+'x'+options.viewport.height+' '+(enhanced?'scroll story (both directions)':options.javaScriptEnabled===false?'no JavaScript':'static story')+': all 3 audit points, all scenes, original images, no horizontal overflow');
      for(const slug of ['detail','vysota','window-service']){
        await page.goto('http://127.0.0.1:'+server.address().port+'/work/'+slug+'/demo.html');
        await page.evaluate(()=>document.fonts.ready);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.scene').offsetHeight>100&&document.querySelector('.obj').offsetHeight>50),slug+' layout '+options.viewport.width);
        if(options.javaScriptEnabled!==false){
          const item=page.locator('input').first();await item.check();
          assert.ok((await page.locator('#result').innerText()).includes(await item.inputValue()));
        }
      }
      await ctx.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

