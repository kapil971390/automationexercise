import { Page, Locator, expect } from '@playwright/test';
import { ScreenshotManager } from '../utils/screenshotManager';
import { StepByStepScreenshotManager } from '../utils/stepByStepScreenshotManager';

export abstract class BasePage {
  protected page: Page;
  protected baseUrl: string;
  protected screenshotManager: ScreenshotManager;
  protected stepScreenshotManager: StepByStepScreenshotManager;

  constructor(page: Page, baseUrl: string = '') {
    this.page = page;
    this.baseUrl = baseUrl;
    this.screenshotManager = new ScreenshotManager();
    this.stepScreenshotManager = new StepByStepScreenshotManager();
  }

  /**
   * Navigate to the page
   */
  async goto(): Promise<void> {
    if (this.baseUrl) {
      await this.page.goto(this.baseUrl);
    }
  }

  /**
   * Get the page title
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Screenshot Management
   */
  async captureScreenshot(stepName: string = 'step'): Promise<string> {
    return await this.screenshotManager.captureScreenshot(this.page, stepName);
  }

  async captureBeforeAfter(actionName: string, action: () => Promise<void>): Promise<{ before: string; after: string }> {
    return await this.screenshotManager.captureBeforeAfter(this.page, actionName, action);
  }

  async captureKeyMoments(): Promise<string[]> {
    return await this.screenshotManager.captureKeyMoments(this.page);
  }

  setScreenshotContext(suiteName: string, testName: string): void {
    this.screenshotManager.setTestContext(suiteName, testName);
    this.stepScreenshotManager.setTestContext(suiteName, testName);
  }

  /**
   * Step-by-Step Screenshot Management
   */
  async captureStep(stepDescription: string, options?: {
    fullPage?: boolean;
    waitForLoad?: boolean;
    scrollToElement?: string;
  }): Promise<string> {
    return await this.stepScreenshotManager.captureStep(this.page, stepDescription, options);
  }

  async captureFormFilling(formFields: Array<{
    selector: string;
    value: string;
    description: string;
  }>): Promise<string[]> {
    return await this.stepScreenshotManager.captureFormFilling(this.page, formFields);
  }

  async captureNavigation(
    fromDescription: string,
    toDescription: string,
    navigationAction: () => Promise<void>
  ): Promise<{ before: string; after: string }> {
    return await this.stepScreenshotManager.captureNavigation(this.page, fromDescription, toDescription, navigationAction);
  }

  async captureElementInteraction(
    elementSelector: string,
    actionDescription: string,
    action: () => Promise<void>
  ): Promise<{ before: string; after: string }> {
    return await this.stepScreenshotManager.captureElementInteraction(this.page, elementSelector, actionDescription, action);
  }

  async captureMilestone(milestoneDescription: string, additionalActions?: () => Promise<void>): Promise<string> {
    return await this.stepScreenshotManager.captureMilestone(this.page, milestoneDescription, additionalActions);
  }

  async captureResultState(resultType: 'success' | 'error' | 'warning', description: string): Promise<string> {
    return await this.stepScreenshotManager.captureResultState(this.page, resultType, description);
  }

  /**
   * Get the current URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Wait for an element to be visible
   */
  async waitForElement(locator: Locator, timeout: number = 30000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for an element to be hidden
   */
  async waitForElementToBeHidden(locator: Locator, timeout: number = 30000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Click on an element with wait
   */
  async clickElement(locator: Locator): Promise<void> {
    await this.waitForElement(locator);
    await locator.click();
  }

  /**
   * Fill input field with text
   */
  async fillInput(locator: Locator, text: string): Promise<void> {
    await this.waitForElement(locator);
    await locator.clear();
    await locator.fill(text);
  }

  /**
   * Get text content from element
   */
  async getTextContent(locator: Locator): Promise<string> {
    await this.waitForElement(locator);
    const text = await locator.textContent();
    return text || '';
  }

  /**
   * Check if element is visible
   */
  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if element is enabled
   */
  async isElementEnabled(locator: Locator): Promise<boolean> {
    await this.waitForElement(locator);
    return await locator.isEnabled();
  }

  /**
   * Take a screenshot
   */
  async takeScreenshot(name?: string): Promise<Buffer> {
    return await this.page.screenshot({ 
      fullPage: true,
      path: name ? `screenshots/${name}.png` : undefined
    });
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Wait for page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    try {
      await this.page.waitForLoadState('networkidle', { timeout: 10000 });
    } catch {
      // Fallback to domcontentloaded if networkidle fails
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  /**
   * Verify element text
   */
  async verifyElementText(locator: Locator, expectedText: string): Promise<void> {
    await expect(locator).toContainText(expectedText);
  }

  /**
   * Verify element is visible
   */
  async verifyElementVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  /**
   * Verify element is hidden
   */
  async verifyElementHidden(locator: Locator): Promise<void> {
    await expect(locator).toBeHidden();
  }
}
