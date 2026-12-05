import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4173');
const routes = ['/', '/aicompanion', '/moodtracking', '/smartjournaling', '/mindfulnesstools', '/wellnessinsights', '/community', '/community/invalid-id', '/about', '/careers', '/press', '/blog', '/helpcenter', '/contact', '/privacypolicy', '/terms', '/crisis-resources', '/not-a-real-page'];
const browser = await puppeteer.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true});
try {
  for (const [width,theme] of [[375,'light'],[1440,'dark']]) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width,height:900,isMobile:width<500,hasTouch:width<500});
    await page.emulateMediaFeatures([{name:'prefers-color-scheme',value:theme}]);
    for(const route of routes) {
      await page.goto(new URL(route,base).href,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('h1',{visible:true});
      const check = async () => {
        const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.ok(overflow<=1,route+' has '+overflow+'px overflow at '+width);
      };
      await check();
      if(route==='/aicompanion') assert.ok(await page.evaluate(()=>window.scrollY<2),'Chat moved the page on entry');
      const tabs = await page.$$('[role="tab"]');
      for(const tab of tabs) {
        await tab.click();
        assert.equal(await tab.evaluate(el=>el.getAttribute('aria-selected')),'true');
        await page.waitForSelector('[role="tabpanel"]:not([hidden])',{visible:true});
        await check();
      }
      if(route==='/helpcenter') {
        await page.click('details:not([open]) summary');
        assert.ok(await page.$('details[open]'));
      }
      assert.deepEqual(errors,[],route+' browser error');
      console.log(width,route,tabs.length+' tabs');
    }
    await page.close();
  }
} finally {await browser.close();}
