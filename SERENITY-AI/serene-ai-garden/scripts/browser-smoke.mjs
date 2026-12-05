// Run against a local production preview, never against a live user account.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const origin = new URL(process.env.SMOKE_URL ?? 'http://127.0.0.1:4173');
assert.ok(['localhost', '127.0.0.1'].includes(origin.hostname));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (req.url().startsWith(origin.origin + '/') || /^(data|blob):/.test(req.url())) void req.continue();
    else void req.abort();
  });
  for (const width of [375, 820, 1440]) {
    await page.setViewport({width, height: 860});
    await page.goto(origin.href);
    await page.waitForSelector('.guide-prompt');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    for (const heading of ['Listen','Settle in','Back to your day.','Look around']) {
      await page.click('.guide-plate button');
      await page.waitForFunction(text => document.querySelector('.guide-prompt h2')?.textContent === text, {}, heading);
    }
    await page.click('.desk-choices button:nth-child(2)');
    assert.equal(await page.$eval('.desk-entry a', a => a.getAttribute('href')), '/mindfulnesstools');
    assert.equal(await page.$('.desk-history'), null);
    await page.click('.guide-primary');
    await page.waitForSelector('main h1');
    assert.equal(new URL(page.url()).pathname, '/moodtracking');
    await page.goBack();
    await page.waitForSelector('.guide-prompt');
  }
  await page.goto(new URL('/?mindfulness', origin).href);
  await page.waitForFunction(() => location.pathname === '/mindfulnesstools' && !!document.querySelector('h1'));
  assert.ok(!(await page.evaluate(() => performance.getEntriesByType('resource')
    .some(entry => /\/phaser-/.test(entry.name)))), 'Breathing should not load the game engine');
  for (const path of ['/aicompanion', '/smartjournaling', '/wellnessinsights', '/community', '/crisis-resources']) {
    await page.goto(new URL(path, origin).href);
    await page.waitForSelector('h1');
  }
  assert.deepEqual(errors, []);
  console.log('Three viewports, grounding cycle, mood navigation, Back and legacy link passed.');
} finally {
  await browser.close();
}
