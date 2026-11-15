import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
    selector: 'app-cheque-book-print',
    templateUrl: './cheque-book-print.component.html',
    styleUrls: ['./cheque-book-print.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ChequeBookPrintComponent implements OnInit {

  chequeValue: any;
  memName: string | null = null;
  memNum: string | null = null;
  accNo: string | null = null;

  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
    // Retrieve data from url params
    this.route.queryParams.subscribe((params) => {
      this.memName = params['MemberName'] || null;
      this.memNum = params['MemNum'] || null;
      this.accNo = params['AccNo'] || null;
      console.log('memname', this.memName,this.memNum,this.accNo);
    });
    const chequeValueString = sessionStorage.getItem('chequeInfo');
    
    if (chequeValueString) {
      this.chequeValue = JSON.parse(chequeValueString);
      console.log('Retrieved chequeValue:', this.chequeValue);
    } else {
      console.log('No data found in sessionStorage.');
    };
  }

  async downloadPDF(): Promise<void> {
    // Custom dimensions for cheque book (8 x 3.5 inches in mm)
    const pageWidth = 202; // 7.9 inches in mm
    const pageHeight = 63.5; // 2.5 inches in mm
    const doc = new jsPDF('l', 'mm', [pageWidth, pageHeight]); // Landscape orientation, custom size

    const elements = document.querySelectorAll('.check');

    for (let i = 0; i < elements.length; i++) {
      const element = elements[i] as HTMLElement;

      // Capture the element as a canvas
      const canvas = await html2canvas(element);
      const imgData = canvas.toDataURL('image/png');

      // Scale canvas image to fit the cheque book page size
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      // Add the image to the PDF
      if (i > 0) {
        doc.addPage();
      }
      const yOffset = (pageHeight - imgHeight) / 2; // Center vertically
      doc.addImage(imgData, 'PNG', 0, yOffset, imgWidth, imgHeight);
    }

    // Save the PDF
    doc.save('cheque-book.pdf');
  }
}
