import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs/operators';
import { MobileSmsService } from '../../services/mobile-sms.service';

@Component({
  selector: 'app-account-ledger-balance-sms-service',
  templateUrl: './account-ledger-balance-sms-service.component.html',
  styleUrls: ['./account-ledger-balance-sms-service.component.css']
})
export class AccountLedgerBalanceSmsServiceComponent implements OnInit {

  constructor(
    private mobileSmsService: MobileSmsService,
  ) { }

  ngOnInit(): void {
    this.pageLoad();
  }

  pageLoad(){
    this.mobileSmsService.SMSMemberBalanceLedgerPageLoad().pipe(first()).subscribe((x:any)=>{
      console.log(x);
    })
  }
}
