import { Page, expect } from '@playwright/test';

export class TestHelpers {
  /**
   * Wait for element and get text content
   */
  static async getElementText(page: Page, selector: string): Promise<string> {
    const element = page.locator(selector);
    await element.waitFor({ state: 'visible' });
    return await element.textContent() || '';
  }

  /**
   * Generate random string
   */
  static generateRandomString(length: number = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Generate random email
   */
  static generateRandomEmail(): string {
    const randomString = this.generateRandomString(8);
    return `test${randomString}@example.com`;
  }

  /**
   * Generate random phone number
   */
  static generateRandomPhoneNumber(): string {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const firstPart = Math.floor(Math.random() * 900) + 100;
    const secondPart = Math.floor(Math.random() * 9000) + 1000;
    return `${areaCode}-${firstPart}-${secondPart}`;
  }

  /**
   * Wait for specific time
   */
  static async wait(milliseconds: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, milliseconds));
  }

  /**
   * Get current timestamp
   */
  static getCurrentTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Format date to string
   */
  static formatDate(date: Date, format: string = 'YYYY-MM-DD'): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day);
  }

  /**
   * Retry function with exponential backoff
   */
  static async retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxRetries - 1) {
          throw error;
        }
        const delay = baseDelay * Math.pow(2, attempt);
        await this.wait(delay);
      }
    }
    throw new Error('Max retries exceeded');
  }

  /**
   * Scroll to element
   */
  static async scrollToElement(page: Page, selector: string): Promise<void> {
    const element = page.locator(selector);
    await element.scrollIntoViewIfNeeded();
  }

  /**
   * Take element screenshot
   */
  static async takeElementScreenshot(page: Page, selector: string, name: string): Promise<void> {
    const element = page.locator(selector);
    await element.screenshot({
      path: `test-results/screenshots/element_${name}_${Date.now()}.png`
    });
  }

  /**
   * Verify element contains text
   */
  static async verifyElementText(page: Page, selector: string, expectedText: string): Promise<void> {
    const element = page.locator(selector);
    await expect(element).toContainText(expectedText);
  }

  /**
   * Verify element attribute
   */
  static async verifyElementAttribute(
    page: Page, 
    selector: string, 
    attribute: string, 
    expectedValue: string
  ): Promise<void> {
    const element = page.locator(selector);
    await expect(element).toHaveAttribute(attribute, expectedValue);
  }

  /**
   * Get all elements text content
   */
  static async getAllElementsText(page: Page, selector: string): Promise<string[]> {
    const elements = page.locator(selector);
    const count = await elements.count();
    const texts: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const text = await elements.nth(i).textContent();
      texts.push(text || '');
    }
    
    return texts;
  }

  /**
   * Upload file
   */
  static async uploadFile(page: Page, inputSelector: string, filePath: string): Promise<void> {
    const input = page.locator(inputSelector);
    await input.setInputFiles(filePath);
  }

  /**
   * Download file
   */
  static async downloadFile(page: Page, triggerSelector: string): Promise<string> {
    const downloadPromise = page.waitForEvent('download');
    await page.locator(triggerSelector).click();
    const download = await downloadPromise;
    const path = await download.path();
    return path || '';
  }
}
