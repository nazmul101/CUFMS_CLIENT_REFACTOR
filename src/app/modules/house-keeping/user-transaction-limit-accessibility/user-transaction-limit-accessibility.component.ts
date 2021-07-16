import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-user-transaction-limit-accessibility',
  templateUrl: './user-transaction-limit-accessibility.component.html',
  styleUrls: ['./user-transaction-limit-accessibility.component.css'],
})
export class UserTransactionLimitAccessibilityComponent implements OnInit {
  transactionamount:String = ""
  userlist = [];
  datalist = [];
  transactionControlForm: FormGroup;
  selectedCode: any = null;
  transaction: any = null;
  submitButtonText: string = 'Submit';
  submitButtonState: boolean = false;
  module: string = '3';
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.GetUserList();
    this.transactionLimit();
   this.initializeForm();
  }
  private initializeForm() {
    this.submitButtonText = 'Submit';
    this.transactionControlForm = new FormGroup({
      IdsNo: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      LIdsCashCredit: new FormControl(''),
      LIdsCashDebit: new FormControl(''),
      LIdsTrfCredit: new FormControl(''),
      LIdsTrfDebit: new FormControl(''),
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
  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.userlist.find(
        (x) => x.IdsNo == this.transactionControlForm.get('IdsNo').value
      );
      if (selectedCode) {
        this.transactionControlForm.patchValue({
          selectedOptionCode: selectedCode.IdsNo,
        });
        this.selectedCode = selectedCode.IdsNo;
        this.submitButtonText = 'Update';
      } else {
        this.transactionControlForm.patchValue({
          selectedOptionCode: 0,
          IdsNo: '',
        });
        this.submitButtonText = 'Submit';
      }
      console.log(selectedCode);
    }
  };

  // Select Change Handler

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.userlist.find(
        (x) => x.IdsNo == ChangeSelectedOption
      );

      this.transactionControlForm.patchValue({
        selectedOptionCode: selectedCode.IdsNo,
        IdsNo: selectedCode.IdsNo == 0 ? '' : selectedCode.IdsNo,
      });
      this.selectedCode = selectedCode.IdsNo;
      this.submitButtonText = selectedCode.IdsNo == 0 ? 'Submit' : 'Update';
      this.transactionLimit()
    }
    console.log(this.selectedCode);
  }

  GetTransactionLimit = (user) => {
    this.spinner.show();
    this.houseKeepingService
      .GetTransactionLimit(user)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.datalist = x;
          this.transactionamount = x.LIdsCashCredit;
          console.log('------>', this.datalist);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  transactionLimit = () => {
    this.GetTransactionLimit(this.selectedCode);
  };
}
