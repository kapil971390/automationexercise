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
  }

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
    
    await this.scrollIntoView(this.locators.subscription.emailInput());
    await this.fillInput(this.locators.subscription.emailInput(), email);
    await this.clickElement(this.locators.subscription.subscribeButton());
    
    // Wait for subscription confirmation
    await this.page.waitForTimeout(2000);
    console.log('✅ Newsletter subscription completed');
  }

  /**
   * VERIFICATION ACTIONS
   */
  async verifyHomePageLoaded(): Promise<void> {
    console.log('🏠 Verifying home page is loaded...');
    
    await this.waitForElement(this.locators.header.logo());
    await this.waitForElement(this.locators.content.featuresSlider());
    
    console.log('✅ Home page loaded successfully');
  }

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
}
