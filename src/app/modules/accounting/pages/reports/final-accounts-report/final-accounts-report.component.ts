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
import { JournalReportService } from 'src/app/services/journal-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { JournalReportInputHelp } from 'src/app/Models/journal-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { FinalAccountsReportService } from 'src/app/services/final-accounts-report.service';

@Component({
  selector: 'app-final-accounts-report',
  templateUrl: './final-accounts-report.component.html',
  styleUrls: ['./final-accounts-report.component.css'],
})
export class FinalAccountsReportComponent implements OnInit, OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  public inputHelpData2: JournalReportInputHelp = new JournalReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;

  FinalAccountsReportForm: FormGroup;

  showGrid1: boolean = false;
  Grid1DataList = [];

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private journalReportService: JournalReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService,
    private finalAccountsReportService: FinalAccountsReportService
  ) {
    this.reportModel.ReportName = 'GLFinalAccIncomeExpenses3rd';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.FinalAccountsReportForm.controls['IssueFromDate'].setValue(
          data.ApplicationDate
        );
        this.FinalAccountsReportForm.controls['IssueToDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
  }

  private initializeForm() {
    this.FinalAccountsReportForm = new FormGroup({
      rbLayer: new FormControl('4'),

      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),

      rbReportName: new FormControl('1'),

      chbShowZero: new FormControl(false),
      // rbAccNoWise: new FormControl('1'),
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.FinalAccountsReportForm.value;
    this.reportModel.Values = [];

    // report Name
    if (fValue.rbReportName === '4') {
      this.reportModel.ReportName = 'GLFinalAccTrialBalanceOld';
    } else if (fValue.rbReportName !== '4' && fValue.rbLayer === '1') {
      this.reportModel.ReportName = 'GLFinalAccTrialBalance1st';
    } else if (fValue.rbReportName !== '4' && fValue.rbLayer === '2') {
      this.reportModel.ReportName = 'GLFinalAccTrialBalance2nd';
    } else if (fValue.rbReportName !== '4' && fValue.rbLayer === '3') {
      this.reportModel.ReportName = 'GLFinalAccIncomeExpenses3rd';
    } else if (fValue.rbReportName !== '4' && fValue.rbLayer === '4') {
      this.reportModel.ReportName = 'GLFinalAccIncomeExpenses4th';
    }

    // if (fValue.chbShowZero) {
    //   this.reportModel.ReportName = 'CSTransactionDetailList';
    // } else {
    //   this.reportModel.ReportName = 'CSTransactionDetailListByVch';
    // }

    // if (fValue.rbAccNoWise === '1') {
    //   this.reportModel.ReportName = 'LoanDisbursement';
    // } else {
    //   this.reportModel.ReportName = 'LoanDisbursement';
    // }
    // report Name

    // this.reportModel.Values.push(
    //   new ReportKeyValue('rbAccNoWise', fValue.rbAccNoWise)
    // );

    this.reportModel.Values.push(new ReportKeyValue('rbLayer', fValue.rbLayer));

    this.reportModel.Values.push(
      new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IssueToDate', fValue.IssueToDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('rbReportName', fValue.rbReportName)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('chbShowZero', fValue.chbShowZero)
    );
  }

  public getReportToken = () => {
    // let mNo = this.PrevTransTransferListForm.controls['MemNo'].value;
    // console.log(mNo);
    // if (mNo === '') {
    //   this.toastr.error('Please Input Member!', 'Error');
    // } else {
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
    // }
  };

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };

  // gridview
  public ShowGrid = () => {
    this.showGrid1 = true;
    this.getGrid1InfoDetails();
  };
  public ShowGrid2 = () => {};

  // Grid1 Info table data
  getGrid1InfoDetails = () => {
    let rbtOpt = this.FinalAccountsReportForm.controls['rbReportName'].value;
    console.log(rbtOpt);
    let fdata = this.FinalAccountsReportForm.controls['IssueFromDate'].value;
    let tdata = this.FinalAccountsReportForm.controls['IssueToDate'].value;

    console.log(fdata);
    console.log(tdata);

    if (rbtOpt && fdata) {
      this.spinner.show();
      this.finalAccountsReportService
        .GetGrid1Info(rbtOpt, fdata, tdata)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.Grid1DataList = x;
            console.log('This is Grid1Table information', this.Grid1DataList);
            //show table
            // console.log(
            //   'This is Grid1Table.length',
            //   this.Grid1DataList.length
            // );

            // if (this.accInfoDetails.length > 0) {
            //   this.getTableReportData();
            // } else {
            //   this.displayTabularData = false;
            // }

            //show table

            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
            this.toastr.error('Invalid !', 'Error');
          }
        );
    }
  };
}
