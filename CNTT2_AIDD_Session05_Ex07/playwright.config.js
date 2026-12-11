import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  reporter: [['list'], ['json', {outputFile: 'evidence/test-results.json'}]],
  use: {
    baseURL: 'http://localhost:5190',
    channel: 'chrome',
    viewport: {width: 1100, height: 900},
    locale: 'vi-VN',
    timezoneId: 'Asia/Bangkok',
  },
});
