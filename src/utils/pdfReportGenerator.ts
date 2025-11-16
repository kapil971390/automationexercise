import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';

export interface TestResult {
  testName: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  screenshot?: string;
  error?: string;
  suite: string;
}

export interface TestSummary {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  totalDuration: number;
  startTime: Date;
  endTime: Date;
  projectName: string;
  environment: string;
}

export class PDFReportGenerator {
  private doc: jsPDF;
  private pageHeight: number = 297; // A4 height in mm
  private pageWidth: number = 210; // A4 width in mm
  private margin: number = 20;
  private currentY: number = 20;
  private pageNumber: number = 1;

  constructor() {
    this.doc = new jsPDF('p', 'mm', 'a4');
  }

  /**
   * Generate a complete PDF test report
   */
  async generateReport(
    summary: TestSummary,
    results: TestResult[],
    outputPath: string
  ): Promise<void> {
    console.log('🎨 Generating unique PDF test report...');

    // Create cover page
    this.createCoverPage(summary);
    
    // Create test summary page
    this.createTestSummaryPage(summary, results);
    
    // Create detailed results pages with screenshots
    await this.createDetailedResultsPages(results);
    
    // Add footer to all pages
    this.addFooterToAllPages();
    
    // Save the PDF
    this.doc.save(outputPath);
    console.log(`✅ PDF report generated: ${outputPath}`);
  }

  /**
   * Create an attractive cover page
   */
  private createCoverPage(summary: TestSummary): void {
    // Header background with gradient effect
    this.doc.setFillColor(41, 128, 185); // Professional blue
    this.doc.rect(0, 0, this.pageWidth, 60, 'F');
    
    // Add decorative elements
    this.doc.setFillColor(52, 152, 219);
    this.doc.circle(200, 10, 15, 'F');
    this.doc.circle(10, 50, 8, 'F');
    
    // Main title
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(28);
    this.doc.text('Test Automation Report', this.pageWidth / 2, 35, { align: 'center' });
    
    // Subtitle
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(summary.projectName, this.pageWidth / 2, 45, { align: 'center' });

    // Reset color and position
    this.doc.setTextColor(0, 0, 0);
    this.currentY = 80;

    // Test summary cards
    this.createSummaryCards(summary);
    
    // Execution details
    this.createExecutionDetails(summary);
    
    // Add new page for detailed results
    this.addNewPage();
  }

  /**
   * Create summary cards with test statistics
   */
  private createSummaryCards(summary: TestSummary): void {
    const cardWidth = 40;
    const cardHeight = 30;
    const startX = 25;
    const startY = this.currentY;

    // Total Tests Card
    this.createCard(startX, startY, cardWidth, cardHeight, 'Total Tests', summary.totalTests.toString(), '#3498db');
    
    // Passed Tests Card
    this.createCard(startX + 50, startY, cardWidth, cardHeight, 'Passed', summary.passedTests.toString(), '#2ecc71');
    
    // Failed Tests Card
    this.createCard(startX + 100, startY, cardWidth, cardHeight, 'Failed', summary.failedTests.toString(), '#e74c3c');
    
    // Success Rate Card
    const successRate = ((summary.passedTests / summary.totalTests) * 100).toFixed(1);
    this.createCard(startX + 150, startY, cardWidth, cardHeight, 'Success Rate', `${successRate}%`, '#f39c12');

    this.currentY += cardHeight + 20;
  }

  /**
   * Create a styled card for statistics
   */
  private createCard(x: number, y: number, width: number, height: number, title: string, value: string, color: string): void {
    // Convert hex color to RGB
    const rgb = this.hexToRgb(color);
    
    // Card background
    this.doc.setFillColor(rgb.r, rgb.g, rgb.b);
    this.doc.roundedRect(x, y, width, height, 3, 3, 'F');
    
    // Card border
    this.doc.setDrawColor(200, 200, 200);
    this.doc.roundedRect(x, y, width, height, 3, 3, 'S');
    
    // Title
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(10);
    this.doc.text(title, x + width/2, y + 10, { align: 'center' });
    
    // Value
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(16);
    this.doc.text(value, x + width/2, y + 22, { align: 'center' });
    
    // Reset color
    this.doc.setTextColor(0, 0, 0);
  }

  /**
   * Create execution details section
   */
  private createExecutionDetails(summary: TestSummary): void {
    // Section header
    this.doc.setFillColor(236, 240, 241);
    this.doc.rect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, 8, 'F');
    
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(12);
    this.doc.text('Execution Details', this.margin + 5, this.currentY + 6);
    
    this.currentY += 15;
    
    // Details
    const details = [
      ['Environment:', summary.environment],
      ['Start Time:', summary.startTime.toLocaleString()],
      ['End Time:', summary.endTime.toLocaleString()],
      ['Total Duration:', `${(summary.totalDuration / 1000).toFixed(2)}s`],
    ];
    
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(10);
    
    details.forEach(([label, value]) => {
      this.doc.setFont('helvetica', 'bold');
      this.doc.text(label, this.margin, this.currentY);
      this.doc.setFont('helvetica', 'normal');
      this.doc.text(value, this.margin + 30, this.currentY);
      this.currentY += 6;
    });
  }

  /**
   * Create test summary page with detailed list
   */
  private createTestSummaryPage(summary: TestSummary, results: TestResult[]): void {
    // Page header
    this.createPageHeader('Test Summary');
    
    // Group tests by suite
    const testsBySuite = results.reduce((acc, test) => {
      if (!acc[test.suite]) acc[test.suite] = [];
      acc[test.suite].push(test);
      return acc;
    }, {} as Record<string, TestResult[]>);

    Object.entries(testsBySuite).forEach(([suiteName, tests]) => {
      // Suite header
      this.doc.setFillColor(52, 73, 94);
      this.doc.rect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, 8, 'F');
      
      this.doc.setTextColor(255, 255, 255);
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(11);
      this.doc.text(suiteName, this.margin + 2, this.currentY + 6);
      
      this.doc.setTextColor(0, 0, 0);
      this.currentY += 12;
      
      // Test list
      tests.forEach((test, index) => {
        if (this.currentY > this.pageHeight - 40) {
          this.addNewPage();
          this.createPageHeader('Test Summary (continued)');
        }
        
        const statusColor = this.getStatusColor(test.status);
        const statusIcon = this.getStatusIcon(test.status);
        
        // Status indicator
        this.doc.setFillColor(...statusColor);
        this.doc.circle(this.margin + 3, this.currentY + 2, 2, 'F');
        
        // Test details
        this.doc.setFont('helvetica', 'normal');
        this.doc.setFontSize(9);
        this.doc.text(`${statusIcon} ${test.testName}`, this.margin + 8, this.currentY + 3);
        this.doc.text(`${(test.duration / 1000).toFixed(2)}s`, this.pageWidth - this.margin - 20, this.currentY + 3, { align: 'right' });
        
        this.currentY += 6;
      });
      
      this.currentY += 5; // Space between suites
    });
    
    this.addNewPage();
  }

  /**
   * Create detailed results pages with screenshots
   */
  private async createDetailedResultsPages(results: TestResult[]): Promise<void> {
    this.createPageHeader('Detailed Test Results');
    
    for (const result of results) {
      if (this.currentY > this.pageHeight - 60) {
        this.addNewPage();
        this.createPageHeader('Detailed Test Results (continued)');
      }
      
      await this.createTestResultCard(result);
    }
  }

  /**
   * Create a detailed card for each test result
   */
  private async createTestResultCard(result: TestResult): Promise<void> {
    const cardHeight = 40;
    const cardY = this.currentY;
    
    // Card background
    this.doc.setFillColor(249, 249, 249);
    this.doc.rect(this.margin, cardY, this.pageWidth - 2 * this.margin, cardHeight, 'F');
    
    // Card border with status color
    const statusColor = this.getStatusColor(result.status);
    this.doc.setDrawColor(...statusColor);
    this.doc.setLineWidth(0.5);
    this.doc.rect(this.margin, cardY, this.pageWidth - 2 * this.margin, cardHeight, 'S');
    
    // Status indicator bar
    this.doc.setFillColor(...statusColor);
    this.doc.rect(this.margin, cardY, 3, cardHeight, 'F');
    
    // Test name
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(11);
    this.doc.setTextColor(0, 0, 0);
    this.doc.text(result.testName, this.margin + 8, cardY + 8);
    
    // Status and duration
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9);
    this.doc.text(`Status: ${result.status.toUpperCase()}`, this.margin + 8, cardY + 16);
    this.doc.text(`Duration: ${(result.duration / 1000).toFixed(2)}s`, this.margin + 8, cardY + 22);
    this.doc.text(`Suite: ${result.suite}`, this.margin + 8, cardY + 28);
    
    // Add error message if failed
    if (result.status === 'failed' && result.error) {
      this.doc.setFontSize(8);
      this.doc.setTextColor(231, 76, 60);
      const errorText = result.error.substring(0, 100) + (result.error.length > 100 ? '...' : '');
      this.doc.text(`Error: ${errorText}`, this.margin + 8, cardY + 35);
      this.doc.setTextColor(0, 0, 0);
    }
    
    // Add screenshot if available
    if (result.screenshot && fs.existsSync(result.screenshot)) {
      await this.addScreenshot(result.screenshot, this.pageWidth - this.margin - 50, cardY + 5, 45, 30);
    }
    
    this.currentY += cardHeight + 5;
  }

  /**
   * Add screenshot to PDF
   */
  private async addScreenshot(imagePath: string, x: number, y: number, width: number, height: number): Promise<void> {
    try {
      const imageData = fs.readFileSync(imagePath);
      const base64 = Buffer.from(imageData).toString('base64');
      const format = path.extname(imagePath).toLowerCase() === '.png' ? 'PNG' : 'JPEG';
      
      this.doc.addImage(base64, format, x, y, width, height);
    } catch (error) {
      console.warn(`⚠️  Could not add screenshot: ${imagePath}`);
    }
  }

  /**
   * Create page header
   */
  private createPageHeader(title: string): void {
    this.doc.setFillColor(41, 128, 185);
    this.doc.rect(0, 0, this.pageWidth, 15, 'F');
    
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(12);
    this.doc.text(title, this.margin, 10);
    
    // Page number
    this.doc.text(`Page ${this.pageNumber}`, this.pageWidth - this.margin, 10, { align: 'right' });
    
    this.doc.setTextColor(0, 0, 0);
    this.currentY = 25;
  }

  /**
   * Add new page
   */
  private addNewPage(): void {
    this.doc.addPage();
    this.pageNumber++;
    this.currentY = 20;
  }

  /**
   * Add footer to all pages
   */
  private addFooterToAllPages(): void {
    const pageCount = this.doc.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
      this.doc.setPage(i);
      
      // Footer line
      this.doc.setDrawColor(200, 200, 200);
      this.doc.line(this.margin, this.pageHeight - 15, this.pageWidth - this.margin, this.pageHeight - 15);
      
      // Footer text
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(8);
      this.doc.setTextColor(128, 128, 128);
      
      const timestamp = new Date().toLocaleString();
      this.doc.text(`Generated on ${timestamp}`, this.margin, this.pageHeight - 10);
      this.doc.text('Automation Test Report by Kapil', this.pageWidth - this.margin, this.pageHeight - 10, { align: 'right' });
    }
  }

  /**
   * Utility methods
   */
  private getStatusColor(status: string): [number, number, number] {
    switch (status) {
      case 'passed': return [46, 204, 113]; // Green
      case 'failed': return [231, 76, 60];  // Red
      case 'skipped': return [241, 196, 15]; // Yellow
      default: return [149, 165, 166]; // Gray
    }
  }

  private getStatusIcon(status: string): string {
    switch (status) {
      case 'passed': return '✓';
      case 'failed': return '✗';
      case 'skipped': return '⊝';
      default: return '?';
    }
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }
}
