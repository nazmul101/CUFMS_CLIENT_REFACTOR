import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-account-open-control-maintenance',
  templateUrl: './account-open-control-maintenance.component.html',
  styleUrls: ['./account-open-control-maintenance.component.css']
})
export class AccountOpenControlMaintenanceComponent implements OnInit {
  module: string = "3"
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  AccountOpenControlForm: FormGroup;
  dataList = [];
  infoList = [];
  selectedCode: any = [];
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.GetDropDownData();
    this.GetallAcctypeCtrl();
    this.initializeForm();
  }

  private initializeForm() {
    this.AccountOpenControlForm = new FormGroup({
      AccountTypeClass: new FormControl("",),
      selectedOptionCode: new FormControl("0"),
    });
  }

  // Get dropdown value

  GetDropDownData = () => {
    this.spinner.show();
    this.houseKeepingService.getdropdownvalue().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.dataList = x;
      console.log(this.dataList)
    }, err => {
      this.spinner.hide();
    })
  }

  //Get all information Account type Control

  GetallAcctypeCtrl = () => {
    this.spinner.show();
    this.houseKeepingService.getAllinfo().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.infoList = x;
      console.log(this.infoList)
    }, err => {
      this.spinner.hide();
    })
  }
  changeSelectValue = (e) => {
    if (this.AccountOpenControlForm.value) {
      let selectedCode = this.dataList.find((x) => x.AccountTypeClass == this.AccountOpenControlForm.get('AccountTypeClass').value);
      if (selectedCode) {
        this.AccountOpenControlForm.patchValue({
          selectedOptionCode: selectedCode.AccountTypeClass,
        })
        this.selectedCode = selectedCode.AccountTypeClass;
        this.submitButtonText = "Update";
      }
      else {
        this.AccountOpenControlForm.patchValue({
          selectedOptionCode: 0,
          AccountTypeClass: '',
        });
        this.submitButtonText = "Submit";
      }
      console.log(selectedCode);
    }
  }


  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (this.AccountOpenControlForm.value);
    console.log(ChangeSelectedOption)
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find(
        (x) => x.AccountTypeClass == ChangeSelectedOption
      );
      this.AccountOpenControlForm.patchValue({
        selectedOptionCode: selectedCode.AccountTypeClass,
        AccountTypeClass: selectedCode.AccountTypeClass == 0 ? '' : selectedCode.AccountTypeClass,
      });
      this.selectedCode = selectedCode.AccountTypeClass;
    }
  }
}
