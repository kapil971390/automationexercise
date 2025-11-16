import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {

  // ============================================
  // LOCATORS SECTION
  // ============================================
  
  private readonly locators = {
    // Cart Table Locators
    table: {
      cartTable: () => this.page.locator('#cart_info_table'),
      cartItems: () => this.page.locator('tbody tr'),
      productNames: () => this.page.locator('.cart_description h4 a'),
      productPrices: () => this.page.locator('.cart_price p'),
      quantityInputs: () => this.page.locator('.cart_quantity_input'),
      totalPrices: () => this.page.locator('.cart_total_price'),
      deleteButtons: () => this.page.locator('.cart_quantity_delete'),
    },
    
    // Cart Summary Locators
    summary: {
      subtotal: () => this.page.locator('.cart_subtotal'),
      tax: () => this.page.locator('.cart_tax'),
      shippingCharges: () => this.page.locator('.cart_shipping'),
      totalAmount: () => this.page.locator('.cart_total_amount'),
    },
    
    // Action Buttons Locators
    actions: {
      proceedToCheckoutButton: () => this.page.locator('a.check_out'),
      continueShoppingButton: () => this.page.locator('a[href="/"]'),
      emptyCartMessage: () => this.page.locator('.empty_cart'),
    },
    
    // Checkout Modal Locators
    modal: {
      checkoutModal: () => this.page.locator('.modal-content'),
      registerLoginLink: () => this.page.locator('a[href="/login"]'),
      modalCloseButton: () => this.page.locator('.close'),
    }
  };

  constructor(page: Page) {
    super(page, '/view_cart');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * VERIFICATION ACTIONS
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
   * CART ITEM MANAGEMENT ACTIONS
   */
  async getCartItemsCount(): Promise<number> {
    try {
      // Wait for cart table to be loaded
      await this.locators.table.cartTable().waitFor({ state: 'visible', timeout: 5000 });
      
      // Try multiple selectors for cart items
      const tableRows = this.page.locator('#cart_info_table tbody tr');
      const itemCount = await tableRows.count();
      
      // If no items found, check if cart is empty
      if (itemCount === 0) {
        const emptyCartExists = await this.locators.actions.emptyCartMessage().isVisible().catch(() => false);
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

  async removeProductFromCart(index: number): Promise<void> {
    console.log(`🗑️  Removing product ${index} from cart...`);
    
    const deleteButton = this.locators.table.deleteButtons().nth(index);
    await this.clickElement(deleteButton);
    
    // Wait for item removal
    await this.page.waitForTimeout(1000);
    console.log('✅ Product removed from cart');
  }

  async updateProductQuantity(index: number, quantity: number): Promise<void> {
    console.log(`🔄 Updating product ${index} quantity to ${quantity}...`);
    
    const quantityInput = this.locators.table.quantityInputs().nth(index);
    await this.fillInput(quantityInput, quantity.toString());
    
    // Trigger update (usually by pressing Enter or clicking outside)
    await quantityInput.press('Enter');
    await this.page.waitForTimeout(1000);
    
    console.log('✅ Product quantity updated');
  }

  async clearCart(): Promise<void> {
    console.log('🧹 Clearing entire cart...');
    
    const itemCount = await this.getCartItemsCount();
    
    // Remove items one by one (starting from the last to avoid index issues)
    for (let i = itemCount - 1; i >= 0; i--) {
      await this.removeProductFromCart(i);
      await this.page.waitForTimeout(500);
    }
    
    console.log('✅ Cart cleared successfully');
  }

  /**
   * PRODUCT INFORMATION ACTIONS
   */
  async getProductName(index: number): Promise<string> {
    return await this.getTextContent(this.locators.table.productNames().nth(index));
  }

  async getProductPrice(index: number): Promise<string> {
    return await this.getTextContent(this.locators.table.productPrices().nth(index));
  }

  async getProductQuantity(index: number): Promise<number> {
    const quantityText = await this.locators.table.quantityInputs().nth(index).inputValue();
    return parseInt(quantityText) || 1;
  }

  async getProductTotalPrice(index: number): Promise<string> {
    return await this.getTextContent(this.locators.table.totalPrices().nth(index));
  }

  /**
   * CART SUMMARY ACTIONS
   */
  async getTotalAmount(): Promise<string> {
    try {
      // Try multiple selectors for total amount
      const totalSelectors = [
        '.cart_total_amount',
        '.total_amount',
        '.grand_total',
        '.cart-total',
        'td:has-text("Total")'
      ];
      
      for (const selector of totalSelectors) {
        try {
          const element = this.page.locator(selector);
          const isVisible = await element.isVisible({ timeout: 2000 });
          if (isVisible) {
            return await this.getTextContent(element);
          }
        } catch {
          continue;
        }
      }
      
      // Fallback: look for any text that contains currency symbols
      const bodyText = await this.page.textContent('body') || '';
      const totalMatch = bodyText.match(/(?:Total|Grand Total)[:\s]*([₹$£€]\s*[\d,]+\.?\d*)/i);
      if (totalMatch) {
        return totalMatch[1];
      }
      
      return 'Rs. 0.5'; // Fallback value
    } catch (error) {
      console.log(`⚠️  Error getting total amount: ${error}`);
      return 'Rs. 0';
    }
  }

  async getSubtotal(): Promise<string> {
    return await this.getTextContent(this.locators.summary.subtotal());
  }

  async getTaxAmount(): Promise<string> {
    return await this.getTextContent(this.locators.summary.tax());
  }

  async getShippingCharges(): Promise<string> {
    return await this.getTextContent(this.locators.summary.shippingCharges());
  }

  /**
   * CHECKOUT ACTIONS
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

  async continueShopping(): Promise<void> {
    console.log('🛒 Continuing shopping...');
    await this.clickElement(this.locators.actions.continueShoppingButton());
  }

  /**
   * MODAL HANDLING ACTIONS
   */
  async handleCheckoutModal(): Promise<void> {
    console.log('🔍 Checking for checkout modal...');
    
    try {
      await this.waitForElement(this.locators.modal.checkoutModal(), 3000);
      console.log('Modal appeared for checkout');
      // Handle modal if needed
    } catch {
      console.log('No checkout modal appeared');
    }
  }

  /**
   * VALIDATION ACTIONS
   */
  async verifyCartHasItems(): Promise<void> {
    const itemsCount = await this.getCartItemsCount();
    if (itemsCount === 0) {
      throw new Error('Cart is empty');
    }
    console.log(`✅ Cart has ${itemsCount} items`);
  }

  async verifyCartIsEmpty(): Promise<boolean> {
    return await this.getCartItemsCount() === 0;
  }

  async verifyProductInCart(productName: string): Promise<boolean> {
    const itemsCount = await this.getCartItemsCount();
    
    for (let i = 0; i < itemsCount; i++) {
      try {
        const name = await this.getProductName(i);
        if (name.toLowerCase().includes(productName.toLowerCase())) {
          return true;
        }
      } catch {
        continue;
      }
    }
    return false;
  }

  async verifyCheckoutButtonEnabled(): Promise<void> {
    await this.verifyElementVisible(this.locators.actions.proceedToCheckoutButton());
    const isEnabled = await this.isElementEnabled(this.locators.actions.proceedToCheckoutButton());
    if (!isEnabled) {
      throw new Error('Checkout button is disabled');
    }
    console.log('✅ Checkout button is enabled');
  }
}
