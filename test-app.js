import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));

  try {
    console.log('Navigating to localhost:5173/crm...');
    await page.goto('http://localhost:5173/crm', { waitUntil: 'networkidle0' });
    
    // Check if the board rendered
    const title = await page.evaluate(() => document.body.innerText.includes('CRM & Leads Pipeline'));
    console.log(`CRM Title loaded: ${title ? 'OK' : 'FAILED'}`);
    
    const columnsLoaded = await page.evaluate(() => {
      const cols = document.querySelectorAll('div[class*="columnWrapper"]');
      return cols.length > 0;
    });
    console.log(`Kanban columns loaded: ${columnsLoaded ? 'OK' : 'FAILED'}`);

  } catch (error) {
    console.error('Test failed with error:', error);
  } finally {
    await browser.close();
  }
})();
