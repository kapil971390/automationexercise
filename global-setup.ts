import { chromium, FullConfig } from '@playwright/test';
import { SignupLoginPage } from './src/pages/SignupLoginPage';
import { SignupFormPage } from './src/pages/SignupFormPage';

async function globalSetup(config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Generate unique user for this test run
  const timestamp = Date.now();
  const testUser = {
    name: `TestUser${timestamp}`,
    email: `testuser${timestamp}@example.com`,
    password: 'TestPassword123!',
    firstName: `Test${timestamp}`,
    lastName: 'User',
    company: 'Test Company',
    address1: '123 Test Street',
    address2: 'Apartment 1',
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

  console.log('🚀 Starting global setup - Creating test user account...');
  console.log('📧 Test user email:', testUser.email);

  try {
    const signupLoginPage = new SignupLoginPage(page);
    const signupFormPage = new SignupFormPage(page);

    // Navigate to signup page with full URL
    await page.goto('https://www.automationexercise.com/login');
    await signupLoginPage.verifyLoginPageLoaded();

    // Start signup process
    await signupLoginPage.signup(testUser.name, testUser.email);
    await signupFormPage.verifySignupFormPageLoaded();

    // Complete registration
    await signupFormPage.completeSignup({
      gender: 'Mr',
      name: testUser.name,
      email: testUser.email,
      password: testUser.password,
      dateOfBirth: testUser.dateOfBirth,
      newsletter: true,
      offers: false,
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      company: testUser.company,
      address: testUser.address1,
      address2: testUser.address2,
      country: testUser.country,
      state: testUser.state,
      city: testUser.city,
      zipcode: testUser.zipcode,
      mobileNumber: testUser.mobileNumber
    });

    console.log('✅ Account creation completed');

    // Store user credentials in environment for tests to use
    process.env.TEST_USER_EMAIL = testUser.email;
    process.env.TEST_USER_PASSWORD = testUser.password;
    process.env.TEST_USER_NAME = testUser.name;

    // Save to file as backup
    const fs = require('fs');
    if (!fs.existsSync('./test-results')) {
      fs.mkdirSync('./test-results', { recursive: true });
    }
    fs.writeFileSync('./test-results/test-user-credentials.json', JSON.stringify(testUser, null, 2));

    console.log('✅ Test user account created successfully!');

  } catch (error) {
    console.error('❌ Failed to create test user account:', error);
    throw error;
  } finally {
    await browser.close();
  }

  console.log('🎉 Global setup completed - Ready to run tests with shared user account!');
}

export default globalSetup;
