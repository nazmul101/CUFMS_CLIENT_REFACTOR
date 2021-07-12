import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-user-transaction-limit-accessibility',
  templateUrl: './user-transaction-limit-accessibility.component.html',
  styleUrls: ['./user-transaction-limit-accessibility.component.css']
})
export class UserTransactionLimitAccessibilityComponent implements OnInit {

  transactionControlForm: FormGroup;
  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }


  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(){
    
    this.transactionControlForm = new FormGroup({
      IdsNo: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
      LIdsCashCredit:new FormControl(""),
      LIdsCashDebit:new FormControl(""),
      LIdsTrfCredit:new FormControl(""),
      LIdsTrfDebit:new FormControl(""),
    });
  }

}
