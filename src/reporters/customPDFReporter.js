const { PDFReportGenerator } = require('../utils/pdfReportGenerator');
const path = require('path');
const fs = require('fs');

class CustomPDFReporter {
  constructor() {
    this.testResults = [];
    this.startTime = new Date();
    this.endTime = new Date();
    this.config = null;
    this.screenshotDir = 'test-screenshots';
    this.reportDir = 'pdf-reports';

    // Create directories if they don't exist
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
    if (!fs.existsSync(this.reportDir)) {
      fs.mkdirSync(this.reportDir, { recursive: true });
    }
  }

  onBegin(config, suite) {
    this.config = config;
    this.startTime = new Date();
    console.log(`🚀 Starting test execution with ${suite.allTests().length} tests`);
    console.log(`📁 Screenshots will be saved to: ${path.resolve(this.screenshotDir)}`);
  }

  async onTestEnd(test, result) {
    const testName = test.title;
    const suiteName = this.getSuiteName(test);
    const status = result.status;
    const duration = result.duration;
    
    console.log(`🔍 Processing test: ${testName}`);
    console.log(`📸 Available attachments: ${result.attachments?.length || 0}`);
    
    // Capture screenshot for each test (passed or failed)
    let screenshotPath;
    
    // First check for Playwright screenshots in attachments
    if (result.attachments && result.attachments.length > 0) {
      const screenshot = result.attachments.find(a => a.name === 'screenshot' || a.contentType?.includes('image'));
      if (screenshot && screenshot.path) {
        screenshotPath = screenshot.path;
        console.log(`📸 Found Playwright screenshot: ${screenshotPath}`);
      }
    }
    
    // If no Playwright screenshot, look for our custom screenshots
    if (!screenshotPath) {
      // Extract key words from test name for matching
      const testWords = testName.toLowerCase().split(' ').filter(word => word.length > 2);
      const suiteWords = suiteName.toLowerCase().split(' ').filter(word => word.length > 2);
      
      console.log(`🔍 Looking for screenshots with test words: ${testWords.join(', ')}`);
      
      try {
        const files = fs.readdirSync(this.screenshotDir);
        console.log(`📁 Available screenshots: ${files.length}`);
        
        // Look for screenshots that contain key words from the test
        const matchingScreenshots = files.filter(file => {
          const fileName = file.toLowerCase();
          // Check if filename contains test-related words
          const hasTestWords = testWords.some(word => fileName.includes(word));
          const hasSuiteWords = suiteWords.some(word => fileName.includes(word));
          
          if (hasTestWords && hasSuiteWords && file.endsWith('.png')) {
            console.log(`📸 Found matching screenshot: ${file}`);
            return true;
          }
          return false;
        });
        
        console.log(`📸 Total matching screenshots: ${matchingScreenshots.length}`);
        
        if (matchingScreenshots.length > 0) {
          // Use the first screenshot found (preferably one that shows final state)
          const finalScreenshot = matchingScreenshots.find(file => 
            file.includes('current-state') || file.includes('loaded') || file.includes('completed')
          ) || matchingScreenshots[0];
          
          screenshotPath = path.join(this.screenshotDir, finalScreenshot);
          console.log(`📸 Selected screenshot: ${finalScreenshot}`);
        } else {
          // Fallback: just look for any screenshot with homepage in name
          const fallbackScreenshots = files.filter(file => 
            file.toLowerCase().includes('homepage') && file.endsWith('.png')
          );
          
          if (fallbackScreenshots.length > 0) {
            screenshotPath = path.join(this.screenshotDir, fallbackScreenshots[0]);
            console.log(`📸 Using fallback screenshot: ${fallbackScreenshots[0]}`);
          }
        }
      } catch (error) {
        console.warn(`⚠️  Could not search for screenshots: ${error}`);
      }
    }

    // Create test result object
    const testResult = {
      testName,
      status,
      duration,
      suite: suiteName,
      screenshot: screenshotPath,
      error: result.error ? result.error.message : undefined
    };

    this.testResults.push(testResult);
    
    console.log(`📝 Test recorded: ${testName} - ${status} (${(duration / 1000).toFixed(2)}s)`);
    if (screenshotPath) {
      console.log(`📸 Screenshot attached: ${screenshotPath}`);
    } else {
      console.log(`⚠️  No screenshot found for test: ${testName}`);
    }
  }

  async onEnd(result) {
    this.endTime = new Date();
    
    console.log('🎯 Generating PDF test report...');
    console.log(`📊 Total tests processed: ${this.testResults.length}`);
    
    // Debug: List all test results and their screenshots
    this.testResults.forEach((test, index) => {
      console.log(`📋 Test ${index + 1}: ${test.testName}`);
      console.log(`   📸 Screenshot: ${test.screenshot || 'None'}`);
      if (test.screenshot) {
        const exists = fs.existsSync(test.screenshot);
        console.log(`   ✅ File exists: ${exists}`);
      }
    });
    
    // Calculate summary statistics
    const summary = this.generateTestSummary();
    
    // Generate PDF report
    const pdfGenerator = new PDFReportGenerator();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const reportPath = path.join(this.reportDir, `test-report-${timestamp}.pdf`);
    
    try {
      await pdfGenerator.generateReport(summary, this.testResults, reportPath);
      
      console.log('🎉 PDF Report Generated Successfully!');
      console.log(`📊 Report saved to: ${path.resolve(reportPath)}`);
      console.log(`📈 Summary: ${summary.passedTests}/${summary.totalTests} tests passed (${((summary.passedTests / summary.totalTests) * 100).toFixed(1)}%)`);
      
      // Also log the path for easy access
      console.log(`\n🔗 Open report: file://${path.resolve(reportPath)}`);
      
    } catch (error) {
      console.error('❌ Failed to generate PDF report:', error);
    }
  }

  generateTestSummary() {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(t => t.status === 'passed').length;
    const failedTests = this.testResults.filter(t => t.status === 'failed').length;
    const skippedTests = this.testResults.filter(t => t.status === 'skipped').length;
    const totalDuration = this.testResults.reduce((sum, t) => sum + t.duration, 0);
    
    return {
      totalTests,
      passedTests,
      failedTests,
      skippedTests,
      totalDuration,
      startTime: this.startTime,
      endTime: this.endTime,
      projectName: this.config?.projects?.[0]?.name || 'Automation Exercise Tests',
      environment: process.env.NODE_ENV || 'test'
    };
  }

  getSuiteName(test) {
    const suite = test.parent;
    return suite?.title || 'Unnamed Suite';
  }

  printsToStdio() {
    return false; // We handle our own console output
  }
}

module.exports = CustomPDFReporter;
// test is modified