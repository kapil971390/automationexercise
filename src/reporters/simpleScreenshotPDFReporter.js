const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');

class SimpleScreenshotPDFReporter {
  constructor(options = {}) {
    this.config = {
      outputPath: options.outputPath || './pdf-reports',
      ...options
    };
    this.tests = [];
    console.log('📸 Simple Screenshot PDF Reporter Initialized');
  }

  onBegin(config, suite) {
    console.log('📋 Starting Simple Screenshot PDF Report...');
    this.startTime = new Date();
  }

  onTestEnd(test, result) {
    console.log(`🔍 Processing test: ${test.title}`);
    
    // Collect test data
    const testData = {
      title: test.title,
      status: result.status,
      duration: result.duration,
      error: result.error?.message || null,
      screenshots: []
    };

    // Get screenshots for this test
    const screenshotDir = './test-screenshots';
    
    if (fs.existsSync(screenshotDir)) {
      const allFiles = fs.readdirSync(screenshotDir);
      let testScreenshots = [];
      
      // Match by test type patterns - get key screenshots only
      if (test.title.includes('cart')) {
        testScreenshots = allFiles.filter(file => 
          file.includes('cart-journey-step') && 
          (file.includes('homepage-for-cart') || 
           file.includes('products-page-loaded') || 
           file.includes('after-add-first-product') ||
           file.includes('success-cart-with-products'))
        );
      } else if (test.title.includes('login')) {
        testScreenshots = allFiles.filter(file => 
          file.includes('login-journey-step') && 
          (file.includes('homepage-before-login') || 
           file.includes('login-signup-page-loaded') || 
           file.includes('after-filling-login-email') ||
           file.includes('after-login-submit'))
        );
      } else if (test.title.includes('user journey')) {
        testScreenshots = allFiles.filter(file => 
          file.includes('full-user-journey-step') && 
          (file.includes('homepage-initial-load') || 
           file.includes('after-navigation-to-products') || 
           file.includes('after-navigation-to-login') ||
           file.includes('subscription-section-visible'))
        );
      }
      
      // Sort screenshots
      testScreenshots = testScreenshots
        .map(file => ({
          name: file,
          path: path.join(screenshotDir, file),
          stepNumber: this.extractStepNumber(file),
          description: this.getSimpleDescription(file)
        }))
        .sort((a, b) => a.stepNumber - b.stepNumber);

      testData.screenshots = testScreenshots;
      console.log(`📸 Found ${testScreenshots.length} key screenshots for: ${test.title}`);
    }

    this.tests.push(testData);
  }

  extractStepNumber(filename) {
    const stepMatch = filename.match(/step-(\d+)/);
    return stepMatch ? parseInt(stepMatch[1]) : 999;
  }

  getSimpleDescription(filename) {
    // Simple page descriptions
    if (filename.includes('homepage')) return 'Homepage';
    if (filename.includes('products-page')) return 'Products Page';
    if (filename.includes('login-signup-page')) return 'Login/Signup Page';
    if (filename.includes('cart-page')) return 'Cart Page';
    if (filename.includes('subscription')) return 'Newsletter Subscription';
    if (filename.includes('after-add')) return 'Product Added';
    if (filename.includes('after-login')) return 'After Login';
    if (filename.includes('after-filling')) return 'Form Filled';
    
    return 'Test Step';
  }

  onEnd() {
    console.log('🎨 Generating Simple Screenshot PDF...');
    this.generateSimplePDF();
  }

  generateSimplePDF() {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;

      // Title page
      pdf.setFontSize(24);
      pdf.text('Test Screenshot Report', pageWidth / 2, 50, { align: 'center' });
      
      pdf.setFontSize(14);
      const date = new Date().toLocaleDateString();
      pdf.text(`Generated: ${date}`, pageWidth / 2, 80, { align: 'center' });
      
      const totalTests = this.tests.length;
      const passedTests = this.tests.filter(t => t.status === 'passed').length;
      const totalScreenshots = this.tests.reduce((sum, test) => sum + test.screenshots.length, 0);
      
      pdf.setFontSize(12);
      pdf.text(`Total Tests: ${totalTests}`, pageWidth / 2, 110, { align: 'center' });
      pdf.text(`Passed: ${passedTests}`, pageWidth / 2, 125, { align: 'center' });
      pdf.text(`Screenshots: ${totalScreenshots}`, pageWidth / 2, 140, { align: 'center' });

      let pageCount = 1;

      // Process each test
      this.tests.forEach((test) => {
        console.log(`📋 Adding ${test.screenshots.length} screenshots for: ${test.title}`);
        
        // Add each screenshot on separate page
        test.screenshots.forEach((screenshot) => {
          if (fs.existsSync(screenshot.path)) {
            pdf.addPage();
            pageCount++;
            
            try {
              // Page header
              pdf.setFontSize(16);
              pdf.text(screenshot.description, pageWidth / 2, 25, { align: 'center' });
              
              pdf.setFontSize(10);
              pdf.text(`Test: ${this.truncateText(test.title, 60)}`, pageWidth / 2, 35, { align: 'center' });
              pdf.text(`Step ${screenshot.stepNumber}`, pageWidth / 2, 42, { align: 'center' });
              
              // Add screenshot - single screenshot per page
              const imageData = fs.readFileSync(screenshot.path, { encoding: 'base64' });
              const imgFormat = 'PNG';
              
              // Calculate size to fit full page
              const maxWidth = pageWidth - 2 * margin;
              const maxHeight = pageHeight - 70; // Space for header
              
              // Maintain aspect ratio
              let imgWidth = maxWidth;
              let imgHeight = imgWidth * (9/16); // Standard screen ratio
              
              // If too tall, scale by height
              if (imgHeight > maxHeight) {
                imgHeight = maxHeight;
                imgWidth = imgHeight * (16/9);
              }
              
              // Center the image
              const xPos = (pageWidth - imgWidth) / 2;
              const yPos = 50;
              
              pdf.addImage(imageData, imgFormat, xPos, yPos, imgWidth, imgHeight);
              
              // Page footer
              pdf.setFontSize(8);
              pdf.text(`Page ${pageCount}`, pageWidth - margin - 10, pageHeight - 5);
              
              console.log(`✅ Added: ${screenshot.description}`);
              
            } catch (error) {
              console.log(`❌ Error adding ${screenshot.name}:`, error.message);
              
              pdf.setFontSize(14);
              pdf.setTextColor(255, 0, 0);
              pdf.text('Error loading screenshot', pageWidth / 2, pageHeight / 2, { align: 'center' });
              pdf.setTextColor(0, 0, 0);
            }
          }
        });
      });

      // Save PDF
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
      const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      const filename = `simple-test-report-${timestamp}-${timeStr}.pdf`;
      const outputPath = path.join(this.config.outputPath, filename);
      
      if (!fs.existsSync(this.config.outputPath)) {
        fs.mkdirSync(this.config.outputPath, { recursive: true });
      }

      pdf.save(outputPath);
      
      console.log('✅ Simple Screenshot PDF Generated!');
      console.log(`📊 Report: ${path.resolve(outputPath)}`);
      console.log(`📄 Total Pages: ${pageCount}`);
      console.log(`🔗 Open: file://${path.resolve(outputPath)}`);
      
    } catch (error) {
      console.error('❌ Error generating simple PDF:', error);
    }
  }

  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}

module.exports = SimpleScreenshotPDFReporter;
