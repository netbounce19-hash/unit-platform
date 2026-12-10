import assert from 'node:assert/strict';
const { chromium } = await import(process.env.UNIT_PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.UNIT_LANDING_URL || 'http://localhost:3026';
const browser = await chromium.launch({executablePath:process.env.UNIT_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto(origin); await page.evaluate(()=>document.fonts.ready);
 const names=['Что такое UNIT','Тестовый доступ','Условия и тарифы','О нас'];
 for (const name of names) {
  const trigger=page.getByRole('navigation',{name:'О платформе UNIT'}).getByRole('button',{name,exact:true});
  await trigger.focus(); await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog'); await dialog.waitFor();
  assert.ok(await dialog.getByRole('heading').innerText());
  for(let i=0;i<5;i++) {await page.keyboard.press('Tab'); assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)));}
  await page.keyboard.press('Escape'); assert.equal(await dialog.isVisible(),false);
  assert.ok(await trigger.evaluate(el=>el===document.activeElement));
 }
 await page.getByRole('button',{name:'Условия и тарифы',exact:true}).click();
 assert.ok(await page.getByRole('dialog').getByText('Публичные тарифы и коммерческие условия пока не опубликованы.').isVisible());
 await page.mouse.click(5,5); assert.equal(await page.getByRole('dialog').isVisible(),false);
 await page.getByRole('button',{name:'Тестовый доступ',exact:true}).click();
 await page.getByRole('link',{name:'Лист ожидания доступен внизу страницы'}).click();
 assert.ok(await page.locator('#waitlist-telegram').evaluate(el=>el===document.activeElement));
 await page.setViewportSize({width:390,height:1100}); await page.goto(origin);
 await page.getByRole('button',{name:'Меню'}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Что такое UNIT',exact:true}).click();
 assert.ok(await page.getByRole('dialog').getByRole('heading',{name:'Что такое UNIT?'}).isVisible());
 await page.getByRole('button',{name:'Закрыть',exact:true}).click();
 assert.ok(await page.getByRole('button',{name:'Меню'}).evaluate(el=>el===document.activeElement));
 console.log('PASS information panels: approved copy, keyboard activation, focus containment/return, Escape, backdrop close, waitlist focus and mobile menu');
} finally { await browser.close(); }
