import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // Header Locators
  private readonly logo: Locator;
  private readonly homeLink: Locator;
  private readonly productsLink: Locator;
  private readonly cartLink: Locator;
  private readonly loginSignupLink: Locator;
  private readonly logoutLink: Locator;
  private readonly contactUsLink: Locator;
  
  // Main Content Locators
  private readonly featuresSlider: Locator;
  private readonly categoryMenu: Locator;
  private readonly recommendedItems: Locator;
  private readonly subscriptionEmail: Locator;
  private readonly subscriptionButton: Locator;
  
  // Product Locators
  private readonly addToCartButtons: Locator;
  private readonly viewProductButtons: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page, '/');
    
    // Header elements - use more specific selectors
    this.logo = this.page.locator('.logo img');
    this.homeLink = this.page.locator('a[href="/"]').first();
    this.productsLink = this.page.locator('a[href="/products"]');
    this.cartLink = this.page.locator('a[href="/view_cart"]').first(); // Use first() to avoid multiple elements
    this.loginSignupLink = this.page.locator('a[href="/login"]');
    this.logoutLink = this.page.locator('a[href="/logout"]');
    this.contactUsLink = this.page.locator('a[href="/contact_us"]');
    
    // Main content
    this.featuresSlider = this.page.locator('#slider-carousel');
    this.categoryMenu = this.page.locator('.left-sidebar .panel-group');
    this.recommendedItems = this.page.locator('.recommended_items');
    this.subscriptionEmail = this.page.locator('#susbscribe_email');
    this.subscriptionButton = this.page.locator('#subscribe');
    
    // Product elements
    this.addToCartButtons = this.page.locator('.add-to-cart');
    this.viewProductButtons = this.page.locator('a[href*="/product_details/"]');
    this.continueShoppingButton = this.page.locator('.btn-success');
    this.viewCartButton = this.page.locator('a[href="/view_cart"] u');
  }

  /**
   * Navigate to Products page
   */
  async navigateToProducts(): Promise<void> {
    await this.clickElement(this.productsLink);
  }

  /**
   * Navigate to Cart page with debugging
   */
  async navigateToCart(): Promise<void> {
    console.log('🛒 Attempting to navigate to cart...');
    
    try {
      // Check current URL first
      const currentUrl = this.page.url();
      console.log(`📍 Current URL before cart navigation: ${currentUrl}`);
      
      // Try multiple cart link selectors
      const cartSelectors = [
        'a[href="/view_cart"]',
        'a[href*="view_cart"]',
        '.cart >> a',
        'a:has-text("Cart")'
      ];
      
      let cartClicked = false;
      for (const selector of cartSelectors) {
        try {
          const cartElement = this.page.locator(selector).first();
          const isVisible = await cartElement.isVisible({ timeout: 2000 });
          
          if (isVisible) {
            console.log(`🛒 Found cart link with selector: ${selector}`);
            await cartElement.click();
            cartClicked = true;
            break;
          }
        } catch (e) {
          console.log(`⚠️  Cart selector ${selector} failed: ${e}`);
        }
      }
      
      if (!cartClicked) {
        console.log('🛒 Direct navigation to cart URL...');
        await this.page.goto('/view_cart');
      }
      
      // Wait for navigation
      await this.page.waitForTimeout(2000);
      const newUrl = this.page.url();
      console.log(`📍 URL after cart navigation: ${newUrl}`);
      
    } catch (error) {
      console.log(`❌ Cart navigation failed: ${error}`);
      throw error;
    }
  }

  /**
   * Navigate to Login/Signup page
   */
  async navigateToLoginSignup(): Promise<void> {
    await this.clickElement(this.loginSignupLink);
  }

  /**
   * Subscribe to newsletter
   */
  async subscribeToNewsletter(email: string): Promise<void> {
    await this.scrollIntoView(this.subscriptionEmail);
    await this.fillInput(this.subscriptionEmail, email);
    await this.clickElement(this.subscriptionButton);
  }

  /**
   * Add recommended product to cart
   */
  async addRecommendedProductToCart(productIndex: number = 0): Promise<void> {
    await this.scrollIntoView(this.recommendedItems);
    const addToCartBtn = this.addToCartButtons.nth(productIndex);
    await this.clickElement(addToCartBtn);
    
    // Handle modal if appears
    try {
      await this.clickElement(this.continueShoppingButton);
    } catch {
      // Modal didn't appear, continue
    }
  }

  /**
   * View product details
   */
  async viewProductDetails(productIndex: number = 0): Promise<void> {
    const viewProductBtn = this.viewProductButtons.nth(productIndex);
    await this.scrollIntoView(viewProductBtn);
    await this.clickElement(viewProductBtn);
  }

  /**
   * Select category from sidebar
   */
  async selectCategory(categoryName: string): Promise<void> {
    const categoryLink = this.page.locator(`a[href*="#${categoryName}"]`);
    await this.scrollIntoView(categoryLink);
    await this.clickElement(categoryLink);
  }

  /**
   * Verify home page is loaded
   */
  async verifyHomePageLoaded(): Promise<void> {
    await this.verifyElementVisible(this.logo);
    await this.verifyElementVisible(this.featuresSlider);
    await this.verifyElementVisible(this.categoryMenu);
  }

  /**
   * Check if user is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    return await this.isElementVisible(this.logoutLink);
  }

  /**
   * Get cart items count from header
   */
  async getCartItemsCount(): Promise<number> {
    try {
      const cartText = await this.getTextContent(this.cartLink);
      const match = cartText.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Navigate to cart from modal
   */
  async navigateToCartFromModal(): Promise<void> {
    await this.clickElement(this.viewCartButton);
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    if (await this.isLoggedIn()) {
      await this.clickElement(this.logoutLink);
    }
  }
}
