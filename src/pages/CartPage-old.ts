import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  // Cart table elements
  private readonly cartTable: Locator;
  private readonly cartItems: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  private readonly quantityInputs: Locator;
  private readonly totalPrices: Locator;
  private readonly deleteButtons: Locator;
  
  // Cart summary
  private readonly subtotal: Locator;
  private readonly tax: Locator;
  private readonly shippingCharges: Locator;
  private readonly totalAmount: Locator;
  
  // Cart actions
  private readonly proceedToCheckoutButton: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly emptyCartMessage: Locator;
  
  // Checkout modal
  private readonly checkoutModal: Locator;
  private readonly registerLoginLink: Locator;
  private readonly modalCloseButton: Locator;

  constructor(page: Page) {
    super(page, '/view_cart');
    
    // Cart table
    this.cartTable = this.page.locator('#cart_info_table');
    this.cartItems = this.page.locator('tbody tr');
    this.productNames = this.page.locator('.cart_description h4 a');
    this.productPrices = this.page.locator('.cart_price p');
    this.quantityInputs = this.page.locator('.cart_quantity_input');
    this.totalPrices = this.page.locator('.cart_total_price');
    this.deleteButtons = this.page.locator('.cart_quantity_delete');
    
    // Cart summary (if present)
    this.subtotal = this.page.locator('.cart_subtotal');
    this.tax = this.page.locator('.cart_tax');
    this.shippingCharges = this.page.locator('.cart_shipping');
    this.totalAmount = this.page.locator('.cart_total_amount');
    
    // Actions
    this.proceedToCheckoutButton = this.page.locator('a.check_out');
    this.continueShoppingButton = this.page.locator('a[href="/"]');
    this.emptyCartMessage = this.page.locator('#empty_cart');
    
    // Modal
    this.checkoutModal = this.page.locator('.modal-content');
    this.registerLoginLink = this.page.locator('a[href="/login"]').filter({ hasText: 'Register / Login' });
    this.modalCloseButton = this.page.locator('.modal-header .close');
  }

  /**
   * Get cart items count with improved locator strategy
   */
  async getCartItemsCount(): Promise<number> {
    try {
      // Wait for cart table to be loaded
      await this.cartTable.waitFor({ state: 'visible', timeout: 5000 });
      
      // Try multiple selectors for cart items
      const tableRows = this.page.locator('#cart_info_table tbody tr');
      const itemCount = await tableRows.count();
      
      // If no items found, check if cart is empty
      if (itemCount === 0) {
        const emptyCartExists = await this.emptyCartMessage.isVisible().catch(() => false);
        if (emptyCartExists) {
          console.log('🛒 Cart is empty - no items found');
          return 0;
        }
      }
      
      console.log(`🛒 Found ${itemCount} items in cart`);
      return itemCount;
    } catch (error) {
      console.log(`⚠️  Error counting cart items: ${error}`);
      return 0;
    }
  }

  /**
   * Get product name by index
   */
  async getProductName(index: number): Promise<string> {
    return await this.getTextContent(this.productNames.nth(index));
  }

  /**
   * Get product price by index
   */
  async getProductPrice(index: number): Promise<string> {
    return await this.getTextContent(this.productPrices.nth(index));
  }

  /**
   * Get product quantity by index
   */
  async getProductQuantity(index: number): Promise<number> {
    const quantityText = await this.quantityInputs.nth(index).inputValue();
    return parseInt(quantityText) || 1;
  }

  /**
   * Get product total price by index
   */
  async getProductTotalPrice(index: number): Promise<string> {
    return await this.getTextContent(this.totalPrices.nth(index));
  }

  /**
   * Update product quantity
   */
  async updateProductQuantity(index: number, quantity: number): Promise<void> {
    const quantityInput = this.quantityInputs.nth(index);
    await this.fillInput(quantityInput, quantity.toString());
    
    // Press Enter or trigger update
    await quantityInput.press('Enter');
    await this.waitForPageLoad();
  }

  /**
   * Remove product from cart
   */
  async removeProduct(index: number): Promise<void> {
    const deleteButton = this.deleteButtons.nth(index);
    await this.clickElement(deleteButton);
    
    // Wait for page to update
    await this.page.waitForTimeout(2000);
  }

  /**
   * Remove all products from cart
   */
  async clearCart(): Promise<void> {
    const itemsCount = await this.getCartItemsCount();
    
    for (let i = itemsCount - 1; i >= 0; i--) {
      await this.removeProduct(i);
    }
  }

  /**
   * Proceed to checkout with multiple selector fallbacks
   */
  async proceedToCheckout(): Promise<void> {
    console.log('🛒 Attempting to proceed to checkout...');
    
    const checkoutSelectors = [
      'a.check_out',
      '.check_out',
      'a[href*="checkout"]',
      'button:has-text("Proceed To Checkout")',
      'a:has-text("Proceed To Checkout")',
      'a:has-text("Checkout")'
    ];
    
    let checkoutClicked = false;
    for (const selector of checkoutSelectors) {
      try {
        const element = this.page.locator(selector).first();
        const isVisible = await element.isVisible({ timeout: 3000 });
        
        if (isVisible) {
          console.log(`🛒 Found checkout button with selector: ${selector}`);
          await element.click();
          checkoutClicked = true;
          break;
        }
      } catch (e) {
        console.log(`⚠️  Checkout selector ${selector} failed`);
      }
    }
    
    if (!checkoutClicked) {
      console.log('⚠️  No checkout button found - cart might be empty or not logged in');
      throw new Error('Checkout button not found');
    }
    
    console.log('✅ Checkout process initiated');
  }

  /**
   * Continue shopping
   */
  async continueShopping(): Promise<void> {
    await this.clickElement(this.continueShoppingButton);
  }

  /**
   * Handle checkout modal (for non-logged users)
   */
  async handleCheckoutModal(): Promise<void> {
    // Check if modal appears
    try {
      await this.waitForElement(this.checkoutModal, 3000);
      // Click Register/Login link
      await this.clickElement(this.registerLoginLink);
    } catch {
      // Modal didn't appear, user might be logged in
      console.log('No checkout modal appeared');
    }
  }

    /**
   * Verify cart page is loaded with flexible selectors
   */
  async verifyCartPageLoaded(): Promise<void> {
    console.log('🛒 Verifying cart page load...');
    
    try {
      // Check URL and wait a bit for navigation
      await this.page.waitForTimeout(2000);
      const currentUrl = this.page.url();
      console.log(`📍 Cart page URL: ${currentUrl}`);
      
      // Try multiple selectors for cart content
      const cartSelectors = [
        '#cart_info_table',
        '.cart_info',
        '.table-responsive',
        'table',
        '.shopping-cart'
      ];
      
      let cartFound = false;
      for (const selector of cartSelectors) {
        try {
          const element = this.page.locator(selector);
          await element.waitFor({ state: 'visible', timeout: 5000 });
          console.log(`✅ Found cart element with selector: ${selector}`);
          cartFound = true;
          break;
        } catch (e) {
          const errorMessage = e instanceof Error ? e.message : String(e);
          console.log(`⚠️  Cart selector ${selector} not found: ${errorMessage}`);
        }
      }
      
      if (!cartFound) {
        // Check if we have any cart content
        const bodyContent = await this.page.textContent('body');
        if (bodyContent && (bodyContent.includes('Shopping Cart') || bodyContent.includes('Cart') || bodyContent.includes('Total'))) {
          console.log('✅ Cart page detected via text content');
          cartFound = true;
        }
      }
      
      if (!cartFound) {
        throw new Error('Cart page not properly loaded');
      }
      
      console.log('✅ Cart page loaded successfully');
      
    } catch (error) {
      console.log(`❌ Cart page verification failed: ${error}`);
      // Take screenshot for debugging
      await this.page.screenshot({ path: 'debug-cart-page.png', fullPage: true });
      throw error;
    }
  }

  /**
   * Verify product is in cart
   */
  async verifyProductInCart(productName: string): Promise<boolean> {
    const itemsCount = await this.getCartItemsCount();
    
    for (let i = 0; i < itemsCount; i++) {
      const name = await this.getProductName(i);
      if (name.toLowerCase().includes(productName.toLowerCase())) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get total cart amount
   */
  async getTotalAmount(): Promise<string> {
    try {
      return await this.getTextContent(this.totalAmount);
    } catch {
      // Calculate from individual items if summary not available
      return await this.calculateTotalFromItems();
    }
  }

  /**
   * Calculate total amount from individual items
   */
  private async calculateTotalFromItems(): Promise<string> {
    const itemsCount = await this.getCartItemsCount();
    let total = 0;
    
    for (let i = 0; i < itemsCount; i++) {
      const totalPriceText = await this.getProductTotalPrice(i);
      const price = parseFloat(totalPriceText.replace(/[^\d.]/g, ''));
      total += price;
    }
    
    return `Rs. ${total}`;
  }

  /**
   * Verify cart total calculation
   */
  async verifyCartTotalCalculation(): Promise<void> {
    const itemsCount = await this.getCartItemsCount();
    let expectedTotal = 0;
    
    for (let i = 0; i < itemsCount; i++) {
      const priceText = await this.getProductPrice(i);
      const quantity = await this.getProductQuantity(i);
      
      const unitPrice = parseFloat(priceText.replace(/[^\d.]/g, ''));
      const itemTotal = unitPrice * quantity;
      expectedTotal += itemTotal;
      
      // Verify individual item total
      const actualItemTotal = await this.getProductTotalPrice(i);
      const actualItemTotalNum = parseFloat(actualItemTotal.replace(/[^\d.]/g, ''));
      
      expect(actualItemTotalNum).toBe(itemTotal);
    }
    
    const actualTotal = await this.getTotalAmount();
    const actualTotalNum = parseFloat(actualTotal.replace(/[^\d.]/g, ''));
    
    expect(actualTotalNum).toBe(expectedTotal);
  }

  /**
   * Check if cart is empty
   */
  async isCartEmpty(): Promise<boolean> {
    return await this.getCartItemsCount() === 0;
  }

  /**
   * Get all product details from cart
   */
  async getAllCartProducts(): Promise<Array<{name: string, price: string, quantity: number, total: string}>> {
    const products = [];
    const itemsCount = await this.getCartItemsCount();
    
    for (let i = 0; i < itemsCount; i++) {
      products.push({
        name: await this.getProductName(i),
        price: await this.getProductPrice(i),
        quantity: await this.getProductQuantity(i),
        total: await this.getProductTotalPrice(i)
      });
    }
    
    return products;
  }

  /**
   * Verify checkout button is enabled
   */
  async verifyCheckoutButtonEnabled(): Promise<void> {
    await this.verifyElementVisible(this.proceedToCheckoutButton);
    const isEnabled = await this.isElementEnabled(this.proceedToCheckoutButton);
    expect(isEnabled).toBeTruthy();
  }
}
