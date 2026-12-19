import { defineConfig } from '@playwright/test';

// The desktop build's smoke test (e2e/desktop.spec.ts). It launches Electron itself, so there is
// no web server; run `npm run desktop:build` first (`npm run e2e:desktop` does).
export default defineConfig({
  testDir: 'e2e',
  testMatch: 'desktop.spec.ts',
  outputDir: 'test-results/desktop',
  reporter: 'list',
});
