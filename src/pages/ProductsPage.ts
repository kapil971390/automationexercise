import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {

  // ============================================
  // LOCATORS SECTION
  // ============================================
  
  private readonly locators = {
    // Page Header Locators
    header: {
      pageTitle: () => this.page.locator('.title.text-center'),
      searchBox: () => this.page.locator('#search_product'),
      searchButton: () => this.page.locator('#submit_search'),
    },
    
    // Filter Section Locators
    filters: {
      brandsFilter: () => this.page.locator('.brands_products'),
      categoryFilter: () => this.page.locator('.category-products'),
    },
    
    // Products Grid Locators
    products: {
      grid: () => this.page.locator('.features_items'),
      items: () => this.page.locator('.col-sm-4 .productinfo'),
      addToCartButtons: () => this.page.locator('.add-to-cart'),
      viewProductButtons: () => this.page.locator('a[href*="/product_details/"]'),
      names: () => this.page.locator('.productinfo h2'),
      prices: () => this.page.locator('.productinfo h2'),
    },
    
    // Modal Elements Locators
    modal: {
      addedToCartModal: () => this.page.locator('.modal-content'),
      continueShoppingButton: () => this.page.locator('.btn-success'),
      viewCartButton: () => this.page.locator('a[href="/view_cart"] u'),
    }
  };

  constructor(page: Page) {
    super(page, '/products');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * VERIFICATION ACTIONS
   */
  async verifyProductsPageLoaded(): Promise<void> {
    console.log('🛍️  Verifying products page is loaded...');
    
    await this.waitForElement(this.locators.header.pageTitle());
    
    // Verify page title contains "All Products" or "ALL PRODUCTS"
    const titleText = await this.getTextContent(this.locators.header.pageTitle());
    const isValidTitle = titleText.toLowerCase().includes('products');
    
    if (!isValidTitle) {
      throw new Error(`Invalid products page title: ${titleText}`);
    }
    
    console.log('✅ Products page loaded successfully');
  }

  /**
   * SEARCH ACTIONS
   */
  async searchProducts(searchTerm: string): Promise<void> {
    console.log(`🔍 Searching for products with term: "${searchTerm}"`);
    
    await this.fillInput(this.locators.header.searchBox(), searchTerm);
    await this.clickElement(this.locators.header.searchButton());
    
    // Wait for search results to load
    await this.page.waitForTimeout(2000);
    console.log('✅ Product search completed');
  }

  /**
   * PRODUCT INTERACTION ACTIONS
   */
  async addProductToCart(productIndex: number): Promise<void> {
    const addToCartBtn = this.locators.products.addToCartButtons().nth(productIndex);
    const productItem = this.locators.products.items().nth(productIndex);
    
    console.log(`🛒 Adding product ${productIndex} to cart...`);
    
    // Scroll to product first to avoid ads interference
    await this.scrollIntoView(productItem);
    await this.page.waitForTimeout(500);
    
    // Try hover strategy
    try {
      await productItem.hover();
      await this.page.waitForTimeout(300);
    } catch (error) {
      console.log('⚠️  Hover failed, continuing with direct click...');
    }
    
    // Force click with timeout and retry strategy
    try {
      await addToCartBtn.click({ force: true, timeout: 10000 });
      console.log('✅ Product added to cart successfully');
    } catch (error) {
      console.log('⚠️  Force click failed, trying JavaScript click...');
      await addToCartBtn.evaluate(el => (el as HTMLElement).click());
    }
    
    // Wait for modal and handle it with timeout
    try {
      await this.locators.modal.addedToCartModal().waitFor({ state: 'visible', timeout: 5000 });
      await this.continueShopping();
      console.log('✅ Cart modal handled successfully');
    } catch (error) {
      console.log('⚠️  Modal not found or already closed, continuing...');
      // Modal might not appear or already closed, continue
    }
  }

  async viewProductDetails(productIndex: number): Promise<void> {
    console.log(`👁️  Viewing details for product ${productIndex}...`);
    
    const viewProductBtn = this.locators.products.viewProductButtons().nth(productIndex);
    await this.scrollIntoView(viewProductBtn);
    await this.clickElement(viewProductBtn);
  }

  /**
   * MODAL HANDLING ACTIONS
   */
  async continueShopping(): Promise<void> {
    try {
      await this.locators.modal.continueShoppingButton().click({ timeout: 5000 });
      console.log('✅ Continue shopping clicked successfully');
    } catch (error) {
      console.log('⚠️  Continue shopping failed, trying force click...');
      try {
        await this.locators.modal.continueShoppingButton().click({ force: true, timeout: 3000 });
      } catch (retryError) {
        console.log('⚠️  Continue shopping button not clickable, modal may have auto-closed');
      }
    }
  }

  async goToCartFromModal(): Promise<void> {
    console.log('🛒 Going to cart from modal...');
    await this.clickElement(this.locators.modal.viewCartButton());
  }

  /**
   * FILTER ACTIONS
   */
  async selectBrand(brandName: string): Promise<void> {
    console.log(`🏷️  Selecting brand: ${brandName}`);
    
    const brandLink = this.page.locator(`a:has-text("${brandName}")`);
    await this.scrollIntoView(brandLink);
    await this.clickElement(brandLink);
  }

  async selectCategory(categoryName: string): Promise<void> {
    console.log(`📂 Selecting category: ${categoryName}`);
    
    const categoryLink = this.page.locator(`a:has-text("${categoryName}")`);
    await this.scrollIntoView(categoryLink);
    await this.clickElement(categoryLink);
  }

  /**
   * BULK OPERATIONS
   */
  async addMultipleProductsToCart(productIndices: number[]): Promise<void> {
    console.log(`🛒 Adding multiple products to cart: ${productIndices}`);
    
    for (const index of productIndices) {
      await this.addProductToCart(index);
      await this.page.waitForTimeout(500); // Small delay between additions
    }
  }

  async addRandomProductToCart(): Promise<void> {
    console.log('🎲 Adding random product to cart...');
    
    const productCount = await this.getProductCount();
    if (productCount > 0) {
      const randomIndex = Math.floor(Math.random() * Math.min(productCount, 10)); // Max 10 to avoid too many products
      await this.addProductToCart(randomIndex);
    } else {
      throw new Error('No products available to add to cart');
    }
  }

  /**
   * DATA RETRIEVAL ACTIONS
   */
  async getProductCount(): Promise<number> {
    try {
      return await this.locators.products.items().count();
    } catch {
      return 0;
    }
  }

  async getProductName(productIndex: number): Promise<string> {
    return await this.getTextContent(this.locators.products.names().nth(productIndex));
  }

  async getProductPrice(productIndex: number): Promise<string> {
    return await this.getTextContent(this.locators.products.prices().nth(productIndex));
  }

  async getAllProductNames(): Promise<string[]> {
    const productNames: string[] = [];
    const productCount = await this.getProductCount();
    
    for (let i = 0; i < Math.min(productCount, 20); i++) { // Limit to first 20 products
      try {
        const name = await this.getProductName(i);
        productNames.push(name);
      } catch {
        break; // Stop if we can't get more product names
      }
    }
    
    return productNames;
  }

  /**
   * VALIDATION ACTIONS
   */
  async verifySearchResults(searchTerm: string): Promise<void> {
    console.log(`✅ Verifying search results for: "${searchTerm}"`);
    
    const productCount = await this.getProductCount();
    expect(productCount).toBeGreaterThan(0);
    
    // Verify at least some products contain the search term
    const productNames = await this.getAllProductNames();
    const relevantProducts = productNames.filter(name => 
      name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    expect(relevantProducts.length).toBeGreaterThan(0);
    console.log(`✅ Found ${relevantProducts.length} relevant products out of ${productNames.length} total`);
  }

  async verifyProductsVisible(): Promise<void> {
    console.log('👁️  Verifying products are visible...');
    
    await this.waitForElement(this.locators.products.grid());
    const productCount = await this.getProductCount();
    
    expect(productCount).toBeGreaterThan(0);
    console.log(`✅ Found ${productCount} products visible on the page`);
  }

  /**
   * MODAL ACTIONS
   */
  async verifyProductAddedModal(): Promise<void> {
    console.log('🔍 Verifying product added modal...');
    await this.verifyElementVisible(this.locators.modal.addedToCartModal());
    await this.verifyElementVisible(this.locators.modal.continueShoppingButton());
    console.log('✅ Product added modal verified');
  }

  async goToCart(): Promise<void> {
    console.log('🛒 Going to cart...');
    await this.clickElement(this.locators.modal.viewCartButton());
  }

  /**
   * FILTER ACTIONS
   */
  async filterByCategory(mainCategory: string, subCategory?: string): Promise<void> {
    console.log(`🔍 Filtering by category: ${mainCategory}${subCategory ? ` > ${subCategory}` : ''}`);
    
    // Click on main category first
    const categoryLocator = this.page.locator(`a:text("${mainCategory}")`);
    await this.clickElement(categoryLocator);
    
    // If subcategory provided, click on it
    if (subCategory) {
      const subCategoryLocator = this.page.locator(`a:text("${subCategory}")`);
      await this.clickElement(subCategoryLocator);
    }
    
    await this.page.waitForTimeout(2000);
    console.log('✅ Category filter applied');
  }
}
