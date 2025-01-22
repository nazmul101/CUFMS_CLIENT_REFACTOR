import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-cheque-book-print',
  templateUrl: './cheque-book-print.component.html',
  styleUrls: ['./cheque-book-print.component.css']
})
export class ChequeBookPrintComponent implements OnInit {

  chequeValue: any;
  memName: string | null = null;
  memNum: string | null = null;

  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
    // Retrieve data from url params
    this.route.queryParams.subscribe((params) => {
      this.memName = params['MemberName'] || null;
      this.memNum = params['MemNum'] || null;
      console.log('memname', this.memName,this.memNum);
    });
    const chequeValueString = sessionStorage.getItem('chequeInfo');
    
    if (chequeValueString) {
      this.chequeValue = JSON.parse(chequeValueString);
      console.log('Retrieved chequeValue:', this.chequeValue);
    } else {
      console.log('No data found in sessionStorage.');
    };
  }

}
