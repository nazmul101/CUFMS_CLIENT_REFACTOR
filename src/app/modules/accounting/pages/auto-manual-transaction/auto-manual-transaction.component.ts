import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import {
  AutoManualInputHelp,
  ManualInsertModel,
  MemberDetailsDataModel,
  ManualPostTranModel,
} from '../../models/auto-manual-transaction.model';
import { takeUntil, first } from 'rxjs/operators';
import { AutoManualService } from 'src/app/services/auto-manual-transaction.service';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { DomSanitizer } from '@angular/platform-browser';
import { Store, select } from '@ngrx/store';
import {
  ReportCommonModel,
  ReportKeyValue,
} from 'src/app/Models/report-common.model';
import { getCommonData } from 'src/app/selector/user.selectors';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { environment } from 'src/environments/environment';
import { openHtmlReport } from 'src/app/helpers/html-report';
import { AccountingService } from './../../services/accounting.service';

@Component({
    selector: 'app-auto-manual-transaction',
    templateUrl: './auto-manual-transaction.component.html',
    styleUrls: ['./auto-manual-transaction.component.css', '../_special-function.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AutoManualTransactionComponent implements OnInit {
  AutoManualTransferForm: UntypedFormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AutoManualInputHelp = new AutoManualInputHelp();
  public manualMemberData: ManualInsertModel = new ManualInsertModel();
  public MemberDetails: MemberDetailsDataModel = new MemberDetailsDataModel();
  commonData: IApplicationCommonModel;
  private reportModel: ReportCommonModel = new ReportCommonModel();
  constructor(
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private pService: AutoManualService,
    private store: Store,
    private sanitizer: DomSanitizer,
    private aService: ReportCommonService,
    private AccountingService: AccountingService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
    this.store
      .pipe(select(getCommonData))
      .subscribe((cData: IApplicationCommonModel) => {
        this.commonData = cData;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.AutoManualTransferForm = this.fb.group({
      BranchId: new UntypedFormControl(''),
      BranchNo: new UntypedFormControl('0'),
      AccountTypeCode: new UntypedFormControl(''),
      AccountTypeId: new UntypedFormControl('0'),
      OpenDate: new UntypedFormControl(''),
      MemberNo: new UntypedFormControl(''),
      AmountTypeId: new UntypedFormControl('0'),
      OrderByOldAccNo: new UntypedFormControl(false),
      AccountNo: new UntypedFormControl(''),
      SelectedAccountNo: new UntypedFormControl('0'),
      TrnAmount: new UntypedFormControl(''),
      TransactionId: new UntypedFormControl(''),
      GLCode: new UntypedFormControl(''),
      DCCode: new UntypedFormControl(''),
      Deduct: new UntypedFormControl(''),
      VoucherNo: new UntypedFormControl(''),
      TrnDescription: new UntypedFormControl(''),
    });
  }
  public onRefresh() {
    location.reload();
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.AutoManualTransferForm.controls['BranchId'].setValue(
          this.inputHelpData.BranchNo
        );
        this.AutoManualTransferForm.controls['BranchNo'].setValue(
          this.inputHelpData.BranchNo
        );
        this.AutoManualTransferForm.controls['OpenDate'].setValue(
          this.inputHelpData.ProcessDate
        );
        this.AutoManualTransferForm.controls['AmountTypeId'].setValue(0);
        this.AutoManualTransferForm.controls['TransactionId'].setValue(1);
        this.AutoManualTransferForm.controls['Deduct'].setValue(0);
        this.spinner.hide();
      });
  }

  validate(flag: number) {
    if (flag == 1) {
      if (
        !this.AutoManualTransferForm.get('AccountTypeId').value ||
        !this.AutoManualTransferForm.get('AccountTypeCode').value
      ) {
        alert('Please select account type');
        return false;
      }
    }

    return true;
  }

  onAccountTypeChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.inputHelpData.AccountTypeList,
      value
    );
    this.AutoManualTransferForm.controls['AccountTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.AutoManualTransferForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    // this.spinner.show();
    this.pService
      .GetGlCode(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.AutoManualTransferForm.controls['GLCode'].setValue(
          data.Description
        );
        // this.spinner.hide();
      });
    document.getElementById(`MemberNo`).focus();
    this.getCurrentList();
  }

  onMemberChange(e: any) {
    if (!this.validate(1)) return;
    var data = new MemberDetailsDataModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.MemNo = e.target.value;
    this.spinner.show();
    this.pService
      .GetMemberDetails(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          this.AutoManualTransferForm.controls['MemberNo'].setValue('');
          return;
        }
        this.MemberDetails = data;
        if (this.MemberDetails.AccList.length == 1) {
          this.AutoManualTransferForm.controls['SelectedAccountNo'].setValue(
            this.MemberDetails.AccList[0].Description
          );
          this.AutoManualTransferForm.controls['AccountNo'].setValue(
            this.MemberDetails.AccList[0].Description
          );
        }
      });
    document.getElementById(`SelectedAccountNo`).focus();
  }
  onAccountNoChange(value: number) {
    var item = this.MemberDetails.AccList?.find(
      (e) => +e.Description == +value
    );
    this.AutoManualTransferForm.controls['SelectedAccountNo'].setValue(
      item != null ? item.Description : 0
    );
    this.AutoManualTransferForm.controls['AccountNo'].setValue(
      item != null ? item.Description.toString() : ''
    );
    document.getElementById(`TrnAmount`).focus();
  }

  //31 JULY 25
  onGLCodeChange = (e) => {
    if (!e.target.value) return;
    this.spinner.show();
    this.AccountingService.getGlCodeDetails(+e.target.value).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('get result===', x)

      if (!x.Success) {
        alert(x.Message);
        //this.initializeForm()
        this.AutoManualTransferForm.controls['DCCode'].setValue('');
        document.getElementById(`DCCode`).focus();

      }
    }, err => {
      this.spinner.hide();
    });
  }


  // enter key events
  onEnterTrnAmountHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`DCCode`).focus();
  }
  onEnterDCCodeHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    this.onGLCodeChange(event);
    document.getElementById(`VoucherNo`).focus();
  }
  onEnterVoucherNoHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`TrnDescription`).focus();
  }

  convertDateToString(str) {
    var date = new Date(str),
      mnth = ('0' + (date.getMonth() + 1)).slice(-2),
      day = ('0' + date.getDate()).slice(-2);
    return [day, mnth, date.getFullYear()].join('/');
  }

  Add() {
    console.log('d');
    if (!this.validate(1)) return;
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.OpenDate =
      typeof this.AutoManualTransferForm.value.OpenDate == 'string'
        ? this.AutoManualTransferForm.value.OpenDate
        : this.convertDateToString(this.AutoManualTransferForm.value.OpenDate);
    data.AmountTypeId = this.AutoManualTransferForm.get('AmountTypeId').value;
    data.AccNo = this.AutoManualTransferForm.get('AccountNo').value;
    data.TrnAmount = this.AutoManualTransferForm.get('TrnAmount').value;
    this.spinner.show();
    this.pService
      .AddAllMember(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  getCurrentList() {
    console.log('getCurrentList');
    if (!this.validate(1)) return;
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.OpenDate =
      typeof this.AutoManualTransferForm.value.OpenDate == 'string'
        ? this.AutoManualTransferForm.value.OpenDate
        : this.convertDateToString(this.AutoManualTransferForm.value.OpenDate);
    data.AmountTypeId = this.AutoManualTransferForm.get('AmountTypeId').value;
    data.AccNo = this.AutoManualTransferForm.get('AccountNo').value;
    data.TrnAmount = this.AutoManualTransferForm.get('TrnAmount').value;
    this.spinner.show();
    this.pService
      .GetCurrentList(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  AddAllMember() {
    if (!this.validate(1)) return;
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.OpenDate =
      typeof this.AutoManualTransferForm.value.OpenDate == 'string'
        ? this.AutoManualTransferForm.value.OpenDate
        : this.convertDateToString(this.AutoManualTransferForm.value.OpenDate);
    data.AmountTypeId = this.AutoManualTransferForm.get('AmountTypeId').value;
    this.spinner.show();
    this.pService
      .AddAllMember(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  DeleteMemberAccount(AccNo: number) {
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.AccNo = AccNo;
    this.spinner.show();
    this.pService
      .DeleteAccount(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  UpdateMemberList() {
    this.spinner.show();
    this.pService
      .UpdateAccount(this.manualMemberData.MemberList)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        alert('Updated Done');
      });
  }

  Preview(type = '') {
    this.setParameter1(type);
    this.spinner.show();
    this.pService
      .Preview(+this.AutoManualTransferForm.get('AccountTypeId').value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
      });
  }

  Post() {
    var data = new ManualPostTranModel();
    data.VoucherNo = this.AutoManualTransferForm.get('VoucherNo').value;
    data.TrnDescription = this.AutoManualTransferForm.get(
      'TrnDescription'
    ).value;
    data.AccType = +this.AutoManualTransferForm.get('AccountTypeCode').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.ContraGLCode = this.AutoManualTransferForm.get('DCCode').value;
    data.GLCode = this.AutoManualTransferForm.get('GLCode').value;
    this.spinner.show();
    this.pService
      .Post(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          return;
        }
        alert(data.Message);
        setTimeout(() => {
          location.reload();
        }, 1000);
      });
  }
  Reverse() {
    var data = new ManualPostTranModel();
    data.VoucherNo = this.AutoManualTransferForm.get('VoucherNo').value;
    data.TrnDescription = this.AutoManualTransferForm.get(
      'TrnDescription'
    ).value;
    data.AccType = +this.AutoManualTransferForm.get('AccountTypeCode').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.ContraGLCode = this.AutoManualTransferForm.get('DCCode').value;
    data.GLCode = this.AutoManualTransferForm.get('GLCode').value;
    this.spinner.show();
    this.pService
      .Reverse(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          return;
        }
        alert(data.Message);
        setTimeout(() => {
          location.reload();
        }, 1000);
      });
  }

  public setParameter1(type = ''): void {
    this.reportModel.Values = [];
    let selectedCode = this.inputHelpData.AccountTypeList.find(
      (x) => x.Id == this.AutoManualTransferForm.value.AccountTypeId
    );
    console.log('selectedCode>>', selectedCode);
    var num = this.AutoManualTransferForm.value.TransactionId != '0' ? 0 : 1;
    var selectedIndex2 = this.AutoManualTransferForm.value.Deduct;
    var str1 = '',
      str2 = '';
    if (num == 0) {
      str1 =
        'Manual Auto Debit Transaction for ' +
        selectedCode.Description +
        ' - ' +
        selectedCode.Id;
      str2 =
        selectedIndex2 != '0'
          ? 'Deduct Account Balance < Trnsaction Amount - Yes'
          : 'Deduct Account Balance < Trnsaction Amount - No';
    } else {
      str1 =
        'Manual Auto Credit Transaction for ' +
        selectedCode.Description +
        ' - ' +
        selectedCode.Id;
      str2 = '';
    }
    this.reportModel.Values.push(
      new ReportKeyValue(
        'CommonNo1',
        this.AutoManualTransferForm.value.BranchId
      )
    );
    this.reportModel.Values.push(
      new ReportKeyValue('CommonNo2', selectedCode.Id.toString())
    );
    this.reportModel.Values.push(new ReportKeyValue('CommonName1', str1));
    this.reportModel.Values.push(new ReportKeyValue('CommonName2', str2));
    this.reportModel.Values.push(
      new ReportKeyValue('CommonNo3', num.toString())
    );
    if (this.AutoManualTransferForm.value.OrderByOldAccNo) {
      this.reportModel.Values.push(new ReportKeyValue('CommonNo4', '1'));
    } else {
      this.reportModel.Values.push(new ReportKeyValue('CommonNo4', '0'));
    }
    this.reportModel.ReportName = 'rptCsManualAutoTransaction';
    this.getReportToken(type);
  }

  public getReportToken = (type = '') => {
    this.spinner.show();

    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          if (type === 'HTML') {
            openHtmlReport(x);
          } else {
            this.setIframe(x);
          }
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  private setIframe = (x: any) => {
    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    window.open(iFramePath, '_blank');
  };
}
