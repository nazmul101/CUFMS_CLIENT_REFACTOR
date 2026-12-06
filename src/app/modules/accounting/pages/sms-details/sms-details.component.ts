import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CashDepositService } from 'src/app/services/cash-deposit.service';

@Component({
    selector: 'app-sms-details',
    templateUrl: './sms-details.component.html',
    styleUrls: ['./sms-details.component.css', '../_special-function.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SmsDetailsComponent implements OnInit {
  allSMS: any = [];
  failedSMSCount : number = 0;
  succeddSMSCount : number = 0;
  showFullSms: boolean = false;
  constructor(private pService: CashDepositService) {}

  ngOnInit(): void {
    this.pService.GetSmsDetails().subscribe((data) => {
      this.allSMS = data;
      // this.countSMS = this.allSMS.length();
      console.log('From SMS Details Page', this.allSMS,'sms count:',this.failedSMSCount);
      this.countSMS();
    });
  }

  toggleSmsDisplay(): void {
    this.showFullSms = !this.showFullSms; // Toggle on click
  }
  countSMS(){
   this.succeddSMSCount = this.allSMS.filter(x => x.SmsSent == true).length;
   this.failedSMSCount = this.allSMS.filter(x => x.SmsSent == false).length;

   console.log(this.succeddSMSCount,this.failedSMSCount)
  }
}