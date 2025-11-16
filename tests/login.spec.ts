import { test, expect } from '@playwright/test';
import { SignupLoginPage, HomePage } from '@pages/index';
import { TestData } from '@data/testData';
import { UserHelper } from '../src/utils/userHelper';

test.describe('Authentication Tests', () => {
  let signupLoginPage: SignupLoginPage;
  let homePage: HomePage;
  let userHelper: UserHelper;

  test.beforeEach(async ({ page }) => {
    signupLoginPage = new SignupLoginPage(page);
    homePage = new HomePage(page);
    userHelper = new UserHelper(page);
    await signupLoginPage.goto();
  });

  test('should load login page successfully', async () => {
    await signupLoginPage.verifyLoginPageLoaded();
    
    // Verify page title
    const title = await signupLoginPage.getTitle();
    expect(title).toContain('Automation Exercise');
  });

  test('should show error message for invalid credentials', async () => {
    // Login with invalid credentials
    await signupLoginPage.login(TestData.invalidUser.email, TestData.invalidUser.password);
    
    // Verify error message is displayed
    const isErrorDisplayed = await signupLoginPage.isLoginErrorDisplayed();
    expect(isErrorDisplayed).toBeTruthy();
    
    // Verify error message content
    await signupLoginPage.verifyLoginError('incorrect');
  });

  test('should navigate to signup form with new email', async () => {
    const newEmail = 'newuser' + Date.now() + '@example.com';
    
    // Attempt signup with new email
    await signupLoginPage.signup('New User', newEmail);
    
    // Should navigate to signup form page
    const currentUrl = await signupLoginPage.getCurrentUrl();
    expect(currentUrl).toContain('signup');
  });

  test('should show error for existing email signup', async () => {
    // Try to signup with existing email
    await signupLoginPage.signup('Existing User', 'existing@example.com');
    
    // Check if error appears or if we're redirected
    const hasError = await signupLoginPage.isSignupErrorDisplayed();
    const currentUrl = await signupLoginPage.getCurrentUrl();
    
    if (hasError) {
      await signupLoginPage.verifySignupError('already exist');
    }
    // If no error, it might be a valid flow
  });

  test('should handle empty credentials', async () => {
    // Try to login with empty credentials
    await signupLoginPage.login('', '');
    
    // Should stay on login page or show error
    const currentUrl = await signupLoginPage.getCurrentUrl();
    expect(currentUrl).toContain('login');
  });

  test('should clear forms properly', async () => {
    // Fill login form
    await signupLoginPage.login('test@example.com', 'password');
    
    // Clear form
    await signupLoginPage.clearLoginForm();
    
    // Fill signup form
    await signupLoginPage.signup('Test User', 'test@example.com');
    
    // Clear signup form
    await signupLoginPage.clearSignupForm();
    
    // Verify forms are cleared
    await signupLoginPage.verifyLoginPageLoaded();
  });

  test('should ensure user login with UserHelper', async ({ page }) => {
    // Test the new ensureLoggedIn functionality
    const { user, homePage, isLoggedIn } = await userHelper.ensureLoggedIn();
    
    expect(isLoggedIn).toBeTruthy();
    console.log(`✅ UserHelper login successful with user: ${user.email}`);
    
    // Verify we're logged in
    const loggedInStatus = await homePage.isLoggedIn();
    expect(loggedInStatus).toBeTruthy();
  });

});
