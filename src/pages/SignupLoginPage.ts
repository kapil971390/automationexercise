import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignupLoginPage extends BasePage {

  // ============================================
  // LOCATORS SECTION  
  // ============================================
  
  private readonly locators = {
    // Login Section Locators
    login: {
      section: () => this.page.locator('.login-form'),
      title: () => this.page.locator('h2:has-text("Login to your account")'),
      emailInput: () => this.page.locator('input[data-qa="login-email"]'),
      passwordInput: () => this.page.locator('input[data-qa="login-password"]'),
      loginButton: () => this.page.locator('button[data-qa="login-button"]'),
      errorMessage: () => this.page.locator('.login-form p:has-text("incorrect")'),
    },
    
    // Signup Section Locators
    signup: {
      section: () => this.page.locator('.signup-form'),
      title: () => this.page.locator('h2:has-text("New User Signup")'),
      nameInput: () => this.page.locator('input[data-qa="signup-name"]'),
      emailInput: () => this.page.locator('input[data-qa="signup-email"]'),
      signupButton: () => this.page.locator('button[data-qa="signup-button"]'),
      errorMessage: () => this.page.locator('.signup-form p:has-text("exist")'),
    },
    
    // Page Elements Locators
    page: {
      pageTitle: () => this.page.locator('.title.text-center'),
      divider: () => this.page.locator('.divider'),
    }
  };

  constructor(page: Page) {
    super(page, '/login');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * VERIFICATION ACTIONS
   */
  async verifyLoginPageLoaded(): Promise<void> {
    console.log('👤 Verifying login page is loaded...');
    
    await this.waitForElement(this.locators.login.section());
    await this.waitForElement(this.locators.signup.section());
    
    console.log('✅ Login page loaded successfully');
  }

  /**
   * LOGIN ACTIONS
   */
  async login(email: string, password: string): Promise<void> {
    console.log(`🔐 Logging in with email: ${email}`);
    
    await this.fillInput(this.locators.login.emailInput(), email);
    await this.fillInput(this.locators.login.passwordInput(), password);
    await this.clickElement(this.locators.login.loginButton());
    
    // Wait for navigation after login
    await this.page.waitForTimeout(2000);
    console.log('✅ Login form submitted');
  }

  async verifyLoginSuccessful(): Promise<void> {
    // Check if we're redirected away from login page
    await this.page.waitForURL(url => !url.toString().includes('/login'), { timeout: 10000 });
    console.log('✅ Login successful - redirected from login page');
  }

  async getLoginErrorMessage(): Promise<string> {
    try {
      return await this.getTextContent(this.locators.login.errorMessage());
    } catch {
      return '';
    }
  }

  /**
   * SIGNUP ACTIONS  
   */
  async signup(name: string, email: string): Promise<void> {
    console.log(`📝 Starting signup with name: ${name}, email: ${email}`);
    
    await this.fillInput(this.locators.signup.nameInput(), name);
    await this.fillInput(this.locators.signup.emailInput(), email);
    await this.clickElement(this.locators.signup.signupButton());
    
    // Wait for navigation to signup form
    await this.page.waitForTimeout(2000);
    console.log('✅ Signup form submitted');
  }

  async startSignup(name: string, email: string): Promise<void> {
    console.log(`🆕 Starting new user signup...`);
    await this.signup(name, email);
  }

  async verifySignupRedirect(): Promise<void> {
    // Check if we're redirected to signup form page
    await this.page.waitForURL(url => url.toString().includes('/signup'), { timeout: 10000 });
    console.log('✅ Successfully redirected to signup form');
  }

  async getSignupErrorMessage(): Promise<string> {
    try {
      return await this.getTextContent(this.locators.signup.errorMessage());
    } catch {
      return '';
    }
  }

  /**
   * FORM VALIDATION ACTIONS
   */
  async verifyLoginFormVisible(): Promise<void> {
    console.log('👁️  Verifying login form is visible...');
    
    await this.verifyElementVisible(this.locators.login.section());
    await this.verifyElementVisible(this.locators.login.emailInput());
    await this.verifyElementVisible(this.locators.login.passwordInput());
    await this.verifyElementVisible(this.locators.login.loginButton());
    
    console.log('✅ Login form verification completed');
  }

  async verifySignupFormVisible(): Promise<void> {
    console.log('👁️  Verifying signup form is visible...');
    
    await this.verifyElementVisible(this.locators.signup.section());
    await this.verifyElementVisible(this.locators.signup.nameInput());
    await this.verifyElementVisible(this.locators.signup.emailInput());
    await this.verifyElementVisible(this.locators.signup.signupButton());
    
    console.log('✅ Signup form verification completed');
  }

  /**
   * INPUT VALIDATION ACTIONS
   */
  async verifyLoginFieldsEnabled(): Promise<void> {
    const emailEnabled = await this.isElementEnabled(this.locators.login.emailInput());
    const passwordEnabled = await this.isElementEnabled(this.locators.login.passwordInput());
    const buttonEnabled = await this.isElementEnabled(this.locators.login.loginButton());
    
    if (!emailEnabled || !passwordEnabled || !buttonEnabled) {
      throw new Error('Login form fields are not properly enabled');
    }
    
    console.log('✅ All login fields are enabled');
  }

  async verifySignupFieldsEnabled(): Promise<void> {
    const nameEnabled = await this.isElementEnabled(this.locators.signup.nameInput());
    const emailEnabled = await this.isElementEnabled(this.locators.signup.emailInput());
    const buttonEnabled = await this.isElementEnabled(this.locators.signup.signupButton());
    
    if (!nameEnabled || !emailEnabled || !buttonEnabled) {
      throw new Error('Signup form fields are not properly enabled');
    }
    
    console.log('✅ All signup fields are enabled');
  }

  /**
   * UTILITY ACTIONS
   */
  async clearLoginForm(): Promise<void> {
    console.log('🧹 Clearing login form...');
    
    await this.locators.login.emailInput().clear();
    await this.locators.login.passwordInput().clear();
    
    console.log('✅ Login form cleared');
  }

  async clearSignupForm(): Promise<void> {
    console.log('🧹 Clearing signup form...');
    
    await this.locators.signup.nameInput().clear();
    await this.locators.signup.emailInput().clear();
    
    console.log('✅ Signup form cleared');
  }

  async getPageTitle(): Promise<string> {
    return await this.getTextContent(this.locators.page.pageTitle());
  }

  /**
   * ERROR CHECKING ACTIONS
   */
  async isLoginErrorDisplayed(): Promise<boolean> {
    try {
      return await this.locators.login.errorMessage().isVisible({ timeout: 3000 });
    } catch {
      return false;
    }
  }

  async isSignupErrorDisplayed(): Promise<boolean> {
    try {
      return await this.locators.signup.errorMessage().isVisible({ timeout: 3000 });
    } catch {
      return false;
    }
  }

  async verifyLoginError(expectedText: string): Promise<void> {
    const errorMessage = await this.getLoginErrorMessage();
    if (!errorMessage.toLowerCase().includes(expectedText.toLowerCase())) {
      throw new Error(`Expected login error to contain "${expectedText}", but got "${errorMessage}"`);
    }
    console.log(`✅ Login error verified: ${errorMessage}`);
  }

  async verifySignupError(expectedText: string): Promise<void> {
    const errorMessage = await this.getSignupErrorMessage();
    if (!errorMessage.toLowerCase().includes(expectedText.toLowerCase())) {
      throw new Error(`Expected signup error to contain "${expectedText}", but got "${errorMessage}"`);
    }
    console.log(`✅ Signup error verified: ${errorMessage}`);
  }

  /**
   * ERROR HANDLING ACTIONS
   */
  async handleLoginError(): Promise<string> {
    const errorMessage = await this.getLoginErrorMessage();
    if (errorMessage) {
      console.log(`⚠️  Login error: ${errorMessage}`);
      return errorMessage;
    }
    return '';
  }

  async handleSignupError(): Promise<string> {
    const errorMessage = await this.getSignupErrorMessage();
    if (errorMessage) {
      console.log(`⚠️  Signup error: ${errorMessage}`);
      return errorMessage;
    }
    return '';
  }

  /**
   * QUICK LOGIN/SIGNUP ACTIONS
   */
  async quickLogin(credentials: { email: string; password: string }): Promise<void> {
    console.log('⚡ Performing quick login...');
    
    await this.verifyLoginPageLoaded();
    await this.login(credentials.email, credentials.password);
    await this.verifyLoginSuccessful();
    
    console.log('✅ Quick login completed successfully');
  }

  async quickSignup(userInfo: { name: string; email: string }): Promise<void> {
    console.log('⚡ Performing quick signup...');
    
    await this.verifyLoginPageLoaded();
    await this.signup(userInfo.name, userInfo.email);
    await this.verifySignupRedirect();
    
    console.log('✅ Quick signup completed successfully');
  }
}
