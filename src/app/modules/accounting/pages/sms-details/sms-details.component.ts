import { Component, OnInit } from '@angular/core';
import { CashDepositService } from 'src/app/services/cash-deposit.service';

@Component({
  selector: 'app-sms-details',
  templateUrl: './sms-details.component.html',
  styleUrls: ['./sms-details.component.css'],
})
export class SmsDetailsComponent implements OnInit {
  allSMS: any = [];
  constructor(private pService: CashDepositService) {}

  ngOnInit(): void {
    this.pService.GetSmsDetails().subscribe((data) => {
      this.allSMS = data;
      console.log('From SMS Details Page', this.allSMS);
    });
  }
}
