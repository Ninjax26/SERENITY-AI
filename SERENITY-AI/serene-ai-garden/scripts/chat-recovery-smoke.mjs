import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

// Mock every backend request; no Supabase account or private chat is used.
const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4291');
assert.ok(['127.0.0.1','localhost'].includes(base.hostname));
const origin = base.origin;
const user = { id:'00000000-0000-4000-8000-000000000001', aud:'authenticated', user_metadata:{} };
const session = {user, access_token:'local-fixture', refresh_token:'local-fixture', expires_at:Math.floor(Date.now()/1000)+3600, token_type:'bearer'};
const browser = await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
let calls=0, savedUsers=0;
try {
 const page=await browser.newPage();
 await page.setViewport({width:390,height:780});
 await page.evaluateOnNewDocument(s=>localStorage.setItem('sb-127-auth-token',JSON.stringify(s)),session);
 await page.setRequestInterception(true);
 page.on('request',req=>{
   const u=new URL(req.url());
   const json=(value,status=200)=>req.respond({status,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'},body:JSON.stringify(value)});
   if(u.origin===origin && u.pathname==='/api/ai') return void (++calls===1?json({error:'unavailable'},503):json({text:'Fixture reply',crisis:false}));
   if(u.origin===origin) return void req.continue();
   if(u.origin!=='http://127.0.0.1:54321') return void req.abort();
   if(req.method()==='OPTIONS') return void json({});
   if(u.pathname==='/auth/v1/user') return void json(user);
   if(u.pathname==='/rest/v1/chat_messages'){
     if(req.method()==='POST'){if(JSON.parse(req.postData()).sender==='user')savedUsers++;return void json(null,201);}
     return void json([{id:'1',sender:'user',content:'Already saved',created_at:new Date().toISOString()}]);
   }
   void req.abort();
 });
 await page.goto(origin+'/aicompanion');
 const button='::-p-text(Get a reply)';
 await page.waitForSelector(button,{timeout:8000});
 await page.click(button);
 await page.waitForFunction(()=>document.querySelector('main [role=status]')?.textContent.includes('temporarily unavailable'));
 await page.click(button);
 await page.waitForSelector('::-p-text(Fixture reply)',{timeout:8000});
 assert.equal(calls,2);assert.equal(savedUsers,0);
 console.log('Restored unanswered message -> inline 503 -> successful reply; no duplicate user saves.');
}finally{await browser.close();}
