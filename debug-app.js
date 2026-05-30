import puppeteer from 'puppeteer';
import fs from 'fs';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));
  page.on('requestfailed', request => console.log('BROWSER REQUEST FAILED:', request.url(), request.failure().errorText));

  try {
    console.log('Navigating to localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    
    await page.screenshot({ path: '/Users/rayan/.gemini/antigravity-ide/brain/aabcab44-b25f-408b-a67f-073f1c534e47/screenshot.png' });
    
    const html = await page.content();
    fs.writeFileSync('/Users/rayan/.gemini/antigravity-ide/brain/aabcab44-b25f-408b-a67f-073f1c534e47/page.html', html);
    
    console.log('Snapshot saved.');

  } catch (error) {
    console.error('Test failed with error:', error);
  } finally {
    await browser.close();
  }
})();
