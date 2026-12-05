import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4173');
assert.ok(['127.0.0.1','localhost'].includes(base.hostname));
const browser = await puppeteer.launch({executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = new URL(req.url());
    if (url.origin === base.origin) return void req.continue();
    const headers = {'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, OPTIONS'};
    if (req.method() === 'OPTIONS') return void req.respond({status:204,headers});
    const data = url.pathname === '/rest/v1/posts' ? [{id:'00000000-0000-4000-8000-000000000001',title:'A small win',content:'Fixture',author:null,created_at:new Date().toISOString()}]
      : url.pathname === '/rest/v1/replies' ? [{id:'2',content:'A kind reply',author:null}] : null;
    if (data) return void req.respond({status:200,headers,contentType:'application/json',body:JSON.stringify(url.pathname === '/rest/v1/posts' && url.searchParams.has('id') && req.headers().accept?.includes('vnd.pgrst.object') ? data[0] : data)});
    void req.abort();
  });
  for (const width of [390,1024,1440]) {
    await page.setViewport({width,height:860});
    await page.emulateMediaFeatures([{name:'prefers-color-scheme',value:'dark'}]);
    await page.goto(new URL('/community',base).href);
    await page.waitForSelector('article button[aria-expanded]');
    await page.click('article button[aria-expanded]');
    await page.waitForFunction(()=>document.querySelector('[aria-label="Recent replies"]')?.textContent.includes('A kind reply'));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.type('input[aria-label="Search the latest 50 discussions"]','no-matches');
    await page.waitForSelector('::-p-text(No matching discussions)');
    await page.click('::-p-text(Clear search)');
    await page.click('::-p-text(Open thread)');
    await page.waitForSelector('.guide-heading h1');
    assert.equal(await page.$eval('h1',el=>el.textContent),'A small win');
    await page.reload();
    await page.waitForSelector('::-p-text(A kind reply)');
    if(width===390) {
      await page.click('[aria-label="Open menu"]');
      await page.waitForSelector('.guide-mobile a[aria-current="page"]');
      await page.click('.guide-mobile a[href="/moodtracking"]');
      await page.waitForSelector('main h1');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Three widths, dark-mode navigation, nullable authors and inline replies passed.');
} finally {await browser.close();}
