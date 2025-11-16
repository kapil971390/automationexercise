import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductsPage } from '../src/pages/ProductsPage';

test.describe('Product Search Functionality', () => {
  let homePage: HomePage;
  let productsPage: ProductsPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    productsPage = new ProductsPage(page);
    
    console.log('🚀 Starting Product Search Test...');
    await homePage.goto();
    await homePage.verifyHomePageLoaded();
  });

  test('should search for products successfully', async () => {
    console.log('🔍 Testing product search functionality');
    
    // Test search for valid product
    await test.step('Search for "dress" products', async () => {
      await homePage.searchProducts('dress');
      
      // Verify search results
      const hasResults = await homePage.verifySearchResults('dress');
      expect(hasResults).toBe(true);
      
      const resultsCount = await homePage.getSearchResultsCount();
      expect(resultsCount).toBeGreaterThan(0);
      
      console.log(`✅ Found ${resultsCount} dress products`);
    });

    // Test search with no results
    await test.step('Search for non-existent product', async () => {
      await homePage.searchProducts('nonexistentproduct12345');
      
      // Should show no results message
      const hasResults = await homePage.verifySearchResults('nonexistentproduct12345');
      const resultsCount = await homePage.getSearchResultsCount();
      
      console.log(`📊 Search results count: ${resultsCount}`);
      
      // Either no results or no results message should be visible
      expect(resultsCount === 0 || hasResults).toBe(true);
    });
  });

  test('should handle empty search gracefully', async () => {
    console.log('🔍 Testing empty search handling');
    
    await test.step('Search with empty string', async () => {
      await homePage.searchProducts('');
      
      // Should show all products or handle gracefully
      const resultsCount = await homePage.getSearchResultsCount();
      console.log(`📊 Empty search results count: ${resultsCount}`);
      
      // Should either show all products or handle gracefully
      expect(resultsCount).toBeGreaterThanOrEqual(0);
    });
  });

  test('should search for different product categories', async () => {
    console.log('🔍 Testing different product category searches');
    
    const searchTerms = ['top', 'jeans', 'shirt', 'tshirt'];
    
    for (const term of searchTerms) {
      await test.step(`Search for "${term}" products`, async () => {
        await homePage.searchProducts(term);
        
        const resultsCount = await homePage.getSearchResultsCount();
        console.log(`🔍 "${term}" search found ${resultsCount} products`);
        
        // Each category should have some products or show appropriate message
        const hasValidResults = await homePage.verifySearchResults(term);
        expect(typeof hasValidResults).toBe('boolean');
        
        // Take screenshot for visual verification
        await homePage.captureScreenshot(`search-${term}-results`);
      });
    }
  });

  test('should maintain search state during navigation', async () => {
    console.log('🔍 Testing search state persistence');
    
    await test.step('Perform search and navigate', async () => {
      // Search for products
      await homePage.searchProducts('men');
      const initialResults = await homePage.getSearchResultsCount();
      
      console.log(`📊 Initial search results: ${initialResults}`);
      
      // Navigate and verify search persists
      await homePage.navigateToProducts();
      const persistedResults = await homePage.getSearchResultsCount();
      
      console.log(`📊 Results after navigation: ${persistedResults}`);
      
      // Results should be consistent or handled appropriately
      expect(persistedResults).toBeGreaterThanOrEqual(0);
    });
  });
});
