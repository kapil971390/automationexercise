const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');

class WorkingPDFReporter {
  constructor(options = {}) {
    this.config = {
      outputPath: options.outputPath || './pdf-reports',
      ...options
    };
    this.tests = [];
    console.log('🎯 Working PDF Reporter Initialized');
  }

  onBegin(config, suite) {
    console.log('📋 Starting Working PDF Report Generation...');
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

    // Get step-by-step screenshots for this test
    const screenshotDir = './test-screenshots';
    
    if (fs.existsSync(screenshotDir)) {
      const allFiles = fs.readdirSync(screenshotDir);
      let testScreenshots = [];
      
      // Match by test type patterns
      if (test.title.includes('cart')) {
        testScreenshots = allFiles.filter(file => file.includes('cart-journey-step'));
      } else if (test.title.includes('login')) {
        testScreenshots = allFiles.filter(file => file.includes('login-journey-step'));
      } else if (test.title.includes('user journey')) {
        testScreenshots = allFiles.filter(file => file.includes('full-user-journey-step'));
      }
      
      // Sort screenshots by step number
      testScreenshots = testScreenshots
        .map(file => ({
          name: file,
          path: path.join(screenshotDir, file),
          stepNumber: this.extractStepNumber(file)
        }))
        .sort((a, b) => a.stepNumber - b.stepNumber);

      testData.screenshots = testScreenshots;
      console.log(`📸 Found ${testScreenshots.length} screenshots for: ${test.title}`);
    }

    this.tests.push(testData);
  }

  extractStepNumber(filename) {
    const stepMatch = filename.match(/step-(\d+)/);
    return stepMatch ? parseInt(stepMatch[1]) : 999;
  }

  onEnd() {
    console.log('🎨 Generating Working PDF with A4 Screenshots...');
    this.generatePDF();
  }

  generatePDF() {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 15;

      // Title page
      pdf.setFontSize(20);
      pdf.text('Test Execution Report', pageWidth / 2, 50, { align: 'center' });
      
      pdf.setFontSize(12);
      const date = new Date().toLocaleDateString();
      const time = new Date().toLocaleTimeString();
      pdf.text(`Generated: ${date} ${time}`, pageWidth / 2, 70, { align: 'center' });
      
      const totalTests = this.tests.length;
      const passedTests = this.tests.filter(t => t.status === 'passed').length;
      const totalScreenshots = this.tests.reduce((sum, test) => sum + test.screenshots.length, 0);
      
      pdf.text(`Tests: ${totalTests} | Passed: ${passedTests} | Screenshots: ${totalScreenshots}`, pageWidth / 2, 90, { align: 'center' });

      let screenshotCount = 0;
      const MAX_SCREENSHOTS = 30; // Limit screenshots to prevent memory issues

      // Process each test
      this.tests.forEach((test) => {
        console.log(`📋 Adding screenshots for: ${test.title}`);
        
        // Add each screenshot on new page (limit to prevent memory issues)
        test.screenshots.slice(0, 10).forEach((screenshot, index) => { // Max 10 per test
          if (screenshotCount >= MAX_SCREENSHOTS) return;
          
          if (fs.existsSync(screenshot.path)) {
            pdf.addPage();
            
            try {
              // Page title
              pdf.setFontSize(12);
              const titleText = `Step ${screenshot.stepNumber}: ${this.getStepDescription(screenshot.name)}`;
              const wrappedTitle = this.wrapText(titleText, 50);
              pdf.text(wrappedTitle, pageWidth / 2, 20, { align: 'center' });
              
              pdf.setFontSize(8);
              const wrappedTest = this.wrapText(test.title, 60);
              pdf.text(`Test: ${wrappedTest}`, pageWidth / 2, 28, { align: 'center' });
              
              // Add screenshot with reduced size
              const imageData = fs.readFileSync(screenshot.path, { encoding: 'base64' });
              const imgFormat = 'PNG';
              
              // Smaller image size to reduce memory usage
              const maxWidth = pageWidth - 4 * margin; // Smaller margins
              const maxHeight = pageHeight - 80; // More space for title
              
              let imgWidth = maxWidth;
              let imgHeight = imgWidth * (9/16);
              
              if (imgHeight > maxHeight) {
                imgHeight = maxHeight;
                imgWidth = imgHeight * (16/9);
              }
              
              const xPos = (pageWidth - imgWidth) / 2;
              const yPos = 40;
              
              // Add image with quality optimization
              pdf.addImage(imageData, imgFormat, xPos, yPos, imgWidth, imgHeight, '', 'FAST');
              
              screenshotCount++;
              console.log(`✅ Added screenshot ${screenshotCount}: ${screenshot.name}`);
              
            } catch (error) {
              console.log(`❌ Error adding screenshot ${screenshot.name}:`, error.message);
              
              pdf.setFontSize(10);
              pdf.setTextColor(255, 0, 0);
              pdf.text(`Error: ${screenshot.name}`, pageWidth / 2, pageHeight / 2, { align: 'center' });
              pdf.setTextColor(0, 0, 0);
            }
          }
        });
      });

      // Save PDF
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
      const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      const filename = `test-report-${timestamp}-${timeStr}.pdf`;
      const outputPath = path.join(this.config.outputPath, filename);
      
      if (!fs.existsSync(this.config.outputPath)) {
        fs.mkdirSync(this.config.outputPath, { recursive: true });
      }

      pdf.save(outputPath);
      
      console.log('✅ Working PDF Report Generated!');
      console.log(`📊 Report: ${path.resolve(outputPath)}`);
      console.log(`📸 Screenshots included: ${screenshotCount}/${totalScreenshots}`);
      console.log(`🔗 Open: file://${path.resolve(outputPath)}`);
      
    } catch (error) {
      console.error('❌ Error generating PDF:', error);
    }
  }

  wrapText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  getStepDescription(filename) {
    const name = filename
      .replace(/^.*?step-\d+-/, '')
      .replace(/\.(png|jpg|jpeg)$/i, '')
      .replace(/-/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
    return name;
  }
}

module.exports = WorkingPDFReporter;
