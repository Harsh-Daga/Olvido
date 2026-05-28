import { chromium, type Browser, type Page } from "playwright";

import { log } from "./logger.js";

let browser: Browser | null = null;
let page: Page | null = null;

export async function startBrowser(): Promise<void> {
  if (browser) {
    return;
  }
  log.info("launching chromium");
  browser = await chromium.launch({
    headless: true,
    args: ["--disable-blink-features=AutomationControlled"],
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    locale: "en-US",
  });
  page = await context.newPage();
}

export async function stopBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
  }
  browser = null;
  page = null;
  log.info("browser stopped");
}

export async function goto(url: string): Promise<string> {
  if (!page) {
    await startBrowser();
  }
  const activePage = page;
  if (!activePage) {
    throw new Error("browser failed to start");
  }
  log.info({ url }, "goto");
  const response = await activePage.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  if (!response) {
    throw new Error(`navigation to ${url} produced no response`);
  }
  const status = response.status();
  if (status >= 400) {
    throw new Error(`navigation failed with HTTP ${status}`);
  }
  return activePage.url();
}
