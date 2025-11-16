import { Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

export class StepByStepScreenshotManager {
  private screenshotDir: string;
  private currentTestName: string = '';
  private currentSuiteName: string = '';
  private stepCounter: number = 1;
  
  constructor(screenshotDir: string = 'test-screenshots') {
    this.screenshotDir = screenshotDir;
    
    // Create screenshot directory if it doesn't exist
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
  }

  /**
   * Set current test context and reset step counter
   */
  setTestContext(suiteName: string, testName: string): void {
    this.currentSuiteName = suiteName;
    this.currentTestName = testName;
    this.stepCounter = 1;
  }

  /**
   * Capture screenshot with step number
   */
  async captureStep(
    page: Page,
    stepDescription: string,
    options: {
      fullPage?: boolean;
      waitForLoad?: boolean;
      scrollToElement?: string;
    } = {}
  ): Promise<string> {
    // Wait for page load if specified
    if (options.waitForLoad) {
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    // Scroll to element if specified
    if (options.scrollToElement) {
      try {
        await page.locator(options.scrollToElement).scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
      } catch (error) {
        console.warn(`Could not scroll to element: ${options.scrollToElement}`);
      }
    }

    const sanitizedSuite = this.sanitizeFileName(this.currentSuiteName);
    const sanitizedTest = this.sanitizeFileName(this.currentTestName);
    const sanitizedStep = this.sanitizeFileName(stepDescription);
    const stepNumber = this.stepCounter.toString().padStart(2, '0');
    
    const fileName = `${sanitizedSuite}-${sanitizedTest}-step-${stepNumber}-${sanitizedStep}.png`;
    const filePath = path.join(this.screenshotDir, fileName);
    
    try {
      await page.screenshot({
        path: filePath,
        fullPage: options.fullPage ?? true
      });
      
      console.log(`📸 Step ${this.stepCounter}: ${stepDescription} -> ${fileName}`);
      this.stepCounter++;
      return filePath;
    } catch (error) {
      console.error(`❌ Failed to capture step screenshot: ${stepDescription}:`, error);
      throw error;
    }
  }

  /**
   * Capture form filling process step by step
   */
  async captureFormFilling(
    page: Page,
    formFields: Array<{
      selector: string;
      value: string;
      description: string;
    }>
  ): Promise<string[]> {
    const screenshots: string[] = [];

    // Capture initial form state
    screenshots.push(await this.captureStep(page, 'form-initial-state', { waitForLoad: true }));

    // Fill each field and capture
    for (const field of formFields) {
      // Scroll to field
      await this.captureStep(page, `before-filling-${field.description}`, {
        scrollToElement: field.selector
      });

      // Fill the field
      await page.locator(field.selector).fill(field.value);
      await page.waitForTimeout(500);

      // Capture after filling
      screenshots.push(await this.captureStep(page, `after-filling-${field.description}`));
    }

    // Capture final form state
    screenshots.push(await this.captureStep(page, 'form-completed-state'));

    return screenshots;
  }

  /**
   * Capture navigation process
   */
  async captureNavigation(
    page: Page,
    fromDescription: string,
    toDescription: string,
    navigationAction: () => Promise<void>
  ): Promise<{ before: string; after: string }> {
    // Capture before navigation
    const beforePath = await this.captureStep(page, `before-navigation-from-${fromDescription}`, {
      waitForLoad: true
    });

    // Perform navigation
    await navigationAction();

    // Wait for page to load and capture after
    const afterPath = await this.captureStep(page, `after-navigation-to-${toDescription}`, {
      waitForLoad: true
    });

    return { before: beforePath, after: afterPath };
  }

  /**
   * Capture element interaction (click, hover, etc.)
   */
  async captureElementInteraction(
    page: Page,
    elementSelector: string,
    actionDescription: string,
    action: () => Promise<void>
  ): Promise<{ before: string; after: string }> {
    // Scroll to element and capture before
    const beforePath = await this.captureStep(page, `before-${actionDescription}`, {
      scrollToElement: elementSelector
    });

    // Perform action
    await action();
    await page.waitForTimeout(1000);

    // Capture after
    const afterPath = await this.captureStep(page, `after-${actionDescription}`);

    return { before: beforePath, after: afterPath };
  }

  /**
   * Capture page state at specific milestones
   */
  async captureMilestone(
    page: Page,
    milestoneDescription: string,
    additionalActions?: () => Promise<void>
  ): Promise<string> {
    if (additionalActions) {
      await additionalActions();
    }

    return await this.captureStep(page, `milestone-${milestoneDescription}`, {
      waitForLoad: true,
      fullPage: true
    });
  }

  /**
   * Capture error or success states
   */
  async captureResultState(
    page: Page,
    resultType: 'success' | 'error' | 'warning',
    description: string
  ): Promise<string> {
    return await this.captureStep(page, `${resultType}-${description}`, {
      waitForLoad: true
    });
  }

  /**
   * Reset step counter for new test
   */
  resetStepCounter(): void {
    this.stepCounter = 1;
  }

  /**
   * Get current step number
   */
  getCurrentStep(): number {
    return this.stepCounter;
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
        .filter(file => file.startsWith(prefix) && file.endsWith('.png'))
        .map(file => path.join(this.screenshotDir, file))
        .sort();
    } catch (error) {
      console.warn(`⚠️  Could not get current test screenshots:`, error);
      return [];
    }
  }
}
