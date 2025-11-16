const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');

class SimplifiedPDFReporter {
  constructor(options) {
    this.config = {
      outputPath: options?.outputPath || './pdf-reports',
      ...options
    };
    this.tests = [];
  }

  onBegin(config, suite) {
    console.log('🎯 Starting Simplified PDF Report Generation...');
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

    // Get all step-by-step screenshots for this test
    const screenshotDir = './test-screenshots';
    
    if (fs.existsSync(screenshotDir)) {
      const allFiles = fs.readdirSync(screenshotDir);
      
      // Find screenshots that belong to this test based on test patterns
      let testScreenshots = [];
      
      // Match by test type patterns
      if (test.title.includes('cart')) {
        testScreenshots = allFiles.filter(file => file.includes('cart-journey-step'));
      } else if (test.title.includes('login')) {
        testScreenshots = allFiles.filter(file => file.includes('login-journey-step'));
      } else if (test.title.includes('user journey')) {
        testScreenshots = allFiles.filter(file => file.includes('full-user-journey-step'));
      }
      
      // Sort and map screenshots
      testScreenshots = testScreenshots
        .sort() // Sort by filename to maintain step order
        .map(file => ({
          name: file,
          path: path.join(screenshotDir, file),
          stepNumber: this.extractStepNumber(file)
        }))
        .sort((a, b) => a.stepNumber - b.stepNumber); // Sort by step number

      testData.screenshots = testScreenshots;
      console.log(`📸 Found ${testScreenshots.length} screenshots for test: ${test.title}`);
    }

    this.tests.push(testData);
  }

  extractStepNumber(filename) {
    // Extract step number from filename like "step-01", "step-02", etc.
    const stepMatch = filename.match(/step-(\d+)/);
    return stepMatch ? parseInt(stepMatch[1]) : 999; // Put non-numbered at end
  }

  onEnd(result) {
    console.log('🎨 Generating Simplified PDF Report with A4 Screenshots...');
    this.generateSimplifiedPDF();
  }

  generateSimplifiedPDF() {
    try {
      // Create A4 size PDF (210 x 297 mm)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margin = 15;
      const contentWidth = pageWidth - (2 * margin);
      const maxImageHeight = pageHeight - 60; // Leave space for title and info

      let isFirstPage = true;

      // Title page
      this.addTitlePage(pdf, pageWidth, pageHeight, margin, contentWidth);

      // Process each test
      this.tests.forEach((test, testIndex) => {
        console.log(`📋 Processing Test ${testIndex + 1}: ${test.title}`);
        
        // Add test summary page
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;
        
        this.addTestSummaryPage(pdf, test, pageWidth, pageHeight, margin, contentWidth);

        // Add each screenshot on separate A4 page
        test.screenshots.forEach((screenshot, index) => {
          console.log(`📸 Adding screenshot ${index + 1}/${test.screenshots.length}: ${screenshot.name}`);
          
          if (fs.existsSync(screenshot.path)) {
            pdf.addPage(); // New page for each screenshot
            this.addScreenshotPage(pdf, screenshot, test, pageWidth, pageHeight, margin, maxImageHeight, index + 1);
          } else {
            console.log(`❌ Screenshot not found: ${screenshot.path}`);
          }
        });
      });

      // Save PDF
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').replace(/T/, '_').split('.')[0];
      const filename = `test-report-a4-${timestamp}.pdf`;
      const outputPath = path.join(this.config.outputPath, filename);
      
      // Ensure output directory exists
      if (!fs.existsSync(this.config.outputPath)) {
        fs.mkdirSync(this.config.outputPath, { recursive: true });
      }

      pdf.save(outputPath);
      
      console.log('✅ Simplified PDF Report Generated Successfully!');
      console.log(`📊 Report saved to: ${path.resolve(outputPath)}`);
      console.log(`📈 Total Tests: ${this.tests.length}`);
      console.log(`📸 Total Screenshots: ${this.tests.reduce((sum, test) => sum + test.screenshots.length, 0)}`);
      console.log(`🔗 Open report: file://${path.resolve(outputPath)}`);
      
    } catch (error) {
      console.error('❌ Error generating simplified PDF:', error);
    }
  }

  addTitlePage(pdf, pageWidth, pageHeight, margin, contentWidth) {
    // Title
    pdf.setFontSize(24);
    pdf.setFont(undefined, 'bold');
    pdf.text('Test Execution Report', pageWidth / 2, 40, { align: 'center' });

    // Subtitle
    pdf.setFontSize(16);
    pdf.setFont(undefined, 'normal');
    pdf.text('Step-by-Step Screenshot Documentation', pageWidth / 2, 60, { align: 'center' });

    // Date and summary
    pdf.setFontSize(12);
    const date = new Date().toLocaleDateString();
    const time = new Date().toLocaleTimeString();
    pdf.text(`Generated: ${date} at ${time}`, pageWidth / 2, 80, { align: 'center' });

    // Summary stats
    const totalTests = this.tests.length;
    const passedTests = this.tests.filter(t => t.status === 'passed').length;
    const failedTests = this.tests.filter(t => t.status === 'failed').length;
    const totalScreenshots = this.tests.reduce((sum, test) => sum + test.screenshots.length, 0);

    pdf.text(`Total Tests: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`, pageWidth / 2, 100, { align: 'center' });
    pdf.text(`Total Screenshots: ${totalScreenshots}`, pageWidth / 2, 115, { align: 'center' });

    // Add border
    pdf.setDrawColor(200, 200, 200);
    pdf.rect(margin, margin, contentWidth, pageHeight - 2 * margin);
  }

  addTestSummaryPage(pdf, test, pageWidth, pageHeight, margin, contentWidth) {
    // Test title
    pdf.setFontSize(18);
    pdf.setFont(undefined, 'bold');
    const titleLines = this.wrapText(pdf, test.title, contentWidth, 18);
    let yPos = 30;
    titleLines.forEach(line => {
      pdf.text(line, margin, yPos);
      yPos += 10;
    });

    // Test status
    pdf.setFontSize(14);
    const statusColor = test.status === 'passed' ? [34, 139, 34] : [220, 20, 60];
    pdf.setTextColor(...statusColor);
    pdf.text(`Status: ${test.status.toUpperCase()}`, margin, yPos + 10);

    // Duration
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(12);
    pdf.text(`Duration: ${(test.duration / 1000).toFixed(2)}s`, margin, yPos + 25);

    // Screenshots count
    pdf.text(`Screenshots Captured: ${test.screenshots.length}`, margin, yPos + 40);

    // Error if any
    if (test.error) {
      pdf.setTextColor(220, 20, 60);
      pdf.setFontSize(10);
      const errorLines = this.wrapText(pdf, `Error: ${test.error}`, contentWidth, 10);
      let errorYPos = yPos + 60;
      errorLines.forEach(line => {
        pdf.text(line, margin, errorYPos);
        errorYPos += 6;
      });
    }

    // Screenshot list
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.text('Screenshots in this test:', margin, yPos + 90);

    let listYPos = yPos + 105;
    test.screenshots.slice(0, 15).forEach((screenshot, index) => { // Limit to first 15 for space
      const stepText = `Step ${screenshot.stepNumber}: ${this.getStepDescription(screenshot.name)}`;
      const wrappedSteps = this.wrapText(pdf, `${index + 1}. ${stepText}`, contentWidth - 5, 10);
      wrappedSteps.forEach(line => {
        if (listYPos < pageHeight - 30) {
          pdf.text(line, margin + 5, listYPos);
          listYPos += 6;
        }
      });
    });

    if (test.screenshots.length > 15) {
      pdf.text(`... and ${test.screenshots.length - 15} more screenshots`, margin + 5, listYPos);
    }
  }

  addScreenshotPage(pdf, screenshot, test, pageWidth, pageHeight, margin, maxImageHeight, stepIndex) {
    try {
      // Page title
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      const stepTitle = `Step ${screenshot.stepNumber}: ${this.getStepDescription(screenshot.name)}`;
      const titleLines = this.wrapText(pdf, stepTitle, pageWidth - 2 * margin, 14);
      let yPos = 20;
      titleLines.forEach(line => {
        pdf.text(line, pageWidth / 2, yPos, { align: 'center' });
        yPos += 8;
      });

      // Test info
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      const testTitle = this.truncateText(test.title, 50);
      pdf.text(`Test: ${testTitle}`, pageWidth / 2, yPos + 5, { align: 'center' });
      pdf.text(`Screenshot ${stepIndex} of ${test.screenshots.length}`, pageWidth / 2, yPos + 12, { align: 'center' });

      // Add screenshot image
      const imageData = fs.readFileSync(screenshot.path, { encoding: 'base64' });
      const imgFormat = screenshot.path.toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG';
      
      // Calculate image dimensions to fit A4 page
      // Standard screenshot dimensions are usually 1920x1080 or similar
      const aspectRatio = 16/9; // Assume common screenshot ratio
      let imgWidth = pageWidth - 2 * margin;
      let imgHeight = imgWidth / aspectRatio;
      
      // If height is too big, scale by height instead
      if (imgHeight > maxImageHeight) {
        imgHeight = maxImageHeight;
        imgWidth = imgHeight * aspectRatio;
      }
      
      // Center the image
      const xPos = (pageWidth - imgWidth) / 2;
      const imageYPos = yPos + 20;
      
      pdf.addImage(imageData, imgFormat, xPos, imageYPos, imgWidth, imgHeight);

      // Add timestamp at bottom
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      const timestamp = new Date().toLocaleString();
      pdf.text(`Generated: ${timestamp}`, margin, pageHeight - 10);
      pdf.text(`File: ${screenshot.name}`, margin, pageHeight - 5);

    } catch (error) {
      console.log(`❌ Error adding screenshot ${screenshot.name}:`, error.message);
      
      // Add error placeholder
      pdf.setFontSize(12);
      pdf.setTextColor(220, 20, 60);
      pdf.text(`Error loading screenshot: ${screenshot.name}`, pageWidth / 2, pageHeight / 2, { align: 'center' });
      pdf.text(error.message, pageWidth / 2, pageHeight / 2 + 15, { align: 'center' });
    }
  }

  getStepDescription(filename) {
    // Extract meaningful description from filename
    const name = filename.replace(/^.*?step-\d+-/, '').replace(/\.(png|jpg|jpeg)$/i, '');
    return name
      .replace(/-/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  wrapText(pdf, text, maxWidth, fontSize) {
    pdf.setFontSize(fontSize);
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const textWidth = pdf.getTextWidth(testLine);
      
      if (textWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  }

  truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }

  sanitizeFileName(name) {
    return name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-');
  }
}

module.exports = SimplifiedPDFReporter;
