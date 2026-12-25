const fs = require('fs');
const { defineConfig } = require('@playwright/test');

const SANDBOX_CHROMIUM = process.env.PLAYWRIGHT_CHROME_PATH || '/opt/pw-browsers/chromium';
const sandboxChromiumExists = fs.existsSync(SANDBOX_CHROMIUM);

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: 'standalone-android.spec.js',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    headless: true,
    launchOptions: sandboxChromiumExists ? { executablePath: SANDBOX_CHROMIUM } : {},
  },
});
