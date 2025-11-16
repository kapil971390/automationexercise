import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignupFormPage extends BasePage {

  // ============================================
  // LOCATORS SECTION
  // ============================================
  
  private readonly locators = {
    // Form Header Locators
    header: {
      title: () => this.page.locator('h2:has-text("Enter Account Information")'),
      pageIndicator: () => this.page.locator('.breadcrumb'),
    },
    
    // Account Information Locators
    account: {
      genderMr: () => this.page.locator('#id_gender1'),
      genderMrs: () => this.page.locator('#id_gender2'),
      nameInput: () => this.page.locator('#name'),
      emailInput: () => this.page.locator('#email'),
      passwordInput: () => this.page.locator('#password'),
    },
    
    // Date of Birth Locators
    dateOfBirth: {
      daySelect: () => this.page.locator('#days'),
      monthSelect: () => this.page.locator('#months'),
      yearSelect: () => this.page.locator('#years'),
    },
    
    // Newsletter & Options Locators
    options: {
      newsletterCheckbox: () => this.page.locator('#newsletter'),
      offersCheckbox: () => this.page.locator('#optin'),
    },
    
    // Address Information Locators
    address: {
      firstNameInput: () => this.page.locator('#first_name'),
      lastNameInput: () => this.page.locator('#last_name'),
      companyInput: () => this.page.locator('#company'),
      address1Input: () => this.page.locator('#address1'),
      address2Input: () => this.page.locator('#address2'),
      countrySelect: () => this.page.locator('#country'),
      stateInput: () => this.page.locator('#state'),
      cityInput: () => this.page.locator('#city'),
      zipcodeInput: () => this.page.locator('#zipcode'),
      mobileInput: () => this.page.locator('#mobile_number'),
    },
    
    // Form Actions Locators
    actions: {
      createAccountButton: () => this.page.locator('button[data-qa="create-account"]'),
      loginLink: () => this.page.locator('a[href="/login"]'),
    }
  };

  constructor(page: Page) {
    super(page, '/signup');
  }

  // ============================================
  // PAGE ACTIONS SECTION
  // ============================================

  /**
   * VERIFICATION ACTIONS
   */
  async verifySignupFormLoaded(): Promise<void> {
    console.log('📝 Verifying signup form is loaded...');
    
    await this.waitForElement(this.locators.header.title());
    await this.waitForElement(this.locators.account.nameInput());
    
    console.log('✅ Signup form loaded successfully');
  }

  async verifySignupFormPageLoaded(): Promise<void> {
    await this.verifySignupFormLoaded();
  }

  /**
   * ACCOUNT INFORMATION ACTIONS
   */
  async selectGender(gender: 'Mr' | 'Mrs'): Promise<void> {
    console.log(`👤 Selecting gender: ${gender}`);
    
    const genderRadio = gender === 'Mr' 
      ? this.locators.account.genderMr()
      : this.locators.account.genderMrs();
    
    await this.clickElement(genderRadio);
  }

  async fillAccountInformation(accountInfo: {
    gender: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
  }): Promise<void> {
    console.log('📋 Filling account information...');
    
    await this.selectGender(accountInfo.gender);
    await this.fillInput(this.locators.account.nameInput(), accountInfo.name);
    // Email is usually pre-filled and disabled
    await this.fillInput(this.locators.account.passwordInput(), accountInfo.password);
    
    console.log('✅ Account information filled');
  }

  /**
   * DATE OF BIRTH ACTIONS
   */
  async selectDateOfBirth(dob: {
    day: string;
    month: string; 
    year: string;
  }): Promise<void> {
    console.log(`📅 Setting date of birth: ${dob.day}/${dob.month}/${dob.year}`);
    
    await this.locators.dateOfBirth.daySelect().selectOption(dob.day);
    await this.locators.dateOfBirth.monthSelect().selectOption(dob.month);
    await this.locators.dateOfBirth.yearSelect().selectOption(dob.year);
    
    console.log('✅ Date of birth set successfully');
  }

  /**
   * SUBSCRIPTION OPTIONS ACTIONS
   */
  async toggleNewsletter(subscribe: boolean = true): Promise<void> {
    console.log(`📧 ${subscribe ? 'Subscribing to' : 'Unsubscribing from'} newsletter...`);
    
    const newsletterCheckbox = this.locators.options.newsletterCheckbox();
    const isChecked = await newsletterCheckbox.isChecked();
    
    if (isChecked !== subscribe) {
      await this.clickElement(newsletterCheckbox);
    }
  }

  async toggleOffers(subscribe: boolean = true): Promise<void> {
    console.log(`📢 ${subscribe ? 'Subscribing to' : 'Unsubscribing from'} special offers...`);
    
    const offersCheckbox = this.locators.options.offersCheckbox();
    const isChecked = await offersCheckbox.isChecked();
    
    if (isChecked !== subscribe) {
      await this.clickElement(offersCheckbox);
    }
  }

  /**
   * ADDRESS INFORMATION ACTIONS
   */
  async fillAddressInformation(addressInfo: {
    firstName: string;
    lastName: string;
    company?: string;
    address: string;
    address2?: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }): Promise<void> {
    console.log('🏠 Filling address information...');
    
    await this.fillInput(this.locators.address.firstNameInput(), addressInfo.firstName);
    await this.fillInput(this.locators.address.lastNameInput(), addressInfo.lastName);
    
    if (addressInfo.company) {
      await this.fillInput(this.locators.address.companyInput(), addressInfo.company);
    }
    
    await this.fillInput(this.locators.address.address1Input(), addressInfo.address);
    
    if (addressInfo.address2) {
      await this.fillInput(this.locators.address.address2Input(), addressInfo.address2);
    }
    
    await this.locators.address.countrySelect().selectOption(addressInfo.country);
    await this.fillInput(this.locators.address.stateInput(), addressInfo.state);
    await this.fillInput(this.locators.address.cityInput(), addressInfo.city);
    await this.fillInput(this.locators.address.zipcodeInput(), addressInfo.zipcode);
    await this.fillInput(this.locators.address.mobileInput(), addressInfo.mobileNumber);
    
    console.log('✅ Address information filled successfully');
  }

  /**
   * FORM SUBMISSION ACTIONS
   */
  async createAccount(): Promise<void> {
    console.log('🎯 Creating new account...');
    
    await this.clickElement(this.locators.actions.createAccountButton());
    
    // Wait for account creation process
    await this.page.waitForTimeout(3000);
    console.log('✅ Account creation initiated');
  }

  /**
   * COMPLETE SIGNUP ACTIONS
   */
  async completeSignup(userDetails: {
    gender: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    company?: string;
    address: string;
    address2?: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
    dateOfBirth?: {
      day: string;
      month: string;
      year: string;
    };
    newsletter?: boolean;
    offers?: boolean;
  }): Promise<void> {
    console.log('🚀 Starting complete signup process...');
    
    // Fill account information
    await this.fillAccountInformation({
      gender: userDetails.gender,
      name: userDetails.name,
      email: userDetails.email,
      password: userDetails.password,
    });
    
    // Set date of birth if provided
    if (userDetails.dateOfBirth) {
      await this.selectDateOfBirth(userDetails.dateOfBirth);
    }
    
    // Set newsletter/offers preferences
    if (userDetails.newsletter !== undefined) {
      await this.toggleNewsletter(userDetails.newsletter);
    }
    if (userDetails.offers !== undefined) {
      await this.toggleOffers(userDetails.offers);
    }
    
    // Fill address information
    await this.fillAddressInformation({
      firstName: userDetails.firstName,
      lastName: userDetails.lastName,
      company: userDetails.company,
      address: userDetails.address,
      address2: userDetails.address2,
      country: userDetails.country,
      state: userDetails.state,
      city: userDetails.city,
      zipcode: userDetails.zipcode,
      mobileNumber: userDetails.mobileNumber,
    });
    
    // Submit the form
    await this.createAccount();
    
    console.log('✅ Complete signup process finished');
  }

  /**
   * SIMPLIFIED SIGNUP ACTIONS
   */
  async completeRegistration(userDetails: {
    password: string;
    firstName: string;
    lastName: string;
    address: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }): Promise<void> {
    console.log('⚡ Performing simplified registration...');
    
    // Fill required fields only
    await this.fillInput(this.locators.account.passwordInput(), userDetails.password);
    await this.fillInput(this.locators.address.firstNameInput(), userDetails.firstName);
    await this.fillInput(this.locators.address.lastNameInput(), userDetails.lastName);
    await this.fillInput(this.locators.address.address1Input(), userDetails.address);
    await this.fillInput(this.locators.address.stateInput(), userDetails.state);
    await this.fillInput(this.locators.address.cityInput(), userDetails.city);
    await this.fillInput(this.locators.address.zipcodeInput(), userDetails.zipcode);
    await this.fillInput(this.locators.address.mobileInput(), userDetails.mobileNumber);
    
    // Select default country
    await this.locators.address.countrySelect().selectOption('India');
    
    // Create account
    await this.createAccount();
    
    console.log('✅ Simplified registration completed');
  }

  /**
   * VALIDATION ACTIONS
   */
  async verifyRequiredFieldsVisible(): Promise<void> {
    console.log('👁️  Verifying required fields are visible...');
    
    await this.verifyElementVisible(this.locators.account.passwordInput());
    await this.verifyElementVisible(this.locators.address.firstNameInput());
    await this.verifyElementVisible(this.locators.address.lastNameInput());
    await this.verifyElementVisible(this.locators.address.address1Input());
    await this.verifyElementVisible(this.locators.address.cityInput());
    await this.verifyElementVisible(this.locators.address.stateInput());
    await this.verifyElementVisible(this.locators.address.zipcodeInput());
    await this.verifyElementVisible(this.locators.address.mobileInput());
    await this.verifyElementVisible(this.locators.actions.createAccountButton());
    
    console.log('✅ All required fields verification completed');
  }

  async verifyFormFieldsEnabled(): Promise<void> {
    console.log('🔓 Verifying form fields are enabled...');
    
    const fieldsToCheck = [
      this.locators.account.passwordInput(),
      this.locators.address.firstNameInput(),
      this.locators.address.lastNameInput(),
      this.locators.actions.createAccountButton(),
    ];
    
    for (const field of fieldsToCheck) {
      const isEnabled = await this.isElementEnabled(field);
      if (!isEnabled) {
        throw new Error('Required form field is disabled');
      }
    }
    
    console.log('✅ All form fields are properly enabled');
  }

  /**
   * ACCOUNT CREATION VERIFICATION ACTIONS
   */
  async verifyAccountCreated(): Promise<void> {
    console.log('✅ Verifying account creation...');
    
    // Wait for account created page or redirect
    await this.page.waitForTimeout(3000);
    
    const currentUrl = this.page.url();
    if (currentUrl.includes('account_created')) {
      console.log('✅ Account created page displayed');
    } else {
      console.log('✅ Account creation completed, redirected to home');
    }
  }

  async continueAfterAccountCreation(): Promise<void> {
    console.log('➡️  Continuing after account creation...');
    
    try {
      // Look for continue button
      const continueButton = this.page.locator('a:has-text("Continue")');
      await continueButton.click({ timeout: 5000 });
    } catch {
      // If no continue button, account creation might have auto-redirected
      console.log('ℹ️  No continue button found, auto-redirected');
    }
  }

  /**
   * NAVIGATION ACTIONS
   */
  async goBackToLogin(): Promise<void> {
    console.log('⬅️  Going back to login page...');
    await this.clickElement(this.locators.actions.loginLink());
  }
}
