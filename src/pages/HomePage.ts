import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {

  // ============================================
  // LOCATORS SECTION
  // ============================================
  
  // Header Navigation Locators
  private readonly locators = {
    header: {
      logo: () => this.page.locator('.logo img'),
      homeLink: () => this.page.locator('a[href="/"]').first(),
      productsLink: () => this.page.locator('a[href="/products"]'),
      cartLink: () => this.page.locator('a[href="/view_cart"]').first(),
      loginSignupLink: () => this.page.locator('a[href="/login"]'),
      logoutLink: () => this.page.locator('a[href="/logout"]'),
      contactUsLink: () => this.page.locator('a[href="/contact_us"]'),
    },
    
    // Main Content Locators
    content: {
      featuresSlider: () => this.page.locator('#slider-carousel'),
      categoryMenu: () => this.page.locator('.left-sidebar .panel-group'),
      recommendedItems: () => this.page.locator('.recommended_items'),
    },
    
    // Subscription Section Locators
    subscription: {
      emailInput: () => this.page.locator('#susbscribe_email'),
      subscribeButton: () => this.page.locator('#subscribe'),
    },
    
    // Product Interaction Locators
    products: {
      addToCartButtons: () => this.page.locator('.add-to-cart'),
      viewProductButtons: () => this.page.locator('a[href*="/product_details/"]'),
      continueShoppingButton: () => this.page.locator('.btn-success'),
      viewCartButton: () => this.page.locator('a[href="/view_cart"] u'),
    }
  };

  constructor(page: Page) {
    super(page, '/');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * NAVIGATION ACTIONS
   */
  async navigateToProducts(): Promise<void> {
    console.log('🔗 Navigating to Products page...');
    await this.clickElement(this.locators.header.productsLink());
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToLoginSignup(): Promise<void> {
    console.log('👤 Navigating to Login/Signup page...');
    await this.clickElement(this.locators.header.loginSignupLink());
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToCart(): Promise<void> {
    console.log('🛒 Navigating to cart...');
    
    try {
      // Simple cart navigation
      const cartLink = this.page.locator('a[href="/view_cart"]').first();
      await cartLink.click();
      
      // Wait for page to load
      await this.page.waitForLoadState('networkidle');
      console.log('✅ Successfully navigated to cart');
      
    } catch (error) {
      console.log('🛒 Using direct navigation to cart...');
      await this.page.goto('/view_cart');
      await this.page.waitForLoadState('networkidle');
    }
  }

  async navigateToContactUs(): Promise<void> {
    console.log('📞 Navigating to Contact Us page...');
    await this.clickElement(this.locators.header.contactUsLink());
  }

  /**
   * AUTHENTICATION ACTIONS
   */
  async clickLoginSignup(): Promise<void> {
    console.log('👤 Clicking Login/Signup link...');
    await this.clickElement(this.locators.header.loginSignupLink());
  }

  async logout(): Promise<void> {
    console.log('🚪 Logging out user...');
    await this.clickElement(this.locators.header.logoutLink());
  }

  /**
   * VALIDATION ACTIONS
   */
  async verifyHomePageLoaded(): Promise<void> {
    console.log('🏠 Verifying home page is loaded...');
    await this.verifyElementVisible(this.locators.header.logo());
    await this.verifyElementVisible(this.locators.header.loginSignupLink());
    console.log('✅ Home page loaded successfully');
  }

  async isLoggedIn(): Promise<boolean> {
    try {
      const logoutLinkVisible = await this.locators.header.logoutLink().isVisible({ timeout: 3000 });
      const loginLinkVisible = await this.locators.header.loginSignupLink().isVisible({ timeout: 1000 });
      return logoutLinkVisible && !loginLinkVisible;
    } catch {
      return false;
    }
  }

  /**
   * PRODUCT ACTIONS
   */
  async addRecommendedProductToCart(productIndex: number = 0): Promise<void> {
    console.log(`🛒 Adding recommended product ${productIndex} to cart...`);
    
    const recommendedProduct = this.locators.products.addToCartButtons().nth(productIndex);
    await this.scrollIntoView(recommendedProduct);
    await this.clickElement(recommendedProduct);
    
    // Handle modal if it appears
    try {
      await this.locators.products.continueShoppingButton().waitFor({ state: 'visible', timeout: 3000 });
      await this.clickElement(this.locators.products.continueShoppingButton());
      console.log('✅ Modal closed, continued shopping');
    } catch {
      // Modal didn't appear, continue
      console.log('ℹ️  No modal appeared after adding to cart');
    }
  }

  async viewProductDetails(productIndex: number = 0): Promise<void> {
    console.log(`👁️  Viewing product details for product ${productIndex}...`);
    
    const viewProductBtn = this.locators.products.viewProductButtons().nth(productIndex);
    await this.scrollIntoView(viewProductBtn);
    await this.clickElement(viewProductBtn);
  }

  async selectCategory(categoryName: string): Promise<void> {
    console.log(`📂 Selecting category: ${categoryName}`);
    
    const categoryLink = this.page.locator(`a[href*="#${categoryName}"]`);
    await this.scrollIntoView(categoryLink);
    await this.clickElement(categoryLink);
  }

  /**
   * SUBSCRIPTION ACTIONS
   */
  async subscribeToNewsletter(email: string): Promise<void> {
    console.log(`📧 Subscribing to newsletter with email: ${email}`);
    
    try {
      // Scroll to subscription section
      const subscriptionSection = this.page.locator('.subscription');
      await subscriptionSection.scrollIntoViewIfNeeded();
      
      // Fill email input
      await this.fillInput(this.locators.subscription.emailInput(), email);
      
      // Click subscribe button
      await this.clickElement(this.locators.subscription.subscribeButton());
      
      // Wait for confirmation
      await this.page.waitForTimeout(1000);
      console.log('✅ Newsletter subscription completed');
      
    } catch (error) {
      console.log(`❌ Newsletter subscription failed: ${error}`);
      throw error;
    }
  }

  /**
   * UTILITY ACTIONS
   */
  async getCartItemsCount(): Promise<number> {
    try {
      const cartText = await this.getTextContent(this.locators.header.cartLink());
      const match = cartText.match(/\((\d+)\)/);
      return match ? parseInt(match[1]) : 0;
    } catch {
      return 0;
    }
  }

  async checkElementVisibility(elementType: 'logo' | 'slider' | 'categories'): Promise<boolean> {
    const elementMap = {
      logo: this.locators.header.logo(),
      slider: this.locators.content.featuresSlider(),
      categories: this.locators.content.categoryMenu()
    };
    
    try {
      return await elementMap[elementType].isVisible({ timeout: 3000 });
    } catch {
      return false;
    }
  }

  async takePageScreenshot(filename: string): Promise<void> {
    console.log(`📸 Taking screenshot: ${filename}`);
    await this.page.screenshot({ 
      path: `screenshots/${filename}.png`, 
      fullPage: true 
    });
    console.log(`✅ Screenshot saved as ${filename}.png`);
  }
}
