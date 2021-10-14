import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-division-code-maintenance',
  templateUrl: './division-code-maintenance.component.html',
  styleUrls: ['./division-code-maintenance.component.css'],
})
export class DivisionCodeMaintenanceComponent implements OnInit {
  module: string = '1';
  dataList = [];
  submitButtonText: string = 'Submit';
  submitButtonState: boolean = false;
  displayTabularData: boolean = false;
  selectedCode: any = null;
  DivisionCodeForm: FormGroup;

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
    this.DivisionCodeForm = new FormGroup({
      DivisionCode: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      DivisionDescription: new FormControl(''),
    });
  }

    // Get All Division  Code Data
    getDataList = () => {
      this.spinner.show();
      this.accountingService
        .getDivisionCodeInfo()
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
            x.DivisionCode ==
            this.DivisionCodeForm.get('DivisionCode').value
        );
        if (selectedCode) {
          this.DivisionCodeForm.patchValue({
            selectedOptionCode: selectedCode.DivisionCode,
            DivisionDescription: selectedCode.DivisionDescription,
          });
          this.selectedCode = selectedCode.DivisionCode;
          this.submitButtonText = 'Update';
        } else {
          this.DivisionCodeForm.patchValue({
            selectedOptionCode: 0,
            DivisionCode: '',
            DivisionDescription: '',
          });
          this.submitButtonText = 'Submit';
        }
        console.log(selectedCode);
      }
    };
  
    // DivisionCode
  
    selectChangeHandler(event: any) {
      let ChangeSelectedOption = event.target.value;
      if (ChangeSelectedOption) {
        let selectedCode = this.dataList.find(
          (x) => x.DivisionCode == ChangeSelectedOption
        );
        this.DivisionCodeForm.patchValue({
          selectedOptionCode: selectedCode.DivisionCode,
          DivisionDescription:
            selectedCode.DivisionCode == 0 ? '' : selectedCode.DivisionDescription,
            DivisionCode:
            selectedCode.DivisionCode == 0 ? '' : selectedCode.DivisionCode,
        });
        this.selectedCode = selectedCode.DivisionCode;
        this.submitButtonText =
          selectedCode.DivisionCode == 0 ? 'Submit' : 'Update';
        console.log(selectedCode);
      }
    }
  
    //Insert and Update Division code data
  
    saveOrUpdate = () => {
      console.log("clicked");
      this.spinner.show();
      var formValue = this.DivisionCodeForm.value;
      console.log("value", formValue)
      if (formValue.DivisionCode == '') formValue.DivisionCode = 0;
      this.accountingService
        .insertDivi(formValue)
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
