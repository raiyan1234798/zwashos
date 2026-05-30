import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  try {
    console.log('Navigating to localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    console.log('Page loaded successfully.');

    // 1. Check title / basic render
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Check if Sidebar rendered
    const sidebarLogo = await page.evaluate(() => {
      const el = document.querySelector('aside');
      return el ? el.innerText.includes('Zwash OS') : false;
    });
    console.log(`Sidebar loaded: ${sidebarLogo ? 'OK' : 'FAILED'}`);

    // 2. Check Dashboard widgets
    const dashboardTitle = await page.evaluate(() => {
      return document.body.innerText.includes('Executive Overview');
    });
    console.log(`Dashboard widgets loaded: ${dashboardTitle ? 'OK' : 'FAILED'}`);

    // 3. Test Command Palette (CMD+K)
    console.log('Testing Command Palette (CMD+K)...');
    await page.keyboard.down('Meta');
    await page.keyboard.press('k');
    await page.keyboard.up('Meta');
    
    // Wait for palette to appear
    await new Promise(r => setTimeout(r, 500));
    
    const paletteVisible = await page.evaluate(() => {
      const input = document.querySelector('input[placeholder="Type a command or search..."]');
      return input !== null;
    });
    console.log(`Command Palette opened: ${paletteVisible ? 'OK' : 'FAILED'}`);
    
    if (paletteVisible) {
      // Type something
      await page.keyboard.type('Clients');
      await new Promise(r => setTimeout(r, 500));
      
      // Select the item
      await page.keyboard.press('Escape'); // close it
      console.log('Command Palette closed successfully.');
    }

    // 4. Test Navigation to Clients page
    console.log('Testing navigation to Clients page...');
    const clientLink = await page.$('a[href="/clients"]');
    if (clientLink) {
      await clientLink.click();
      await new Promise(r => setTimeout(r, 1000));
      const clientsPageContent = await page.evaluate(() => document.body.innerText.includes('Clients'));
      console.log(`Navigation to Clients page: ${clientsPageContent ? 'OK' : 'FAILED'}`);
    } else {
      console.log('Could not find Clients link in sidebar.');
    }

  } catch (error) {
    console.error('Test failed with error:', error);
  } finally {
    await browser.close();
  }
})();
