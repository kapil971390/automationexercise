import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignupLoginPage extends BasePage {
  // Login section
  private readonly loginEmailInput: Locator;
  private readonly loginPasswordInput: Locator;
  private readonly loginButton: Locator;
  private readonly loginFormTitle: Locator;
  
  // Signup section
  private readonly signupNameInput: Locator;
  private readonly signupEmailInput: Locator;
  private readonly signupButton: Locator;
  private readonly signupFormTitle: Locator;
  
  // Error messages
  private readonly loginErrorMessage: Locator;
  private readonly signupErrorMessage: Locator;
  
  // Success indicators
  private readonly loginSuccessIndicator: Locator;

  constructor(page: Page) {
    super(page, '/login');
    
    // Login section
    this.loginFormTitle = this.page.locator('.login-form h2');
    this.loginEmailInput = this.page.locator('[data-qa="login-email"]');
    this.loginPasswordInput = this.page.locator('[data-qa="login-password"]');
    this.loginButton = this.page.locator('[data-qa="login-button"]');
    
    // Signup section
    this.signupFormTitle = this.page.locator('.signup-form h2');
    this.signupNameInput = this.page.locator('[data-qa="signup-name"]');
    this.signupEmailInput = this.page.locator('[data-qa="signup-email"]');
    this.signupButton = this.page.locator('[data-qa="signup-button"]');
    
    // Error messages
    this.loginErrorMessage = this.page.locator('.login-form p');
    this.signupErrorMessage = this.page.locator('.signup-form p');
    
    // Success
    this.loginSuccessIndicator = this.page.locator('a[href="/logout"]');
  }

  /**
   * Perform login with credentials
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillInput(this.loginEmailInput, email);
    await this.fillInput(this.loginPasswordInput, password);
    await this.clickElement(this.loginButton);
    await this.waitForPageLoad();
  }

  /**
   * Perform signup (first step)
   */
  async signup(name: string, email: string): Promise<void> {
    await this.fillInput(this.signupNameInput, name);
    await this.fillInput(this.signupEmailInput, email);
    await this.clickElement(this.signupButton);
    await this.waitForPageLoad();
  }

  /**
   * Get login error message
   */
  async getLoginErrorMessage(): Promise<string> {
    try {
      await this.waitForElement(this.loginErrorMessage, 3000);
      return await this.getTextContent(this.loginErrorMessage);
    } catch {
      return '';
    }
  }

  /**
   * Get signup error message
   */
  async getSignupErrorMessage(): Promise<string> {
    try {
      await this.waitForElement(this.signupErrorMessage, 3000);
      return await this.getTextContent(this.signupErrorMessage);
    } catch {
      return '';
    }
  }

  /**
   * Verify login page is loaded
   */
  async verifyLoginPageLoaded(): Promise<void> {
    await this.verifyElementVisible(this.loginFormTitle);
    await this.verifyElementVisible(this.signupFormTitle);
    await this.verifyElementText(this.loginFormTitle, 'Login to your account');
    await this.verifyElementText(this.signupFormTitle, 'New User Signup!');
  }

  /**
   * Check if login error is displayed
   */
  async isLoginErrorDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.loginErrorMessage);
  }

  /**
   * Check if signup error is displayed
   */
  async isSignupErrorDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.signupErrorMessage);
  }

  /**
   * Verify successful login (user redirected)
   */
  async verifySuccessfulLogin(): Promise<void> {
    // Check if logout link appears (indicates successful login)
    await this.verifyElementVisible(this.loginSuccessIndicator);
  }

  /**
   * Verify login error for invalid credentials
   */
  async verifyLoginError(expectedErrorText: string = 'incorrect'): Promise<void> {
    const errorMessage = await this.getLoginErrorMessage();
    expect(errorMessage.toLowerCase()).toContain(expectedErrorText.toLowerCase());
  }

  /**
   * Verify signup error (email already exists)
   */
  async verifySignupError(expectedErrorText: string = 'already exist'): Promise<void> {
    const errorMessage = await this.getSignupErrorMessage();
    expect(errorMessage.toLowerCase()).toContain(expectedErrorText.toLowerCase());
  }

  /**
   * Check if user is on signup page (after clicking signup with new email)
   */
  async isOnSignupFormPage(): Promise<boolean> {
    try {
      // After successful signup initiation, user goes to account info page
      const currentUrl = await this.getCurrentUrl();
      return currentUrl.includes('/signup');
    } catch {
      return false;
    }
  }

  /**
   * Clear login form
   */
  async clearLoginForm(): Promise<void> {
    await this.loginEmailInput.clear();
    await this.loginPasswordInput.clear();
  }

  /**
   * Clear signup form
   */
  async clearSignupForm(): Promise<void> {
    await this.signupNameInput.clear();
    await this.signupEmailInput.clear();
  }
}
