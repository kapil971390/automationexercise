import { Page } from '@playwright/test';
import { SignupLoginPage, HomePage } from '@pages/index';

export class SharedUserHelper {
  private static testUser: {
    email: string;
    password: string;
    name: string;
  } | null = null;

  /**
   * Get test user credentials from environment or file
   */
  static getTestUser() {
    if (!this.testUser) {
      // Try to get from environment first
      if (process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD) {
        this.testUser = {
          email: process.env.TEST_USER_EMAIL,
          password: process.env.TEST_USER_PASSWORD,
          name: process.env.TEST_USER_NAME || 'Test User'
        };
      } else {
        // Try to load from file as backup
        try {
          const fs = require('fs');
          const userData = JSON.parse(fs.readFileSync('./test-results/test-user-credentials.json', 'utf8'));
          this.testUser = {
            email: userData.email,
            password: userData.password,
            name: userData.name
          };
        } catch {
          throw new Error('❌ No test user credentials found. Please run tests with global setup.');
        }
      }
    }
    return this.testUser;
  }

  /**
   * Login with the shared test user account
   */
  static async loginWithTestUser(page: Page): Promise<void> {
    const testUser = this.getTestUser();
    
    console.log(`🔐 Logging in with test user: ${testUser.email}`);
    
    const signupLoginPage = new SignupLoginPage(page);
    const homePage = new HomePage(page);

    // Navigate to login page
    await signupLoginPage.goto();
    await signupLoginPage.verifyLoginPageLoaded();

    // Perform login
    await signupLoginPage.login(testUser.email, testUser.password);

    // Verify login was successful
    const isLoggedIn = await homePage.isLoggedIn();
    if (!isLoggedIn) {
      throw new Error(`❌ Login failed for user: ${testUser.email}`);
    }

    console.log('✅ Successfully logged in with test user');
  }

  /**
   * Check if user is already logged in on current page
   */
  static async isUserLoggedIn(page: Page): Promise<boolean> {
    const homePage = new HomePage(page);
    return await homePage.isLoggedIn();
  }

  /**
   * Logout current user
   */
  static async logoutUser(page: Page): Promise<void> {
    const homePage = new HomePage(page);
    await homePage.logout();
    console.log('🚪 User logged out');
  }

  /**
   * Ensure user is logged in before test execution
   */
  static async ensureLoggedIn(page: Page): Promise<void> {
    const isLoggedIn = await this.isUserLoggedIn(page);
    
    if (!isLoggedIn) {
      await this.loginWithTestUser(page);
    } else {
      console.log('ℹ️  User already logged in, proceeding with test');
    }
  }
}
