import { defineConfig } from "@playwright/test";
export default defineConfig({testDir:"tests/browser",timeout:80000,workers:2,reporter:"list",use:{baseURL:process.env.AYANTRA_TEST_URL||"http://localhost:3000",launchOptions:{executablePath:process.env.CHROME_PATH||undefined}}});
