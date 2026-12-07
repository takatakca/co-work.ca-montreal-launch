// Run with Playwright installed in an authorized browser environment.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.COWORK_MOBILE_BASE_URL;
assert(base,'COWORK_MOBILE_BASE_URL required');
const browser=await chromium.launch();
try {
 for(const width of [320,375,390,430]){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'es-CA'});
  const page=await context.newPage();
  const external=new Set();
  const origin=new URL(base).origin;
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(['http:','https:'].includes(url.protocol)&&url.origin!==origin){
      external.add(url.origin);
      await route.abort();
    }else await route.continue();
  });
  await page.goto(base,{waitUntil:'networkidle'});
  assert.equal(external.size,0,'Unexpected pre-consent external requests: '+[...external].join(', '));
  assert(await page.locator('a[href="/privacy"]').count(),'English policy missing');
  assert(await page.locator('a[href="/fr/confidentialite"]').count(),'French policy missing');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+width);
  const help=page.getByRole('button',{name:'Ayuda',exact:true});
  await help.scrollIntoViewIfNeeded();
  await help.click();
  assert(await page.locator('#cowork-help-panel').isVisible(),'Help panel missing');
  const panel=await page.locator('#cowork-help-panel').boundingBox();
  assert(panel && panel.x>=0 && panel.x+panel.width<=width+1,'Help panel outside viewport');
  assert.equal(external.size,0,'Unexpected external requests while opening help: '+[...external].join(', '));
  await context.close();
  console.log('Mobile browser checks passed at '+width);
 }
} finally {await browser.close();}
