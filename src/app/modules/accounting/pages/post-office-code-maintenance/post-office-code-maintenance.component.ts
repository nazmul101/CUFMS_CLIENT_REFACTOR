import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-post-office-code-maintenance',
  templateUrl: './post-office-code-maintenance.component.html',
  styleUrls: ['./post-office-code-maintenance.component.css'],
})
export class PostOfficeCodeMaintenanceComponent implements OnInit {
  module: string = '1';
  dataList = [];
  submitButtonText: string = 'Submit';
  submitButtonState: boolean = false;
  displayTabularData: boolean = false;
  selectedCode: any = null;
  PostOfficeCodeForm: FormGroup;

  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
    this.initializeForm();
  }

  private initializeForm() {
    this.submitButtonText = 'Submit';
    this.PostOfficeCodeForm = new FormGroup({
      PostOfficeCode: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      PostOfficeName: new FormControl(''),
    });
  }
  // Get All post office  Code Data
  getDataList = () => {
    this.spinner.show();
    this.accountingService
      .getPostOfficeInfo()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  public getTableReportData() {
    this.displayTabularData = true;
  }

  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.dataList.find(
        (x) =>
          x.PostOfficeCode ==
          this.PostOfficeCodeForm.get('PostOfficeCode').value
      );
      if (selectedCode) {
        this.PostOfficeCodeForm.patchValue({
          selectedOptionCode: selectedCode.PostOfficeCode,
          PostOfficeName: selectedCode.PostOfficeName,
        });
        this.selectedCode = selectedCode.PostOfficeCode;
        this.submitButtonText = 'Update';
      } else {
        this.PostOfficeCodeForm.patchValue({
          selectedOptionCode: 0,
          PostOfficeCode: '',
          PostOfficeName: '',
        });
        this.submitButtonText = 'Submit';
      }
      console.log(selectedCode);
    }
  };

  // PostOfficeCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find(
        (x) => x.PostOfficeCode == ChangeSelectedOption
      );
      this.PostOfficeCodeForm.patchValue({
        selectedOptionCode: selectedCode.PostOfficeCode,
        PostOfficeName:
          selectedCode.PostOfficeCode == 0 ? '' : selectedCode.PostOfficeName,
        PostOfficeCode:
          selectedCode.PostOfficeCode == 0 ? '' : selectedCode.PostOfficeCode,
      });
      this.selectedCode = selectedCode.PostOfficeCode;
      this.submitButtonText =
        selectedCode.PostOfficeCode == 0 ? 'Submit' : 'Update';
      console.log(selectedCode);
    }
  }

  //Insert and Update Post office code data

  saveOrUpdate = () => {
    console.log("clicked");
    this.spinner.show();
    var formValue = this.PostOfficeCodeForm.value;
    console.log("value", formValue)
    if (formValue.PostOfficeCode == '') formValue.PostOfficeCode = 0;
    this.accountingService
      .insert(formValue)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.getDataList();
          this.initializeForm();
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
}
