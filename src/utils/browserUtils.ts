import { Browser, BrowserContext, Page } from '@playwright/test';

export class BrowserUtils {
  /**
   * Create a new browser context with custom settings
   */
  static async createContext(browser: Browser, options?: {
    viewport?: { width: number; height: number };
    locale?: string;
    timezone?: string;
    permissions?: string[];
  }): Promise<BrowserContext> {
    const defaultOptions = {
      viewport: { width: 1920, height: 1080 },
      locale: 'en-US',
      timezone: 'UTC'
    };

    const contextOptions = { ...defaultOptions, ...options };

    return await browser.newContext(contextOptions);
  }

  /**
   * Take full page screenshot
   */
  static async takeFullPageScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({
      path: `test-results/screenshots/${name}_${Date.now()}.png`,
      fullPage: true
    });
  }

  /**
   * Clear browser storage (cookies, localStorage, sessionStorage)
   */
  static async clearStorage(page: Page): Promise<void> {
    await page.context().clearCookies();
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
  }

  /**
   * Set localStorage item
   */
  static async setLocalStorage(page: Page, key: string, value: string): Promise<void> {
    await page.evaluate(({ key, value }) => {
      window.localStorage.setItem(key, value);
    }, { key, value });
  }

  /**
   * Get localStorage item
   */
  static async getLocalStorage(page: Page, key: string): Promise<string | null> {
    return await page.evaluate((key) => {
      return window.localStorage.getItem(key);
    }, key);
  }

  /**
   * Set cookie
   */
  static async setCookie(page: Page, name: string, value: string, options?: {
    domain?: string;
    path?: string;
    expires?: number;
  }): Promise<void> {
    await page.context().addCookies([{
      name,
      value,
      domain: options?.domain || 'localhost',
      path: options?.path || '/',
      expires: options?.expires
    }]);
  }

  /**
   * Wait for network to be idle
   */
  static async waitForNetworkIdle(page: Page, timeout: number = 30000): Promise<void> {
    await page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Simulate slow network
   */
  static async simulateSlowNetwork(context: BrowserContext): Promise<void> {
    await context.route('**/*', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 100)); // Add 100ms delay
      await route.continue();
    });
  }

  /**
   * Mock API response
   */
  static async mockAPIResponse(page: Page, url: string, response: any): Promise<void> {
    await page.route(url, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  /**
   * Get all console messages
   */
  static getConsoleMessages(page: Page): Promise<string[]> {
    const messages: string[] = [];
    page.on('console', (message) => {
      messages.push(message.text());
    });
    return Promise.resolve(messages);
  }

  /**
   * Handle alerts
   */
  static async handleAlert(page: Page, accept: boolean = true, promptText?: string): Promise<void> {
    page.on('dialog', async (dialog) => {
      if (dialog.type() === 'prompt' && promptText) {
        await dialog.accept(promptText);
      } else if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
  }
}
