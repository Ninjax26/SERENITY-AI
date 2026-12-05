import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4297');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname));
const firstId = '00000000-0000-4000-8000-000000000001';
const secondId = '00000000-0000-4000-8000-000000000002';
const postId = '00000000-0000-4000-8000-000000000010';
const session = id => ({
  user: { id, aud: 'authenticated', user_metadata: {} },
  access_token: 'local-fixture', refresh_token: 'local-fixture',
  token_type: 'bearer', expires_at: Math.floor(Date.now() / 1000) + 3600,
});
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let accountId = firstId;
  let feeds = 0;
  let failVotes = true;
  await page.evaluateOnNewDocument(value => localStorage.setItem('sb-127-auth-token', JSON.stringify(value)), session(firstId));
  await page.setRequestInterception(true);
  page.on('request', async request => {
    const url = new URL(request.url());
    if (url.origin === base.origin || url.protocol === 'data:') return request.continue();
    if (url.origin !== 'http://127.0.0.1:54321') return request.abort();
    const headers = {
      'access-control-allow-origin': '*', 'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET,HEAD,OPTIONS',
      'access-control-expose-headers': 'content-range',
    };
    if (request.method() === 'OPTIONS') return request.respond({status: 204, headers});
    const json = data => request.respond({status: 200, headers, contentType: 'application/json', body: JSON.stringify(data)});
    if (url.pathname === '/auth/v1/user') return json(session(accountId).user);
    if (url.pathname === '/rest/v1/posts') {
      feeds++;
      return json([{id: postId, title: 'Test discussion', content: 'Fixture', vote_count: 1, created_at: new Date().toISOString()}]);
    }
    if (url.pathname === '/rest/v1/post_votes') {
      if (failVotes) return request.respond({status: 503, headers});
      return json([{post_id: postId}]);
    }
    if (url.pathname === '/rest/v1/journal_entries') {
      const isFirst = url.searchParams.get('user_id') === 'eq.' + firstId;
      return json([{id: isFirst ? firstId : secondId, title: isFirst ? 'First account journal' : 'Second account journal', created_at: new Date().toISOString()}]);
    }
    if (url.pathname === '/rest/v1/mood_entries') return json([]);
    if (url.pathname === '/rest/v1/chat_messages') {
      return request.respond({status: 200, headers: {...headers, 'content-range': '*/0'}});
    }
    return request.abort();
  });
  await page.goto(base.href + 'community', {waitUntil: 'domcontentloaded'});
  await page.waitForSelector('::-p-text(Test discussion)', {timeout: 10000});
  assert.equal(await page.$eval('[aria-label="Upvote post"]', button => button.disabled), true, 'Vote controls active after vote-state failure');
  assert.equal(feeds, 1, 'Duplicate initial feed reads');
  failVotes = false;
  await page.click('::-p-text(Retry loading votes)');
  await page.waitForSelector('[aria-label="Remove upvote"]:enabled', {timeout: 10000});
  assert.equal(feeds, 2, 'Duplicate feed reads on retry');
  console.log('Community recovers from a failed vote read without duplicate feed requests.');

  await page.goto(base.href + 'wellnessinsights', {waitUntil: 'domcontentloaded'});
  await page.waitForSelector('::-p-text(First account journal)', {timeout: 10000});
  accountId = secondId;
  await page.evaluate(value => {
    localStorage.setItem('sb-127-auth-token', JSON.stringify(value));
    const channel = new BroadcastChannel('sb-127-auth-token');
    channel.postMessage({event: 'SIGNED_IN', session: value});
    channel.close();
  }, session(secondId));
  await page.waitForSelector('::-p-text(Second account journal)', {timeout: 10000});
  assert.ok(!(await page.$('::-p-text(First account journal)')), 'Old account journal shown');
  assert.deepEqual(errors, []);
  console.log('Insights switches account without stale data.');
} finally {
  await browser.close();
}
