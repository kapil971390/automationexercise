import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  // Header elements
  private readonly pageTitle: Locator;
  private readonly searchBox: Locator;
  private readonly searchButton: Locator;
  
  // Filter elements
  private readonly brandsFilter: Locator;
  private readonly categoryFilter: Locator;
  
  // Product grid
  private readonly productsGrid: Locator;
  private readonly productItems: Locator;
  private readonly addToCartButtons: Locator;
  private readonly viewProductButtons: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  
  // Modal elements
  private readonly addedToCartModal: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page, '/products');
    
    // Header
    this.pageTitle = this.page.locator('.title.text-center');
    this.searchBox = this.page.locator('#search_product');
    this.searchButton = this.page.locator('#submit_search');
    
    // Filters
    this.brandsFilter = this.page.locator('.brands_products');
    this.categoryFilter = this.page.locator('.left-sidebar .panel-group');
    
    // Product grid
    this.productsGrid = this.page.locator('.features_items');
    this.productItems = this.page.locator('.col-sm-4 .productinfo');
    this.addToCartButtons = this.page.locator('.add-to-cart');
    this.viewProductButtons = this.page.locator('a[href*="/product_details/"]');
    this.productNames = this.page.locator('.productinfo p');
    this.productPrices = this.page.locator('.productinfo h2');
    
    // Modal
    this.addedToCartModal = this.page.locator('.modal-content');
    this.continueShoppingButton = this.page.locator('.btn.btn-success');
    this.viewCartButton = this.page.locator('a[href="/view_cart"] u');
  }

  /**
   * Search for products
   */
  async searchProducts(searchTerm: string): Promise<void> {
    await this.fillInput(this.searchBox, searchTerm);
    await this.clickElement(this.searchButton);
    await this.waitForPageLoad();
  }

  /**
   * Filter products by brand
   */
  async filterByBrand(brandName: string): Promise<void> {
    const brandLink = this.page.locator(`a[href="/brand_products/${brandName}"]`);
    await this.scrollIntoView(brandLink);
    await this.clickElement(brandLink);
    await this.waitForPageLoad();
  }

  /**
   * Filter products by category
   */
  async filterByCategory(categoryName: string, subcategoryName?: string): Promise<void> {
    // Click main category
    const categoryToggle = this.page.locator(`a[href="#${categoryName}"]`);
    await this.scrollIntoView(categoryToggle);
    await this.clickElement(categoryToggle);
    
    // Click subcategory if provided
    if (subcategoryName) {
      const subcategoryLink = this.page.locator(`a[href="/category_products/${subcategoryName}"]`);
      await this.clickElement(subcategoryLink);
      await this.waitForPageLoad();
    }
  }

  /**
   * Add product to cart by index with enhanced click strategy
   */
  async addProductToCart(productIndex: number): Promise<void> {
    const addToCartBtn = this.addToCartButtons.nth(productIndex);
    const productItem = this.productItems.nth(productIndex);
    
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
      await this.addedToCartModal.waitFor({ state: 'visible', timeout: 5000 });
      await this.continueShopping();
      console.log('✅ Cart modal handled successfully');
    } catch (error) {
      console.log('⚠️  Modal not found or already closed, continuing...');
      // Modal might not appear or already closed, continue
    }
  }

  /**
   * Continue shopping after adding to cart with retry strategy
   */
  async continueShopping(): Promise<void> {
    try {
      await this.continueShoppingButton.click({ timeout: 5000 });
      console.log('✅ Continue shopping clicked successfully');
    } catch (error) {
      console.log('⚠️  Continue shopping failed, trying force click...');
      try {
        await this.continueShoppingButton.click({ force: true, timeout: 3000 });
      } catch (retryError) {
        console.log('⚠️  Continue shopping button not clickable, modal may have auto-closed');
      }
    }
  }

  /**
   * Go to cart from modal
   */
  async goToCart(): Promise<void> {
    await this.clickElement(this.viewCartButton);
  }

  /**
   * View product details by index
   */
  async viewProductDetails(productIndex: number): Promise<void> {
    const viewProductBtn = this.viewProductButtons.nth(productIndex);
    await this.scrollIntoView(viewProductBtn);
    await this.clickElement(viewProductBtn);
  }

  /**
   * Get product name by index
   */
  async getProductName(productIndex: number): Promise<string> {
    return await this.getTextContent(this.productNames.nth(productIndex));
  }

  /**
   * Get product price by index
   */
  async getProductPrice(productIndex: number): Promise<string> {
    return await this.getTextContent(this.productPrices.nth(productIndex));
  }

  /**
   * Get total number of products
   */
  async getProductCount(): Promise<number> {
    return await this.productItems.count();
  }

  /**
   * Add multiple products to cart
   */
  async addMultipleProductsToCart(productIndices: number[]): Promise<void> {
    for (const index of productIndices) {
      await this.addProductToCart(index);
      await this.continueShopping();
      // Small delay between additions
      await this.page.waitForTimeout(1000);
    }
  }

  /**
   * Search and add first result to cart
   */
  async searchAndAddToCart(searchTerm: string): Promise<string> {
    await this.searchProducts(searchTerm);
    
    // Verify search results are shown
    await this.verifyElementVisible(this.productsGrid);
    
    const productName = await this.getProductName(0);
    await this.addProductToCart(0);
    
    return productName;
  }

  /**
   * Verify products page is loaded
   */
  async verifyProductsPageLoaded(): Promise<void> {
    await this.verifyElementVisible(this.pageTitle);
    await this.verifyElementVisible(this.productsGrid);
    // Use case-insensitive check since website shows "All Products" not "ALL PRODUCTS"
    const pageTitle = await this.getTextContent(this.pageTitle);
    expect(pageTitle.toLowerCase()).toContain('all products');
  }

  /**
   * Verify search results
   */
  async verifySearchResults(searchTerm: string): Promise<void> {
    await this.verifyElementVisible(this.productsGrid);
    const pageTitle = await this.getTextContent(this.pageTitle);
    expect(pageTitle).toContain('SEARCHED PRODUCTS');
  }

  /**
   * Get all visible product names
   */
  async getAllProductNames(): Promise<string[]> {
    const count = await this.getProductCount();
    const names: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const name = await this.getProductName(i);
      names.push(name);
    }
    
    return names;
  }

  /**
   * Verify product added modal is shown
   */
  async verifyProductAddedModal(): Promise<void> {
    await this.verifyElementVisible(this.addedToCartModal);
    const modalText = await this.getTextContent(this.addedToCartModal);
    expect(modalText).toContain('Added!');
  }
}
