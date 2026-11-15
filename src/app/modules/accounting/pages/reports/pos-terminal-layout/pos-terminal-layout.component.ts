import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ApplicationCommonService } from 'src/app/services/application-common.service';
@Component({
    selector: 'app-pos-terminal-layout',
    templateUrl: './pos-terminal-layout.component.html',
    styleUrls: ['./pos-terminal-layout.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PosTerminalLayoutComponent implements OnInit {

  fValue: any;
  currentDate: string;
  memName: string | null = null;
  commonData : any; 
  constructor(private route: ActivatedRoute,
    private appCommonService: ApplicationCommonService)
   {
    this.currentDate = '';
   }

  ngOnInit(): void {
    // Retrieve data from url params
    this.route.queryParams.subscribe((params) => {
      this.memName = params['MemberName'] || null;

      //console.log('memname', this.memName);
    });

    this.appCommonService.getApplicationCommonData().subscribe(x => {
      
      this.commonData = x;
      console.log('from common data',this.commonData);
    })
    // Retrieve fValue from sessionStorage
    const fValueString = sessionStorage.getItem('fValue');
    if (fValueString) {
      this.fValue = JSON.parse(fValueString);
      console.log('Retrieved fValue:', this.fValue);
    } else {
      console.log('No data found in sessionStorage.');
    };

    this.getCurrentDate();
  
  }

  getCurrentDate(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-based
    const day = now.getDate().toString().padStart(2, '0');
    this.currentDate = `${day}-${month}-${year}`; // Format: YYYY-MM-DD
  }

  posPrint() {
    const containerElement = document.querySelector('.container');
  
    if (!containerElement) {
      console.error('Container element not found');
      return;
    }
  
    // Inject styles tailored for POS printing
    const printWindow = window.open('', '_blank', 'width=300,height=600');
  
    if (printWindow) {
      printWindow.document.open();
  
      // Write content with POS-specific styles
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Receipt</title>
            <style>
              body {
                margin: 0;
                font-family: 'Courier New', monospace; /* Common font for POS printers */
                font-size: 12px;
              }
              .container {
                width: 58mm; /* Adjust to POS printer width */
                margin: 0 auto;
                text-align: left;
              }
              .header, .info {
                text-align: center;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 5px;
              }
              th, td {
                border-bottom: 1px dashed #000; /* Dashed border for POS receipts */
                padding: 2px;
                text-align: left;
              }
              .total {
                font-weight: bold;
                text-align: right;
              }
              p {
                margin: 2px 0;
              }
            </style>
          </head>
          <body>
            ${containerElement.outerHTML}
          </body>
        </html>
      `);
  
      printWindow.document.close();
  
      // Trigger print and close the window
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  }
  
  
  


  pdfDownload() {
    const containerElement = document.querySelector('.container') as HTMLElement;

    if (!containerElement) {
      console.error('Container element not found');
      return;
    }

    // Use `html2canvas` to render the container with its actual dimensions
    html2canvas(containerElement, {
      scale: 1, // Ensures the output retains original size
      useCORS: true, // Handle cross-origin content if applicable
      allowTaint: true // Allow drawing of tainted elements
    }).then(canvas => {
      // Calculate exact dimensions for PDF
      const imgData = canvas.toDataURL('image/png');
      const containerWidth = containerElement.offsetWidth;
      const containerHeight = containerElement.offsetHeight;

      // Initialize jsPDF with matching page size
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [containerWidth, containerHeight] // Set custom format matching container size
      });

      pdf.addImage(imgData, 'PNG', 0, 0, containerWidth, containerHeight);
      pdf.save('recipt.pdf');
    }).catch(error => {
      console.error('Error generating PDF:', error);
    });
  }
}
