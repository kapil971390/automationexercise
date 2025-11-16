import { test, expect } from '@playwright/test';
import { HomePage } from '@pages/HomePage';

test.describe('Homepage Tests with Step-by-Step Screenshots', () => {
  
  test('should complete full user journey with step-by-step screenshots', async ({ page }) => {
    const homePage = new HomePage(page);
    
    // Set context for screenshots
    homePage.setScreenshotContext('Homepage Tests', 'Full User Journey');
    
    console.log('🚀 Starting full user journey with step-by-step screenshots...');
    
    // Step 1: Initial page load
    console.log('📍 Step 1: Loading homepage...');
    await homePage.goto();
    await homePage.captureStep('homepage-initial-load', { waitForLoad: true });
    
    // Step 2: Verify page elements are visible
    console.log('📍 Step 2: Verifying page elements...');
    await homePage.verifyHomePageLoaded();
    await homePage.captureStep('homepage-elements-verified');
    
    // Step 3: Navigate to products
    console.log('📍 Step 3: Navigating to products page...');
    await homePage.captureNavigation('homepage', 'products-page', async () => {
      await homePage.navigateToProducts();
    });
    
    // Step 4: Go back to homepage
    console.log('📍 Step 4: Going back to homepage...');
    await homePage.captureNavigation('products-page', 'homepage', async () => {
      await homePage.goto();
    });
    
    // Step 5: Navigate to login/signup
    console.log('📍 Step 5: Opening login/signup page...');
    await homePage.captureNavigation('homepage', 'login-signup-page', async () => {
      await homePage.navigateToLoginSignup();
    });
    
    // Step 6: Go back and test subscription
    console.log('📍 Step 6: Testing newsletter subscription...');
    await homePage.goto();
    await homePage.captureStep('homepage-before-subscription', { waitForLoad: true });
    
    // Step 7: Scroll to subscription section
    console.log('📍 Step 7: Scrolling to subscription section...');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    await homePage.captureStep('subscription-section-visible', { scrollToElement: '#susbscribe_email' });
    
    // Step 8: Fill and submit subscription form
    console.log('📍 Step 8: Filling subscription form...');
    await homePage.captureFormFilling([
      {
        selector: '#susbscribe_email',
        value: 'test@example.com',
        description: 'subscription-email'
      }
    ]);
    
    // Step 9: Submit subscription
    console.log('📍 Step 9: Submitting subscription...');
    await homePage.captureElementInteraction('#subscribe', 'subscription-submit', async () => {
      await page.locator('#subscribe').click();
    });
    
    // Step 10: Capture final result
    await homePage.captureResultState('success', 'subscription-completed');
    
    console.log('✅ Full user journey completed with step-by-step screenshots');
  });

  test('should test cart functionality with detailed steps', async ({ page }) => {
    const homePage = new HomePage(page);
    
    homePage.setScreenshotContext('Homepage Tests', 'Cart Journey');
    
    console.log('🛒 Starting cart functionality test...');
    
    // Step 1: Load homepage
    console.log('📍 Step 1: Loading homepage for cart test...');
    await homePage.goto();
    await homePage.captureStep('homepage-for-cart', { waitForLoad: true });
    
    // Step 2: Navigate to products first
    console.log('📍 Step 2: Going to products to add items...');
    await homePage.captureNavigation('homepage', 'products-page', async () => {
      await homePage.navigateToProducts();
    });
    
    // Step 3: Capture products page loaded
    await homePage.captureStep('products-page-loaded-for-cart', { waitForLoad: true });
    
    // Step 4: Add first product to cart
    console.log('📍 Step 4: Adding first product to cart...');
    await homePage.captureElementInteraction('.productinfo [data-product-id="1"]', 'add-first-product', async () => {
      const firstProduct = page.locator('.productinfo').first();
      await firstProduct.locator('[data-product-id="1"]').click();
      await page.waitForTimeout(2000);
    });
    
    // Step 5: Continue shopping
    console.log('📍 Step 5: Continuing shopping...');
    await homePage.captureElementInteraction('.btn-success:has-text("Continue Shopping")', 'continue-shopping', async () => {
      await page.locator('.btn-success:has-text("Continue Shopping")').click();
      await page.waitForTimeout(1000);
    });
    
    // Step 6: Add second product
    console.log('📍 Step 6: Adding second product...');
    await homePage.captureElementInteraction('.productinfo [data-product-id="2"]', 'add-second-product', async () => {
      const secondProduct = page.locator('.productinfo').nth(1);
      await secondProduct.locator('[data-product-id="2"]').click();
      await page.waitForTimeout(2000);
    });
    
    // Step 7: View cart
    console.log('📍 Step 7: Viewing cart with products...');
    await homePage.captureNavigation('products-page', 'cart-page', async () => {
      await page.locator('a[href="/view_cart"]:has-text("View Cart")').click();
    });
    
    // Step 8: Capture final cart state
    await homePage.captureResultState('success', 'cart-with-products');
    
    console.log('✅ Cart functionality test completed');
  });

  test('should test login flow with step-by-step captures', async ({ page }) => {
    const homePage = new HomePage(page);
    
    homePage.setScreenshotContext('Homepage Tests', 'Login Journey');
    
    console.log('👤 Starting login flow test...');
    
    // Step 1: Load homepage
    console.log('📍 Step 1: Loading homepage for login...');
    await homePage.goto();
    await homePage.captureStep('homepage-before-login', { waitForLoad: true });
    
    // Step 2: Navigate to login page
    console.log('📍 Step 2: Clicking login/signup link...');
    await homePage.captureNavigation('homepage', 'login-signup-page', async () => {
      await page.locator('a[href="/login"]').click();
    });
    
    // Step 3: Capture login page loaded
    await homePage.captureStep('login-signup-page-loaded', { waitForLoad: true });
    
    // Step 4: Fill login form step by step
    console.log('📍 Step 4: Filling login form...');
    await homePage.captureFormFilling([
      {
        selector: '[data-qa="login-email"]',
        value: 'test@example.com',
        description: 'login-email'
      },
      {
        selector: '[data-qa="login-password"]',
        value: 'password123',
        description: 'login-password'
      }
    ]);
    
    // Step 5: Submit login (will fail but we capture the attempt)
    console.log('📍 Step 5: Attempting login...');
    await homePage.captureElementInteraction('[data-qa="login-button"]', 'login-submit', async () => {
      await page.locator('[data-qa="login-button"]').click();
      await page.waitForTimeout(2000);
    });
    
    // Step 6: Fill signup form instead
    console.log('📍 Step 6: Filling signup form...');
    await homePage.captureFormFilling([
      {
        selector: '[data-qa="signup-name"]',
        value: 'Test User',
        description: 'signup-name'
      },
      {
        selector: '[data-qa="signup-email"]',
        value: 'newuser@example.com',
        description: 'signup-email'
      }
    ]);
    
    // Step 7: Submit signup form
    console.log('📍 Step 7: Submitting signup...');
    await homePage.captureElementInteraction('[data-qa="signup-button"]', 'signup-submit', async () => {
      await page.locator('[data-qa="signup-button"]').click();
      await page.waitForTimeout(2000);
    });
    
    // Step 8: Capture final result
    await homePage.captureResultState('success', 'signup-attempted');
    
    console.log('✅ Login flow test completed');
  });
});
