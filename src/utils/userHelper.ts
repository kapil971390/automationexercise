import { Page } from '@playwright/test';
import { HomePage, SignupLoginPage, SignupFormPage } from '@pages/index';
import { TestData } from '@data/testData';

export class UserHelper {
  private page: Page;
  
  // Static user for all tests - registers once, then reuses
  private static registeredUser: any = null;
  private static registrationCompleted = false;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Ensures user is registered and logged in for all tests
   * First call: registers new user
   * Subsequent calls: login with existing user
   */
  async ensureLoggedIn(): Promise<{ user: any, homePage: HomePage, isLoggedIn: boolean }> {
    const homePage = new HomePage(this.page);
    const signupLoginPage = new SignupLoginPage(this.page);

    // If no user is registered yet, register one
    if (!UserHelper.registeredUser) {
      const result = await this.registerNewUser();
      UserHelper.registeredUser = result.user;
      UserHelper.registrationCompleted = true;
      return result;
    }

    // User already exists, just login
    try {
      await homePage.goto();
      await homePage.verifyHomePageLoaded();
      
      // Check if already logged in
      const isCurrentlyLoggedIn = await homePage.isLoggedIn();
      if (isCurrentlyLoggedIn) {
        console.log(`✅ Already logged in with: ${UserHelper.registeredUser.email}`);
        return {
          user: UserHelper.registeredUser,
          homePage,
          isLoggedIn: true
        };
      }

      // Need to login
      await homePage.clickLoginSignup();
      await signupLoginPage.verifyLoginPageLoaded();
      await signupLoginPage.login(UserHelper.registeredUser.email, UserHelper.registeredUser.password);
      
      await homePage.goto();
      const isLoggedIn = await homePage.isLoggedIn();
      
      console.log(`✅ Logged in with existing user: ${UserHelper.registeredUser.email}`);
      
      return {
        user: UserHelper.registeredUser,
        homePage,
        isLoggedIn
      };

    } catch (error) {
      console.error('❌ Login failed:', error);
      return {
        user: UserHelper.registeredUser,
        homePage,
        isLoggedIn: false
      };
    }
  }

  /**
   * Register a new user (called only once per test run)
   */
  private async registerNewUser(): Promise<{
    user: any,
    homePage: HomePage,
    isLoggedIn: boolean
  }> {
    const homePage = new HomePage(this.page);
    const signupLoginPage = new SignupLoginPage(this.page);
    const signupFormPage = new SignupFormPage(this.page);

    // Generate new user for this test session
    const newUser = TestData.generateNewUser();

    try {
      console.log(`🔄 Registering new user: ${newUser.email}`);
      
      await homePage.goto();
      await homePage.verifyHomePageLoaded();
      
      await homePage.navigateToLoginSignup();
      await signupLoginPage.verifyLoginPageLoaded();
      
      await signupLoginPage.signup(newUser.name, newUser.email);
      
      const currentUrl = await this.page.url();
      
      if (currentUrl.includes('/signup')) {
        // New user - complete registration
        await signupFormPage.verifySignupFormPageLoaded();
        
        await signupFormPage.completeSignup({
          gender: 'Mr',
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          dateOfBirth: newUser.dateOfBirth,
          newsletter: true,
          offers: false,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          company: newUser.company,
          address: newUser.address1,
          address2: newUser.address2,
          country: newUser.country,
          state: newUser.state,
          city: newUser.city,
          zipcode: newUser.zipcode,
          mobileNumber: newUser.mobileNumber
        });
        
        await signupFormPage.verifyAccountCreated();
        await signupFormPage.continueAfterAccountCreation();
        
        console.log(`✅ New user registered and logged in: ${newUser.email}`);
        
      } else {
        // Try to login if signup failed
        await signupLoginPage.login(newUser.email, newUser.password);
        console.log(`✅ Logged in with user: ${newUser.email}`);
      }
      
      await homePage.goto();
      const isLoggedIn = await homePage.isLoggedIn();
      
      return {
        user: newUser,
        homePage,
        isLoggedIn
      };
      
    } catch (error) {
      console.error('❌ User registration failed:', error);
      throw error;
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    const homePage = new HomePage(this.page);
    await homePage.logout();
    console.log('✅ User logged out');
  }

  /**
   * Get the registered user details
   */
  static getRegisteredUser(): any {
    return UserHelper.registeredUser;
  }

  /**
   * Reset user state (for testing purposes)
   */
  static resetUser(): void {
    UserHelper.registeredUser = null;
    UserHelper.registrationCompleted = false;
    console.log('🔄 User state reset');
  }
}
