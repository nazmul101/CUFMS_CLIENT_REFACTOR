import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-user-transaction-limit-accessibility',
  templateUrl: './user-transaction-limit-accessibility.component.html',
  styleUrls: ['./user-transaction-limit-accessibility.component.css']
})
export class UserTransactionLimitAccessibilityComponent implements OnInit {
  userlist =[];
  transactionControlForm: FormGroup;
  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }


  ngOnInit(): void {
    this.GetUserList();
   this.initializeForm()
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

  // Get User Information List 
GetUserList = () => {
  this.spinner.show();
  this.houseKeepingService
    .GetUserList('UserMaintenance')
    .pipe(first())
    .subscribe(
      (x: any) => {
        this.spinner.hide();
        this.userlist = x;
        console.log(this.userlist);
      },
      (err) => {
        this.spinner.hide();
      }
    );
};

}
