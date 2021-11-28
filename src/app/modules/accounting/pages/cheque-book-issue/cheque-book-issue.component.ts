import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { MemberApplicationInputHelp } from '../../models/member-application.model';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-cheque-book-issue',
  templateUrl: './cheque-book-issue.component.html',
  styleUrls: ['./cheque-book-issue.component.css'],
})
export class ChequeBookIssueComponent implements OnInit {
  ChequeBookIssueForm: FormGroup;
  dataList=[];
  selectedCode: any = null;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: MemberApplicationInputHelp =
  new MemberApplicationInputHelp();
  constructor(
    private accountingService: AccountingService,
    private applicationService: MemberApplicationService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.applicationService
    .getInputHelp()
    .pipe(takeUntil(this.destroy$))
    .subscribe((data) => {
      this.inputHelpData = data;
      console.log('This is application date');
      console.log('This is InputData', this.inputHelpData);
      this.ChequeBookIssueForm.controls['IssuDt'].setValue(
        data.ApplicationDate
      );
      this.spinner.hide();
    });
    this.getAccInfoDataList();
  }

  private initializeForm() {
    this.ChequeBookIssueForm = new FormGroup({
      AccType: new FormControl(''),
      selectedOptionCode: new FormControl('0'),
      OldAccNO: new FormControl(''),
      MemNo: new FormControl(''),
      AccNo: new FormControl(''),
      ChkPre: new FormControl(''),
      NoOfPages: new FormControl(''),
      BeginNo: new FormControl(''),
      EndNo:new FormControl(''),
      IssuDt: new FormControl(''),
    });
  }

  // Change Ending page automatically 
  getEndingpage(){
    if(this.ChequeBookIssueForm.value.NoOfPages!=''){
      this.ChequeBookIssueForm.controls['EndNo'].setValue(this.ChequeBookIssueForm.value.NoOfPages);
    }
  }

    // Professional Code Data
    getAccInfoDataList = () => {
      this.spinner.show();
      this.accountingService
        .GetChequeBookIssueAccDetails()
        .pipe(first())
        .subscribe(
          (x:any) => {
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
          (x) =>
            x.AccTypeCode ==
            this.ChequeBookIssueForm.get('AccType').value
        );
        if (selectedCode) {
          this.ChequeBookIssueForm.patchValue({
            selectedOptionCode: selectedCode.AccTypeCode,
          });
          this.selectedCode = selectedCode.AccTypeCode;
       
        } else {
          this.ChequeBookIssueForm.patchValue({
            selectedOptionCode: 0,
            AccType: '',
           
          });
        
        }
        console.log(selectedCode);
      }
    };

      // Select handler 

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find(
        (x) => x.AccTypeCode == ChangeSelectedOption
      );
      this.ChequeBookIssueForm.patchValue({
        selectedOptionCode: selectedCode.AccTypeCode,
        AccType:
          selectedCode.AccType == 0 ? '' : selectedCode.AccTypeCode,
      });
      this.selectedCode = selectedCode.AccTypeCode;

      console.log(selectedCode);
    }
  }
}
