// Network-isolated browser regression: no accounts, emails or hosted data are changed.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.UNIT_PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.UNIT_LANDING_URL || 'http://localhost:3026';
const browser=await chromium.launch({executablePath:process.env.UNIT_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
 for (const role of ['artist','label','invite']) {
  const context=await browser.newContext(); const page=await context.newPage();
  const user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'qa@unit.invalid',created_at:new Date().toISOString(),app_metadata:{},user_metadata:role==='invite'?{pending_invite_token:'unit-qa-invite'}:{}};
  let loginBody;
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url()); if(url.origin===origin) return route.continue();
   let body={};
   if(url.pathname.endsWith('/token')) {loginBody=route.request().postDataJSON(); body={access_token:'qa.mock.token',refresh_token:'qa-refresh',token_type:'bearer',expires_in:3600,user};}
   else if(url.pathname.endsWith('/user')) body=user;
   else if(url.pathname.includes('/memberships')) body=role==='label'?{org_id:'qa-org',role:'owner',organizations:{name:'QA'}}:null;
   else if(url.pathname.includes('/rest/')) body=[];
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
  });
  await page.goto(origin);
  // Deliberately choose the opposite role: existing membership controls routing.
  await page.getByRole('button',{name:role==='label'?'Артист':'Лейбл',exact:true}).click();
  await page.getByLabel('Почта',{exact:true}).fill('qa@unit.invalid');
  await page.getByLabel('Пароль',{exact:true}).fill('qa-test-only');
  await page.getByRole('button',{name:'Войти',exact:true}).click();
  const destination=role==='label'?'/label/roster':role==='invite'?'/invite/unit-qa-invite':'/dashboard';
  await page.waitForURL(url=>url.pathname===destination);
  assert.equal(loginBody.email,'qa@unit.invalid');
  await context.close();
 }
 const context=await browser.newContext(); const page=await context.newPage(); let recovery;
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()); if(url.origin===origin) return route.continue();
  if(url.pathname.endsWith('/recover')) {recovery={url,body:route.request().postDataJSON()}; return route.fulfill({status:200,contentType:'application/json',body:'{}'});}
  return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'invalid_grant',error_description:'Invalid login credentials'})});
 });
 await page.goto(origin); await page.getByLabel('Почта',{exact:true}).fill('qa@unit.invalid'); await page.getByLabel('Пароль',{exact:true}).fill('qa-test-only'); await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('alert').getByText('Неверная почта или пароль').waitFor();
 await page.getByRole('button',{name:'Забыли пароль?',exact:true}).click();
 await page.getByRole('status').getByText('Проверьте почту — отправили ссылку для сброса пароля.').waitFor();
 assert.equal(recovery.body.email,'qa@unit.invalid'); assert.ok(recovery.url.searchParams.get('redirect_to').endsWith('/reset-password'));
 await context.close();
 console.log('PASS mocked Auth: artist/label membership routing independent of selected role, pending invitation, invalid credentials and recovery request. No real sign-in or email delivery asserted.');
} finally {await browser.close();}
