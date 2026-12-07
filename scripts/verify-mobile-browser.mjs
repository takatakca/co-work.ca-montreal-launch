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
  await page.goto(base,{waitUntil:'networkidle'});
  assert(await page.locator('a[href="/privacy"]').count(),'English policy missing');
  assert(await page.locator('a[href="/fr/confidentialite"]').count(),'French policy missing');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+width);
  const help=page.getByRole('button',{name:'Ayuda',exact:true});
  await help.scrollIntoViewIfNeeded();
  await help.click();
  assert(await page.locator('#cowork-help-panel').isVisible(),'Help panel missing');
  const panel=await page.locator('#cowork-help-panel').boundingBox();
  assert(panel && panel.x>=0 && panel.x+panel.width<=width+1,'Help panel outside viewport');
  await context.close();
  console.log('Mobile browser checks passed at '+width);
 }
} finally {await browser.close();}
