import { chromium } from 'playwright-core';

(async () => {
  try {
    const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const connectionInfo = await page.evaluate(() => {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return {
        type: conn?.type,
        effectiveType: conn?.effectiveType,
        saveData: conn?.saveData,
        rtt: conn?.rtt,
        downlink: conn?.downlink
      };
    });
    console.log(JSON.stringify(connectionInfo, null, 2));
    await browser.close();
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
