import { Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

export class ScreenshotManager {
  private screenshotDir: string;
  private currentTestName: string = '';
  private currentSuiteName: string = '';
  
  constructor(screenshotDir: string = 'test-screenshots') {
    this.screenshotDir = screenshotDir;
    
    // Create screenshot directory if it doesn't exist
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
  }

  /**
   * Set current test context for screenshot naming
   */
  setTestContext(suiteName: string, testName: string): void {
    this.currentSuiteName = suiteName;
    this.currentTestName = testName;
  }

  /**
   * Capture screenshot with meaningful name
   */
  async captureScreenshot(
    page: Page,
    stepName: string = 'step',
    options: {
      fullPage?: boolean;
      quality?: number;
      type?: 'png' | 'jpeg';
    } = {}
  ): Promise<string> {
    const sanitizedSuite = this.sanitizeFileName(this.currentSuiteName);
    const sanitizedTest = this.sanitizeFileName(this.currentTestName);
    const sanitizedStep = this.sanitizeFileName(stepName);
    const timestamp = new Date().toISOString().slice(11, 19).replace(/:/g, '-');
    
    const fileName = `${sanitizedSuite}-${sanitizedTest}-${sanitizedStep}-${timestamp}.png`;
    const filePath = path.join(this.screenshotDir, fileName);
    
    try {
      await page.screenshot({
        path: filePath,
        fullPage: options.fullPage ?? true,
        quality: options.quality,
        type: options.type ?? 'png'
      });
      
      console.log(`📸 Screenshot captured: ${stepName} -> ${fileName}`);
      return filePath;
    } catch (error) {
      console.error(`❌ Failed to capture screenshot for ${stepName}:`, error);
      throw error;
    }
  }

  /**
   * Capture screenshot of specific element
   */
  async captureElementScreenshot(
    page: Page,
    selector: string,
    stepName: string = 'element'
  ): Promise<string> {
    const element = page.locator(selector).first();
    
    const sanitizedSuite = this.sanitizeFileName(this.currentSuiteName);
    const sanitizedTest = this.sanitizeFileName(this.currentTestName);
    const sanitizedStep = this.sanitizeFileName(stepName);
    const timestamp = new Date().toISOString().slice(11, 19).replace(/:/g, '-');
    
    const fileName = `${sanitizedSuite}-${sanitizedTest}-${sanitizedStep}-${timestamp}.png`;
    const filePath = path.join(this.screenshotDir, fileName);
    
    try {
      await element.screenshot({ path: filePath });
      console.log(`📸 Element screenshot captured: ${stepName} -> ${fileName}`);
      return filePath;
    } catch (error) {
      console.error(`❌ Failed to capture element screenshot for ${stepName}:`, error);
      throw error;
    }
  }

  /**
   * Capture screenshot before and after an action
   */
  async captureBeforeAfter(
    page: Page,
    actionName: string,
    action: () => Promise<void>
  ): Promise<{ before: string; after: string }> {
    const beforePath = await this.captureScreenshot(page, `before-${actionName}`);
    
    await action();
    await page.waitForTimeout(1000); // Brief wait for UI to settle
    
    const afterPath = await this.captureScreenshot(page, `after-${actionName}`);
    
    return { before: beforePath, after: afterPath };
  }

  /**
   * Capture key moments during test execution
   */
  async captureKeyMoments(page: Page): Promise<string[]> {
    const screenshots: string[] = [];
    
    try {
      // Capture current page state
      const currentUrl = page.url();
      let stepName = 'current-state';
      
      if (currentUrl.includes('login')) stepName = 'login-page';
      else if (currentUrl.includes('signup')) stepName = 'signup-page';
      else if (currentUrl.includes('products')) stepName = 'products-page';
      else if (currentUrl.includes('cart')) stepName = 'cart-page';
      else if (currentUrl === '/') stepName = 'homepage';
      
      const screenshot = await this.captureScreenshot(page, stepName);
      screenshots.push(screenshot);
      
      return screenshots;
    } catch (error) {
      console.warn(`⚠️  Could not capture key moments:`, error);
      return screenshots;
    }
  }

  /**
   * Clean up old screenshots (keep only recent ones)
   */
  cleanupOldScreenshots(keepDays: number = 7): void {
    try {
      const files = fs.readdirSync(this.screenshotDir);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - keepDays);
      
      let deletedCount = 0;
      
      files.forEach(file => {
        const filePath = path.join(this.screenshotDir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtime < cutoffDate) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      });
      
      if (deletedCount > 0) {
        console.log(`🧹 Cleaned up ${deletedCount} old screenshots`);
      }
    } catch (error) {
      console.warn(`⚠️  Could not cleanup old screenshots:`, error);
    }
  }

  /**
   * Get all screenshots for current test
   */
  getCurrentTestScreenshots(): string[] {
    try {
      const sanitizedSuite = this.sanitizeFileName(this.currentSuiteName);
      const sanitizedTest = this.sanitizeFileName(this.currentTestName);
      const prefix = `${sanitizedSuite}-${sanitizedTest}`;
      
      const files = fs.readdirSync(this.screenshotDir);
      return files
        .filter(file => file.startsWith(prefix))
        .map(file => path.join(this.screenshotDir, file))
        .sort();
    } catch (error) {
      console.warn(`⚠️  Could not get current test screenshots:`, error);
      return [];
    }
  }

  /**
   * Sanitize filename to remove invalid characters
   */
  private sanitizeFileName(name: string): string {
    return name
      .replace(/[^a-z0-9\s-]/gi, '') // Remove special chars except spaces and hyphens
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .toLowerCase()
      .slice(0, 50); // Limit length
  }

  /**
   * Get screenshot directory path
   */
  getScreenshotDir(): string {
    return path.resolve(this.screenshotDir);
  }
}
