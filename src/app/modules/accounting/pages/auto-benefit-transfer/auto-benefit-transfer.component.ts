import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';
import { DomSanitizer } from '@angular/platform-browser';
import { Store, select } from '@ngrx/store';
import { Subject } from 'rxjs';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { getCommonData } from 'src/app/selector/user.selectors';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-auto-benefit-transfer',
  templateUrl: './auto-benefit-transfer.component.html',
  styleUrls: ['./auto-benefit-transfer.component.css']
})
export class AutoBenefitTransferComponent implements OnInit {
  AutoBenefitTransferForm: FormGroup;
  accTypeList = [];
  accInfoList = [];
  AccType: string = '';
  AccShortDescription: string = '';
  commonData: IApplicationCommonModel;
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private store: Store,
    private sanitizer: DomSanitizer,
    private aService: ReportCommonService,
  ) { }

  ngOnInit(): void {
    this.initializeForm()
    this.getAccountTypeList()
    this.store.pipe(select(getCommonData)).subscribe((cData: IApplicationCommonModel)=>{
      this.commonData = cData;
      console.log(cData);
    })
  }

  private initializeForm() {
    this.AutoBenefitTransferForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
      GLDebitCodeType: new FormControl(''),
      GLDebitCode: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoBenefit().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }
  selectAccountTypeChangeHandler = (e) => {
    if(e.target.value == 0){
      this.initializeForm()
      this.accInfoList = [];
      return;
    }
    this.AccType = e.target.value
    this.AccountingService.GetAccountInfoForAutoRenewal(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accInfoList = x;
      if(x.AccTypeDescription == '3 Month Savings Scheme'){
        this.AccShortDescription = 'Interest Paid on 3Month FDR'
      }else if(x.AccTypeDescription == '1 Month Benefit Scheme'){
        this.AccShortDescription = 'Interest Paid on MMS (Monthly)'
      }

      this.AutoBenefitTransferForm.patchValue({
        GLDebitCodeType: x.AccProvisionMode == 0 ? 'Expense' : 'Provision',
        GLDebitCode: (x.AccTypeCode == 522 || x.AccTypeCode == 545) ? x.AccExpenseGLCode : x.AccProvisionGLCode,
      });
    }, err => {
      this.spinner.hide();
    });
  }

  public setParameter1(): void {
    this.reportModel.Values = [];
    this.reportModel.Values.push(
      new ReportKeyValue('ProcessDate', this.commonData.ProcessDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('AccountType', this.AutoBenefitTransferForm.value.SelectedAccountType)
    );
    let selectedCode = this.accTypeList.find(x=>x.Id==this.AutoBenefitTransferForm.value.SelectedAccountType);
    this.reportModel.Values.push(
      new ReportKeyValue('AccountTypeDesc', selectedCode.Description)
    );
    this.reportModel.ReportName = 'rptAutoMonthlyBenefit';
    this.getReportToken();
  }


  public getReportToken = () => {
    this.spinner.show();
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          this.setIframe(x);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  private setIframe = (x: any) => {

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    window.open(iFramePath,"_blank");
  };

}
