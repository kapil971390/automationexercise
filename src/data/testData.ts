export const TestData = {
  // Generate dynamic user for each test run
  generateNewUser: () => {
    const timestamp = Date.now();
    return {
      name: `TestUser${timestamp}`,
      email: `testuser${timestamp}@example.com`,
      password: 'TestPassword123!',
      firstName: `Test${timestamp}`,
      lastName: 'User',
      company: 'Test Company Inc',
      address1: '123 Main Street',
      address2: 'Apartment 4B',
      country: 'India',
      state: 'Maharashtra',
      city: 'Mumbai',
      zipcode: '400001',
      mobileNumber: '9876543210',
      dateOfBirth: {
        day: '15',
        month: '6',
        year: '1990'
      }
    };
  },

  // Static test user (for fallback scenarios)
  validUser: {
    email: 'testuser123@example.com',
    password: 'TestPassword123!',
    name: 'John Doe'
  },

  // Invalid user for negative testing
  invalidUser: {
    email: 'invalid@example.com',
    password: 'wrongpassword'
  },

  // Search terms and products
  searchTerms: [
    'dress',
    'jeans',
    'shirt',
    'top',
    'tshirt',
    'pants'
  ],

  // Product categories
  categories: {
    women: {
      name: 'Women',
      subcategories: ['Dress', 'Tops', 'Saree']
    },
    men: {
      name: 'Men',
      subcategories: ['Tshirts', 'Jeans']
    },
    kids: {
      name: 'Kids',
      subcategories: ['Dress', 'Tops & Shirts']
    }
  },

  // Brands
  brands: [
    'Polo',
    'H&M',
    'Madame',
    'Mast & Harbour',
    'Babyhug',
    'Allen Solly Junior'
  ],

  // URLs
  urls: {
    home: '/',
    products: '/products',
    cart: '/view_cart',
    login: '/login',
    signup: '/signup',
    checkout: '/checkout',
    payment: '/payment',
    contactUs: '/contact_us'
  },

  // Timeouts
  timeouts: {
    short: 3000,
    medium: 10000,
    long: 30000
  },

  // Payment information (dummy data for testing)
  paymentInfo: {
    cardNumber: '4111111111111111', // Test card number
    cardHolderName: 'John Doe',
    expiryMonth: '12',
    expiryYear: '2025',
    cvv: '123'
  },

  // Billing address
  billingAddress: {
    firstName: 'John',
    lastName: 'Doe',
    company: 'Test Company',
    address1: '456 Test Street',
    address2: 'Suite 100',
    country: 'India',
    state: 'Delhi',
    city: 'New Delhi',
    zipcode: '110001',
    mobileNumber: '9876543210'
  },

  // Test environment URLs
  environments: {
    production: 'https://www.automationexercise.com'
  },

  // Email addresses for testing
  newsletterEmails: [
    'newsletter1@example.com',
    'newsletter2@example.com',
    'newsletter3@example.com'
  ],

  // Product review data
  reviewData: {
    name: 'Test Reviewer',
    email: 'reviewer@example.com',
    review: 'This is a great product! Really satisfied with the quality and delivery. Highly recommended for anyone looking for value for money.'
  },

  // Contact us form data
  contactData: {
    name: 'Test User',
    email: 'contact@example.com',
    subject: 'Product Inquiry',
    message: 'Hi, I have a question about one of your products. Could you please provide more details about the return policy?'
  },

  // Quantities for cart testing
  quantities: [1, 2, 3, 5, 10],

  // Common test messages
  messages: {
    productAddedToCart: 'Added!',
    accountCreated: 'ACCOUNT CREATED!',
    loginSuccess: 'Logged in as',
    subscriptionSuccess: 'You have been successfully subscribed!',
    reviewSubmitted: 'Thank you for your review',
    orderPlaced: 'ORDER PLACED!'
  }
};
