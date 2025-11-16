import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
  // Product information
  private readonly productName: Locator;
  private readonly productPrice: Locator;
  private readonly productDescription: Locator;
  private readonly productCategory: Locator;
  private readonly productBrand: Locator;
  private readonly productAvailability: Locator;
  private readonly productCondition: Locator;
  private readonly productImages: Locator;
  
  // Product interaction
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;
  private readonly writeReviewSection: Locator;
  private readonly reviewNameInput: Locator;
  private readonly reviewEmailInput: Locator;
  private readonly reviewTextInput: Locator;
  private readonly submitReviewButton: Locator;
  
  // Modal elements
  private readonly addedToCartModal: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly viewCartButton: Locator;
  
  // Review success message
  private readonly reviewSuccessMessage: Locator;

  constructor(page: Page) {
    super(page, '/product_details/');
    
    // Product info
    this.productName = this.page.locator('.product-information h2');
    this.productPrice = this.page.locator('.product-information span span');
    this.productDescription = this.page.locator('.product-information p').first();
    this.productCategory = this.page.locator('.product-information p').filter({ hasText: 'Category:' });
    this.productBrand = this.page.locator('.product-information p').filter({ hasText: 'Brand:' });
    this.productAvailability = this.page.locator('.product-information p').filter({ hasText: 'Availability:' });
    this.productCondition = this.page.locator('.product-information p').filter({ hasText: 'Condition:' });
    this.productImages = this.page.locator('.product-details .view-product img');
    
    // Product interaction
    this.quantityInput = this.page.locator('#quantity');
    this.addToCartButton = this.page.locator('.cart');
    this.writeReviewSection = this.page.locator('.category-tab');
    this.reviewNameInput = this.page.locator('#name');
    this.reviewEmailInput = this.page.locator('#email');
    this.reviewTextInput = this.page.locator('#review');
    this.submitReviewButton = this.page.locator('#button-review');
    
    // Modal
    this.addedToCartModal = this.page.locator('.modal-content');
    this.continueShoppingButton = this.page.locator('.btn.btn-success');
    this.viewCartButton = this.page.locator('a[href="/view_cart"] u');
    
    // Success message
    this.reviewSuccessMessage = this.page.locator('.alert.alert-success');
  }

  /**
   * Get product name
   */
  async getProductName(): Promise<string> {
    return await this.getTextContent(this.productName);
  }

  /**
   * Get product price
   */
  async getProductPrice(): Promise<string> {
    return await this.getTextContent(this.productPrice);
  }

  /**
   * Get product description
   */
  async getProductDescription(): Promise<string> {
    return await this.getTextContent(this.productDescription);
  }

  /**
   * Set product quantity
   */
  async setQuantity(quantity: number): Promise<void> {
    await this.fillInput(this.quantityInput, quantity.toString());
  }

  /**
   * Add product to cart with specified quantity
   */
  async addToCart(quantity: number = 1): Promise<void> {
    await this.setQuantity(quantity);
    await this.clickElement(this.addToCartButton);
    
    // Wait for modal to appear
    await this.waitForElement(this.addedToCartModal);
  }

  /**
   * Continue shopping from modal
   */
  async continueShopping(): Promise<void> {
    await this.clickElement(this.continueShoppingButton);
  }

  /**
   * Go to cart from modal
   */
  async goToCart(): Promise<void> {
    await this.clickElement(this.viewCartButton);
  }

  /**
   * Write a product review
   */
  async writeReview(name: string, email: string, reviewText: string): Promise<void> {
    await this.scrollIntoView(this.writeReviewSection);
    
    await this.fillInput(this.reviewNameInput, name);
    await this.fillInput(this.reviewEmailInput, email);
    await this.fillInput(this.reviewTextInput, reviewText);
    
    await this.clickElement(this.submitReviewButton);
  }

  /**
   * Verify product details page is loaded
   */
  async verifyProductDetailsPageLoaded(): Promise<void> {
    await this.verifyElementVisible(this.productName);
    await this.verifyElementVisible(this.productPrice);
    await this.verifyElementVisible(this.addToCartButton);
    await this.verifyElementVisible(this.quantityInput);
  }

  /**
   * Verify product information is displayed
   */
  async verifyProductInformation(): Promise<void> {
    await this.verifyElementVisible(this.productName);
    await this.verifyElementVisible(this.productPrice);
    await this.verifyElementVisible(this.productCategory);
    await this.verifyElementVisible(this.productAvailability);
    await this.verifyElementVisible(this.productCondition);
  }

  /**
   * Verify review was submitted successfully
   */
  async verifyReviewSubmitted(): Promise<void> {
    await this.verifyElementVisible(this.reviewSuccessMessage);
    const successText = await this.getTextContent(this.reviewSuccessMessage);
    expect(successText).toContain('Thank you for your review');
  }

  /**
   * Get product availability status
   */
  async getAvailabilityStatus(): Promise<string> {
    const availabilityText = await this.getTextContent(this.productAvailability);
    return availabilityText.replace('Availability:', '').trim();
  }

  /**
   * Get product condition
   */
  async getProductCondition(): Promise<string> {
    const conditionText = await this.getTextContent(this.productCondition);
    return conditionText.replace('Condition:', '').trim();
  }

  /**
   * Get product brand
   */
  async getProductBrand(): Promise<string> {
    const brandText = await this.getTextContent(this.productBrand);
    return brandText.replace('Brand:', '').trim();
  }

  /**
   * Verify add to cart modal is displayed
   */
  async verifyAddToCartModal(): Promise<void> {
    await this.verifyElementVisible(this.addedToCartModal);
    const modalText = await this.getTextContent(this.addedToCartModal);
    expect(modalText).toContain('Added!');
  }

  /**
   * Check if product is in stock
   */
  async isProductInStock(): Promise<boolean> {
    const availability = await this.getAvailabilityStatus();
    return availability.toLowerCase().includes('in stock');
  }

  /**
   * Get current quantity in input
   */
  async getCurrentQuantity(): Promise<number> {
    const quantityValue = await this.quantityInput.inputValue();
    return parseInt(quantityValue) || 1;
  }

  /**
   * Increase quantity by given amount
   */
  async increaseQuantity(amount: number = 1): Promise<void> {
    const currentQty = await this.getCurrentQuantity();
    const newQty = currentQty + amount;
    await this.setQuantity(newQty);
  }

  /**
   * View product image gallery
   */
  async viewProductImages(): Promise<number> {
    const imageCount = await this.productImages.count();
    
    // Click on each image if multiple exist
    for (let i = 0; i < imageCount; i++) {
      await this.clickElement(this.productImages.nth(i));
      await this.page.waitForTimeout(500); // Small delay to view each image
    }
    
    return imageCount;
  }
}
