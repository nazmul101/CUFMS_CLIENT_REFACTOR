import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-cheque-status-change',
  templateUrl: './cheque-status-change.component.html',
  styleUrls: ['./cheque-status-change.component.css'],
})
export class ChequeStatusChangeComponent implements OnInit {
  ChequeBookStatusForm: FormGroup;
  dataList = [];
  memInfo = [];
  AccNo = [];
  selectedCode: any = null;
  constructor(
    private accountingService: AccountingService,
    private applicationService: MemberApplicationService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getAccInfoDataList();
  }

  private initializeForm() {
    this.ChequeBookStatusForm = new FormGroup({
      AccType: new FormControl(''),
      selectedOptionCode: new FormControl('0'),
      MemNo: new FormControl(''),
      AccNo: new FormControl(''),
    });
  }

  // Get Account info
  getAccInfoDataList = () => {
    this.spinner.show();
    this.accountingService
      .GetChequeBookIssueAccDetails()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Change Select Value

  changeSelectValue = (e) => {
    
    if (e.target.value) {
      let selectedCode = this.dataList.find(
        (x) => x.AccTypeCode == this.ChequeBookStatusForm.get('AccType').value
      );
      if (selectedCode) {
        this.ChequeBookStatusForm.patchValue({
          selectedOptionCode: selectedCode.AccTypeCode,
        });
        this.GetAccNo();
        this.selectedCode = selectedCode.AccTypeCode;
      } else {
        this.ChequeBookStatusForm.patchValue({
          selectedOptionCode: 0,
          AccType: '',
        });
      }
      console.log(selectedCode);
    }
  };

  // Select handler

  selectChangeHandler(event: any) {
    this.GetAccNo();
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find(
        (x) => x.AccTypeCode == ChangeSelectedOption
      );
      if (selectedCode) {
        this.ChequeBookStatusForm.patchValue({
          selectedOptionCode: selectedCode.AccTypeCode,
          AccType: selectedCode.AccType == 0 ? '' : selectedCode.AccTypeCode,
        });
        this.selectedCode = selectedCode.AccTypeCode;

        console.log(selectedCode);
      } else {
        this.ChequeBookStatusForm.patchValue({
          AccType: '',
        });
      }
    }
  }
  // Get Member Info
  GetMemInformation = () => {
    this.spinner.show();
    this.accountingService
      .GetMemInformation(this.ChequeBookStatusForm.value.MemNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          console.log('This is response of x', x);
          this.memInfo = x;
          console.log('This is response of meminfo', this.memInfo);
          if (x[0].Message != null) {
            alert(x[0].Message);
            this.ChequeBookStatusForm.controls['MemNo'].setValue('');
          }
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  GetAccNo = () => {
    let data = {
      AccTypeCode: this.ChequeBookStatusForm.value.selectedOptionCode,
      MemNo: this.memInfo[0].MemNo,
      MemNum: this.memInfo[0].MemNum,
      MemType: this.memInfo[0].MemType,
    };
    this.spinner.show();
    this.accountingService
      .AccTypeChanged(data)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.AccNo = x;
          console.log('This is x', x);
          // if (x.Message != null) {
          //   alert(x.Message);
          // } else {
          if (x.AccNo != '') {
            this.ChequeBookStatusForm.controls['AccNo'].setValue(x.AccNo);
          } else {
            this.ChequeBookStatusForm.controls['AccNo'].setValue(
              x.data[0].AccNo
            );
          }
          //}
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
}
