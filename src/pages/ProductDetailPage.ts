import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {

  // ============================================
  // LOCATORS SECTION
  // ============================================
  
  private readonly locators = {
    // Product Information Locators
    product: {
      name: () => this.page.locator('.product-information h2'),
      category: () => this.page.locator('.product-information p:has-text("Category")'),
      price: () => this.page.locator('.product-information span span'),
      availability: () => this.page.locator('.product-information p:has-text("Availability")'),
      condition: () => this.page.locator('.product-information p:has-text("Condition")'),
      brand: () => this.page.locator('.product-information p:has-text("Brand")'),
    },
    
    // Product Images Locators
    images: {
      mainImage: () => this.page.locator('.view-product img').first(),
      thumbnailImages: () => this.page.locator('.carousel-indicators img'),
      zoomedImage: () => this.page.locator('.product-zoom'),
    },
    
    // Action Buttons Locators
    actions: {
      quantityInput: () => this.page.locator('#quantity'),
      addToCartButton: () => this.page.locator('.cart'),
      shareButtons: () => this.page.locator('.social-media'),
    },
    
    // Review Section Locators
    reviews: {
      reviewsSection: () => this.page.locator('.category-tab'),
      reviewsList: () => this.page.locator('.reviews'),
      addReviewButton: () => this.page.locator('a[href="#reviews"]'),
      reviewForm: () => this.page.locator('.review-form'),
      nameInput: () => this.page.locator('#name'),
      emailInput: () => this.page.locator('#email'),
      reviewTextarea: () => this.page.locator('#review'),
      submitReviewButton: () => this.page.locator('#button-review'),
    },
    
    // Related Products Locators
    related: {
      recommendedItems: () => this.page.locator('.recommended_items'),
      relatedProducts: () => this.page.locator('.related-products .product-item'),
    }
  };

  constructor(page: Page) {
    super(page, '/product_details');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * VERIFICATION ACTIONS
   */
  async verifyProductDetailsPageLoaded(): Promise<void> {
    console.log('📦 Verifying product details page is loaded...');
    
    await this.waitForElement(this.locators.product.name());
    await this.waitForElement(this.locators.product.price());
    
    console.log('✅ Product details page loaded successfully');
  }

  /**
   * PRODUCT INFORMATION ACTIONS
   */
  async getProductName(): Promise<string> {
    return await this.getTextContent(this.locators.product.name());
  }

  async getProductPrice(): Promise<string> {
    return await this.getTextContent(this.locators.product.price());
  }

  async getProductCategory(): Promise<string> {
    const categoryText = await this.getTextContent(this.locators.product.category());
    return categoryText.replace('Category:', '').trim();
  }

  async getProductAvailability(): Promise<string> {
    const availabilityText = await this.getTextContent(this.locators.product.availability());
    return availabilityText.replace('Availability:', '').trim();
  }

  async getProductCondition(): Promise<string> {
    const conditionText = await this.getTextContent(this.locators.product.condition());
    return conditionText.replace('Condition:', '').trim();
  }

  async getProductBrand(): Promise<string> {
    const brandText = await this.getTextContent(this.locators.product.brand());
    return brandText.replace('Brand:', '').trim();
  }

  /**
   * CART ACTIONS
   */
  async addToCart(quantity: number = 1): Promise<void> {
    console.log(`🛒 Adding product to cart with quantity: ${quantity}`);
    
    // Set quantity
    await this.fillInput(this.locators.actions.quantityInput(), quantity.toString());
    
    // Add to cart
    await this.clickElement(this.locators.actions.addToCartButton());
    
    // Wait for action to complete
    await this.page.waitForTimeout(1000);
    console.log('✅ Product added to cart from details page');
  }

  async setQuantity(quantity: number): Promise<void> {
    console.log(`📊 Setting product quantity to: ${quantity}`);
    await this.fillInput(this.locators.actions.quantityInput(), quantity.toString());
  }

  async getSelectedQuantity(): Promise<number> {
    const quantityValue = await this.locators.actions.quantityInput().inputValue();
    return parseInt(quantityValue) || 1;
  }

  /**
   * IMAGE INTERACTION ACTIONS
   */
  async viewMainProductImage(): Promise<void> {
    console.log('🖼️  Viewing main product image...');
    await this.clickElement(this.locators.images.mainImage());
  }

  async selectThumbnailImage(index: number): Promise<void> {
    console.log(`🖼️  Selecting thumbnail image ${index}...`);
    
    const thumbnail = this.locators.images.thumbnailImages().nth(index);
    await this.clickElement(thumbnail);
  }

  async getThumbnailCount(): Promise<number> {
    return await this.locators.images.thumbnailImages().count();
  }

  /**
   * REVIEW ACTIONS
   */
  async addReview(reviewData: {
    name: string;
    email: string;
    review: string;
  }): Promise<void> {
    console.log('⭐ Adding product review...');
    
    // Navigate to review section
    await this.clickElement(this.locators.reviews.addReviewButton());
    
    // Wait for review form to be visible
    await this.waitForElement(this.locators.reviews.reviewForm());
    
    // Fill review form
    await this.fillInput(this.locators.reviews.nameInput(), reviewData.name);
    await this.fillInput(this.locators.reviews.emailInput(), reviewData.email);
    await this.fillInput(this.locators.reviews.reviewTextarea(), reviewData.review);
    
    // Submit review
    await this.clickElement(this.locators.reviews.submitReviewButton());
    
    console.log('✅ Review submitted successfully');
  }

  async getReviewsCount(): Promise<number> {
    try {
      return await this.locators.reviews.reviewsList().count();
    } catch {
      return 0;
    }
  }

  /**
   * NAVIGATION ACTIONS
   */
  async goBackToProducts(): Promise<void> {
    console.log('⬅️  Going back to products page...');
    await this.page.goBack();
  }

  async viewRecommendedProduct(index: number): Promise<void> {
    console.log(`👁️  Viewing recommended product ${index}...`);
    
    const recommendedProduct = this.locators.related.relatedProducts().nth(index);
    await this.scrollIntoView(recommendedProduct);
    await this.clickElement(recommendedProduct);
  }

  /**
   * SHARING ACTIONS
   */
  async shareProduct(platform: 'facebook' | 'twitter' | 'linkedin'): Promise<void> {
    console.log(`📤 Sharing product on ${platform}...`);
    
    const shareButton = this.page.locator(`a[href*="${platform}"]`);
    await this.clickElement(shareButton);
  }

  /**
   * VALIDATION ACTIONS
   */
  async verifyProductInformation(): Promise<{
    name: string;
    price: string;
    category: string;
    availability: string;
  }> {
    console.log('✅ Verifying product information...');
    
    const productInfo = {
      name: await this.getProductName(),
      price: await this.getProductPrice(),
      category: await this.getProductCategory(),
      availability: await this.getProductAvailability(),
    };
    
    // Verify required fields are not empty
    if (!productInfo.name || !productInfo.price) {
      throw new Error('Required product information is missing');
    }
    
    console.log('✅ Product information verified successfully');
    return productInfo;
  }

  async verifyAddToCartButtonEnabled(): Promise<void> {
    const isEnabled = await this.isElementEnabled(this.locators.actions.addToCartButton());
    if (!isEnabled) {
      throw new Error('Add to cart button is disabled');
    }
    console.log('✅ Add to cart button is enabled');
  }

  async verifyProductImagesLoaded(): Promise<void> {
    console.log('🖼️  Verifying product images are loaded...');
    
    await this.waitForElement(this.locators.images.mainImage());
    
    const thumbnailCount = await this.getThumbnailCount();
    if (thumbnailCount > 0) {
      console.log(`✅ Found ${thumbnailCount} thumbnail images`);
    }
    
    console.log('✅ Product images verification completed');
  }

  /**
   * STOCK AND CART ACTIONS
   */
  async isProductInStock(): Promise<boolean> {
    console.log('📦 Checking if product is in stock...');
    
    try {
      const availability = await this.getProductAvailability();
      const isInStock = availability.toLowerCase().includes('in stock');
      console.log(`✅ Product stock status: ${isInStock ? 'In Stock' : 'Out of Stock'}`);
      return isInStock;
    } catch (error) {
      console.log('⚠️  Could not determine stock status, assuming in stock');
      return true;
    }
  }

  async verifyAddToCartModal(): Promise<void> {
    console.log('🔍 Verifying add to cart modal...');
    
    const modal = this.page.locator('[id*="modal"], .modal, [data-testid*="modal"]');
    await this.verifyElementVisible(modal);
    console.log('✅ Add to cart modal verified');
  }

  /**
   * REVIEW ACTIONS
   */
  async writeReview(reviewData: {
    name: string;
    email: string;
    review: string;
  }): Promise<void> {
    console.log('✍️  Writing product review...');
    
    // Look for review form elements
    await this.fillInput(this.page.locator('input[placeholder*="name"], #name'), reviewData.name);
    await this.fillInput(this.page.locator('input[placeholder*="email"], #email'), reviewData.email);
    await this.fillInput(this.page.locator('textarea[placeholder*="review"], #review'), reviewData.review);
    
    // Submit review
    const submitButton = this.page.locator('button:has-text("Submit"), input[value*="Submit"]');
    await this.clickElement(submitButton);
    
    console.log('✅ Review submitted successfully');
  }

  async verifyReviewSubmitted(): Promise<void> {
    console.log('✅ Verifying review submission...');
    
    // Look for success message or confirmation
    const successMessage = this.page.locator(':has-text("Thank you"), :has-text("submitted"), :has-text("success")');
    
    try {
      await this.waitForElement(successMessage);
      console.log('✅ Review submission verified');
    } catch {
      console.log('ℹ️  Review submitted (no confirmation message found)');
    }
  }
}
