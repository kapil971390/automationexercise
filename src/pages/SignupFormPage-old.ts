import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignupFormPage extends BasePage {
  // Account Information
  private readonly pageTitle: Locator;
  private readonly genderMr: Locator;
  private readonly genderMrs: Locator;
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly dayDropdown: Locator;
  private readonly monthDropdown: Locator;
  private readonly yearDropdown: Locator;
  private readonly newsletterCheckbox: Locator;
  private readonly offersCheckbox: Locator;
  
  // Address Information
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly companyInput: Locator;
  private readonly address1Input: Locator;
  private readonly address2Input: Locator;
  private readonly countryDropdown: Locator;
  private readonly stateInput: Locator;
  private readonly cityInput: Locator;
  private readonly zipcodeInput: Locator;
  private readonly mobileInput: Locator;
  
  // Form actions
  private readonly createAccountButton: Locator;
  private readonly accountCreatedMessage: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    super(page, '/signup');
    
    // Account Information
    this.pageTitle = this.page.locator('.login-form h2 b');
    this.genderMr = this.page.locator('#id_gender1');
    this.genderMrs = this.page.locator('#id_gender2');
    this.nameInput = this.page.locator('[data-qa="name"]');
    this.emailInput = this.page.locator('[data-qa="email"]');
    this.passwordInput = this.page.locator('[data-qa="password"]');
    this.dayDropdown = this.page.locator('[data-qa="days"]');
    this.monthDropdown = this.page.locator('[data-qa="months"]');
    this.yearDropdown = this.page.locator('[data-qa="years"]');
    this.newsletterCheckbox = this.page.locator('#newsletter');
    this.offersCheckbox = this.page.locator('#optin');
    
    // Address Information
    this.firstNameInput = this.page.locator('[data-qa="first_name"]');
    this.lastNameInput = this.page.locator('[data-qa="last_name"]');
    this.companyInput = this.page.locator('[data-qa="company"]');
    this.address1Input = this.page.locator('[data-qa="address"]');
    this.address2Input = this.page.locator('[data-qa="address2"]');
    this.countryDropdown = this.page.locator('[data-qa="country"]');
    this.stateInput = this.page.locator('[data-qa="state"]');
    this.cityInput = this.page.locator('[data-qa="city"]');
    this.zipcodeInput = this.page.locator('[data-qa="zipcode"]');
    this.mobileInput = this.page.locator('[data-qa="mobile_number"]');
    
    // Actions
    this.createAccountButton = this.page.locator('[data-qa="create-account"]');
    this.accountCreatedMessage = this.page.locator('[data-qa="account-created"]');
    this.continueButton = this.page.locator('[data-qa="continue-button"]');
  }

  /**
   * Fill account information
   */
  async fillAccountInformation(accountData: {
    gender: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
    dateOfBirth: { day: string; month: string; year: string };
    newsletter?: boolean;
    offers?: boolean;
  }): Promise<void> {
    // Select gender
    if (accountData.gender === 'Mr') {
      await this.clickElement(this.genderMr);
    } else {
      await this.clickElement(this.genderMrs);
    }
    
    // Fill basic info (name and email might be pre-filled)
    await this.fillInput(this.nameInput, accountData.name);
    await this.fillInput(this.passwordInput, accountData.password);
    
    // Set date of birth
    await this.dayDropdown.selectOption(accountData.dateOfBirth.day);
    await this.monthDropdown.selectOption(accountData.dateOfBirth.month);
    await this.yearDropdown.selectOption(accountData.dateOfBirth.year);
    
    // Handle checkboxes
    if (accountData.newsletter) {
      await this.clickElement(this.newsletterCheckbox);
    }
    
    if (accountData.offers) {
      await this.clickElement(this.offersCheckbox);
    }
  }

  /**
   * Fill address information
   */
  async fillAddressInformation(addressData: {
    firstName: string;
    lastName: string;
    company?: string;
    address1: string;
    address2?: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }): Promise<void> {
    await this.fillInput(this.firstNameInput, addressData.firstName);
    await this.fillInput(this.lastNameInput, addressData.lastName);
    
    if (addressData.company) {
      await this.fillInput(this.companyInput, addressData.company);
    }
    
    await this.fillInput(this.address1Input, addressData.address1);
    
    if (addressData.address2) {
      await this.fillInput(this.address2Input, addressData.address2);
    }
    
    await this.countryDropdown.selectOption(addressData.country);
    await this.fillInput(this.stateInput, addressData.state);
    await this.fillInput(this.cityInput, addressData.city);
    await this.fillInput(this.zipcodeInput, addressData.zipcode);
    await this.fillInput(this.mobileInput, addressData.mobileNumber);
  }

  /**
   * Complete signup process
   */
  async completeSignup(userData: {
    // Account info
    gender: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
    dateOfBirth: { day: string; month: string; year: string };
    newsletter?: boolean;
    offers?: boolean;
    // Address info
    firstName: string;
    lastName: string;
    company?: string;
    address1: string;
    address2?: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }): Promise<void> {
    await this.fillAccountInformation(userData);
    await this.fillAddressInformation(userData);
    await this.clickElement(this.createAccountButton);
  }

  /**
   * Verify signup form page is loaded
   */
  async verifySignupFormPageLoaded(): Promise<void> {
    // Use more specific selector for "Enter Account Information"
    await this.verifyElementVisible(this.page.locator('h2 b').filter({ hasText: 'Enter Account Information' }).first());
    await this.verifyElementVisible(this.createAccountButton);
  }

  /**
   * Verify account created successfully
   */
  async verifyAccountCreated(): Promise<void> {
    await this.verifyElementVisible(this.accountCreatedMessage);
    await this.verifyElementText(this.accountCreatedMessage, 'Account Created!');
    await this.verifyElementVisible(this.continueButton);
  }

  /**
   * Continue after account creation
   */
  async continueAfterAccountCreation(): Promise<void> {
    await this.clickElement(this.continueButton);
    await this.waitForPageLoad();
  }

  /**
   * Get available countries from dropdown
   */
  async getAvailableCountries(): Promise<string[]> {
    const options = await this.countryDropdown.locator('option').allTextContents();
    return options.filter(option => option.trim() !== '');
  }

  /**
   * Set random date of birth (above 18 years)
   */
  async setRandomDateOfBirth(): Promise<{ day: string; month: string; year: string }> {
    const currentYear = new Date().getFullYear();
    const minYear = currentYear - 60;  // Max age 60
    const maxYear = currentYear - 18;  // Min age 18
    
    const year = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1; // Safe day that exists in all months
    
    const dateOfBirth = {
      day: day.toString(),
      month: month.toString(),
      year: year.toString()
    };
    
    await this.dayDropdown.selectOption(dateOfBirth.day);
    await this.monthDropdown.selectOption(dateOfBirth.month);
    await this.yearDropdown.selectOption(dateOfBirth.year);
    
    return dateOfBirth;
  }

  /**
   * Verify form fields are properly filled
   */
  async verifyFormFieldsAreFilled(): Promise<void> {
    // Check that required fields have values
    const nameValue = await this.nameInput.inputValue();
    const passwordValue = await this.passwordInput.inputValue();
    const firstNameValue = await this.firstNameInput.inputValue();
    const lastNameValue = await this.lastNameInput.inputValue();
    
    expect(nameValue).not.toBe('');
    expect(passwordValue).not.toBe('');
    expect(firstNameValue).not.toBe('');
    expect(lastNameValue).not.toBe('');
  }
}
