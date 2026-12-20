import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  testIgnore: 'desktop.spec.ts', // the desktop build's own run: playwright.desktop.config.ts
  outputDir: 'test-results',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5174',
    browserName: 'chromium',
    viewport: { width: 1920, height: 1080 },
    // Use the real GPU: headless Chromium otherwise falls back to SwiftShader (~6 fps with Pixi).
    launchOptions: { args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] },
  },
  webServer: [
    {
      command: 'npx vite --port 5174 --strictPort',
      url: 'http://localhost:5174',
      reuseExistingServer: false,
    },
    // With the kits staged in content/upcoming/, for the specs that play them (quartet.spec.ts).
    {
      command: 'npx vite --port 5175 --strictPort',
      url: 'http://localhost:5175',
      reuseExistingServer: false,
      env: { VITE_UPCOMING: '1' },
    },
  ],
});
