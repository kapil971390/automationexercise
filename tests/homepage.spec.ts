import { test, expect } from '@playwright/test';
import { HomePage, ProductsPage, CartPage } from '@pages/index';
import { TestData } from '@data/testData';

test.describe('Homepage Tests', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.goto();
  });

  test('should load homepage successfully', async () => {
    await homePage.verifyHomePageLoaded();
    
    // Verify page title
    const title = await homePage.getTitle();
    expect(title).toContain('Automation Exercise');
  });

  test('should navigate to products page', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    
    const currentUrl = await homePage.getCurrentUrl();
    expect(currentUrl).toContain('products');
  });

  test('should navigate to login/signup page', async () => {
    await homePage.navigateToLoginSignup();
    
    const currentUrl = await homePage.getCurrentUrl();
    expect(currentUrl).toContain('login');
  });

  test('should navigate to cart page', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    await homePage.navigateToCart();
    await cartPage.verifyCartPageLoaded();
    
    const currentUrl = await homePage.getCurrentUrl();
    expect(currentUrl).toContain('cart');
  });

  test('should subscribe to newsletter', async ({ page }) => {
    const testEmail = TestData.newsletterEmails[0];
    
    await homePage.subscribeToNewsletter(testEmail);
    
    // Wait for any response/animation
    await page.waitForTimeout(2000);
    
    // In a real test, you'd verify success message
    console.log(`Newsletter subscription attempted with: ${testEmail}`);
  });

  test('should add recommended product to cart', async ({ page }) => {
    const cartPage = new CartPage(page);
    
    // Add recommended product to cart
    await homePage.addRecommendedProductToCart(0);
    
    // Navigate to cart to verify
    await homePage.navigateToCart();
    await cartPage.verifyCartPageLoaded();
    
    // Verify cart has items
    const cartItemsCount = await cartPage.getCartItemsCount();
    expect(cartItemsCount).toBeGreaterThanOrEqual(1);
  });

  test('should view product details', async ({ page }) => {
    await homePage.viewProductDetails(0);
    
    // Verify navigation to product details page
    const currentUrl = await homePage.getCurrentUrl();
    expect(currentUrl).toContain('product_details');
  });

  test('should check user login status', async () => {
    const isLoggedIn = await homePage.isLoggedIn();
    
    // For fresh session, user should not be logged in
    expect(isLoggedIn).toBeFalsy();
    
    console.log(`User login status: ${isLoggedIn ? 'Logged in' : 'Not logged in'}`);
  });

  test('should take screenshot for portfolio', async () => {
    await homePage.verifyHomePageLoaded();
    
    // Take full page screenshot for portfolio
    await homePage.takeScreenshot('homepage-portfolio');
    
    console.log('Homepage screenshot captured for portfolio');
  });

});
