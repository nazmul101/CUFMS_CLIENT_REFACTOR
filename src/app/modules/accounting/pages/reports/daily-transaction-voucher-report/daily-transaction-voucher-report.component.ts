import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { Subject } from 'rxjs';
import { ReportCommonService } from 'src/app/services/report-common.service';
import {
  ReportCommonModel,
  ReportKeyValue,
} from 'src/app/Models/report-common.model';
import { ReportEnum } from 'src/app/enums/report-enum';
import { FormGroup, FormControl } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { VoucherDetailsModel } from 'src/app/interfaces/transaction-voucher-report';
import { EditLoanAccountService } from 'src/app/services/edit-loan-account.service';

@Component({
  selector: 'app-daily-transaction-voucher-report',
  templateUrl: './daily-transaction-voucher-report.component.html',
  styleUrls: ['./daily-transaction-voucher-report.component.css'],
})
export class DailyTransactionVoucherReportComponent
  implements OnInit, OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  public VoucherDetailsList: VoucherDetailsModel = new VoucherDetailsModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  GLTransactionVchForm: FormGroup;

  defaultDateData: any;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService,
    private editAccountService: EditLoanAccountService
  ) {
    this.reportModel.ReportName = 'GLTransactionVch';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
  }

  private initializeForm() {
    this.GLTransactionVchForm = new FormGroup({
      ProcessDate: new FormControl(''),
      VoucherNo: new FormControl(''),
    });
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.GLTransactionVchForm.controls['ProcessDate'].setValue(
          data.ApplicationDate
        );
        this.defaultDateData = data.ApplicationDate;

        this.spinner.hide();
      });
  }

  // event voucher no change
  onChangeVchNo(event: any) {
    let processDate = this.GLTransactionVchForm.controls['ProcessDate'].value;
    console.log("TestProcessDate:",processDate)
    console.log('ApplicationDate:',this.inputHelpData.ApplicationDate)

    // this.editAccountService.convertDateToString(
    //   this.GLTransactionVchForm.value.ProcessDate
    // );

    console.log(processDate);
    let vchNo = this.GLTransactionVchForm.controls['VoucherNo'].value;
    console.log(vchNo);
    let vchFlag = '';
    if (processDate != this.inputHelpData.ApplicationDate) {
      vchFlag = '1';
    } else {
      vchFlag = '0';
    }

    if (vchNo) {
      this.spinner.show();
      this.loanReceivedReportService
        .GetVchInfo(vchNo, vchFlag, processDate)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.VoucherDetailsList = x;
            // invalid vchno/memberno
            if (this.VoucherDetailsList.VchNo == null) {
              this.toastr.error('Voucher Not Avaiable!', 'Error');
            }

            console.log(this.VoucherDetailsList);
            console.log(this.VoucherDetailsList.MemNo);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.VoucherDetailsList = null;
    }
  }

  // event process date change
  ProcessDateDateChange() {
    var fv = this.GLTransactionVchForm.value;
    var value = this.datepipe.transform(fv.ProcessDate, 'dd-MM-yyyy');
    this.GLTransactionVchForm.value.ProcessDate = this.editAccountService.convertDateToString(
      value
    );
    console.log(
      'This is updated process date',
      this.GLTransactionVchForm.value.ProcessDate
    );
    this.inputHelpData.ApplicationDate = this.GLTransactionVchForm.value.ProcessDate;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.GLTransactionVchForm.value;
    this.reportModel.Values = [];

    this.reportModel.Values.push(
      new ReportKeyValue('ProcessDate', this.inputHelpData.ApplicationDate)
    );

    this.reportModel.Values.push(
      new ReportKeyValue('VoucherNo', fValue.VoucherNo)
    );
    if (this.defaultDateData != this.inputHelpData.ApplicationDate) {
      this.reportModel.Values.push(new ReportKeyValue('VchFlag', '1'));
    } else {
      this.reportModel.Values.push(new ReportKeyValue('VchFlag', '0'));
    }
    // this.reportModel.Values.push(
    //   new ReportKeyValue('TrnDetail', this.VoucherDetailsList.TrnTypeTitle)
    // );
  }

  public getReportToken = () => {
    let vchNo = this.GLTransactionVchForm.controls['VoucherNo'].value;
    console.log(vchNo);
    if (vchNo === '') {
      this.toastr.error('Please Input Voucher No!', 'Error');
    } else {
      if (this.VoucherDetailsList.MemNo == null) {
        this.toastr.error('Voucher Not Avaiable!', 'Error');
      } else {
        this.spinner.show();
        this.setParameter();
        //this.spinner.show();
        this.displayIFrame = true;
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
      }
    }
  };

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}
