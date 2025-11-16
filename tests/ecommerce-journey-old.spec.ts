import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductsPage } from '../src/pages/ProductsPage';
import { ProductDetailPage } from '../src/pages/ProductDetailPage';
import { CartPage } from '../src/pages/CartPage';
import { TestData } from '../src/data/testData';
import { UserHelper } from '../src/utils/userHelper';

test.describe('Complete E-Commerce User Journey Tests', () => {
  let userHelper: UserHelper;
  let user: any;
  let homePage: any;
  
  test.beforeEach(async ({ page }) => {
    userHelper = new UserHelper(page);
    // Ensure user is logged in for each test
    const result = await userHelper.ensureLoggedIn();
    user = result.user;
    homePage = result.homePage;
    expect(result.isLoggedIn).toBeTruthy();
    console.log(`✅ Test setup complete - User: ${user.email}`);
  });
  
  test('User Registration and Login Flow', async ({ page }) => {
    // User is already logged in from beforeEach
    console.log(`✅ User registered and logged in successfully: ${user.email}`);
  });

  test('Product Search with Logged User', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    
    // Now perform product search
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    
    const searchTerm = TestData.searchTerms[0];
    await productsPage.searchProducts(searchTerm);
    
    // Verify search results
    const productCount = await productsPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
    
    console.log(`✅ Product search completed for user ${user.email}: Found ${productCount} products for "${searchTerm}"`);
  });

  test('Add Products to Cart (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    
    // Go to products and add to cart
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    
    // Add first product to cart
    await productsPage.addProductToCart(0);
    await productsPage.verifyProductAddedModal();
    await productsPage.goToCart();
    
    // Verify cart
    await cartPage.verifyCartPageLoaded();
    const cartItemsCount = await cartPage.getCartItemsCount();
    expect(cartItemsCount).toBeGreaterThan(0);
    
    console.log(`✅ Product added to cart successfully for user ${user.email}. Cart has ${cartItemsCount} items`);
  });

  test('Product Detail View and Review (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    const productDetailPage = new ProductDetailPage(page);
    
    // Navigate to products and view details
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    await productsPage.viewProductDetails(0);
    await productDetailPage.verifyProductDetailsPageLoaded();
    
    // Get product information
    const productName = await productDetailPage.getProductName();
    const isInStock = await productDetailPage.isProductInStock();
    
    console.log(`Product: ${productName}, In Stock: ${isInStock}`);
    
    // Add to cart if in stock
    if (isInStock) {
      await productDetailPage.addToCart(2);
      await productDetailPage.verifyAddToCartModal();
    }
    
    // Write a review
    await productDetailPage.writeReview({
      name: TestData.reviewData.name,
      email: TestData.reviewData.email,
      review: TestData.reviewData.review
    });
    
    await productDetailPage.verifyReviewSubmitted();
    
    console.log(`✅ Product review submitted successfully for user ${user.email}!`);
  });

  test('Cart Management Operations (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    
    // Add multiple products to cart
    await homePage.navigateToProducts();
    await productsPage.addMultipleProductsToCart([0, 1]);
    
    // Go to cart
    await homePage.navigateToCart();
    await cartPage.verifyCartPageLoaded();
    
    // Get initial cart state
    const initialItems = await cartPage.getCartItemsCount();
    console.log(`Initial cart items: ${initialItems}`);
    
    // Update quantity if items exist
    if (initialItems > 0) {
      await cartPage.updateProductQuantity(0, 3);
      
      const updatedQuantity = await cartPage.getProductQuantity(0);
      expect(updatedQuantity).toBe(3);
      console.log('✅ Product quantity updated successfully');
    }
    
    // Verify checkout button is enabled
    await cartPage.verifyCheckoutButtonEnabled();
    
    console.log(`✅ Cart management operations completed for user ${user.email}!`);
  });

  test('Newsletter Subscription (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    
    // Subscribe to newsletter with unique email
    const newsletterEmail = `newsletter_${Date.now()}@automation.test`;
    await homePage.subscribeToNewsletter(newsletterEmail);
    
    await page.waitForTimeout(2000);
    
    console.log(`✅ Newsletter subscription completed for user ${user.email} with email: ${newsletterEmail}`);
  });

  test('Category Filtering (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    
    // Test category filtering
    const category = TestData.categories.women;
    if (category.subcategories.length > 0) {
      await productsPage.filterByCategory('Women', category.subcategories[0]);
      await page.waitForTimeout(3000);
      
      const filteredProductCount = await productsPage.getProductCount();
      console.log(`Filtered products count: ${filteredProductCount}`);
    }
    
    console.log(`✅ Category filtering test completed for user ${user.email}`);
  });

  test('Complete Purchase Journey (Logged User)', async ({ page }) => {
    // User already logged in from beforeEach
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    
    // Complete shopping flow
    await homePage.navigateToProducts();
    await productsPage.verifyProductsPageLoaded();
    
    // Add products to cart
    await productsPage.addProductToCart(0);
    await productsPage.continueShopping();
    
    await page.waitForTimeout(1000); // Small delay between additions
    
    await productsPage.addProductToCart(1);
    await productsPage.goToCart();
    
    // Verify cart and proceed to checkout
    await cartPage.verifyCartPageLoaded();
    const cartTotal = await cartPage.getTotalAmount();
    const cartItemsCount = await cartPage.getCartItemsCount();
    
    // Verify checkout button
    await cartPage.verifyCheckoutButtonEnabled();
    
    // Take screenshot for portfolio
    await page.screenshot({ 
      path: `test-results/complete-purchase-${Date.now()}.png`, 
      fullPage: true 
    });
    
    console.log(`✅ Complete purchase journey completed for user ${user.email}. Cart items: ${cartItemsCount}, Total: ${cartTotal}`);
  });

});
