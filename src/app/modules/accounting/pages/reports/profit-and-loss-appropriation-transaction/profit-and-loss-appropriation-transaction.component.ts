import { openHtmlReport } from 'src/app/helpers/html-report';
import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy
} from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { ReportCommonService } from 'src/app/services/report-common.service';
import {
  ReportCommonModel,
  ReportKeyValue,
} from 'src/app/Models/report-common.model';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { Router } from '@angular/router';
import { ProitLoassAppropriationReportService } from 'src/app/services/profit-loss-appropriation.service';
import { ProfitLoassAppropriationReportPageLoadModel } from '../../../models/profit-loss-appropriation.model';

@Component({
    selector: 'app-profit-and-loss-appropriation-transaction',
    templateUrl: './profit-and-loss-appropriation-transaction.component.html',
    styleUrls: ['./profit-and-loss-appropriation-transaction.component.css', '../_report-page.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProfitAndLossAppropriationTransactionComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp =
    new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel: ProfitLoassAppropriationReportPageLoadModel =
    new ProfitLoassAppropriationReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbForCollectorDisable: boolean = true;
  chbForGroupDisable: boolean = true;
  chbForGenderDisable: boolean = true;
  ProfitAndLoseForm: UntypedFormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private proitLoassAppropriationReportService: ProitLoassAppropriationReportService
  ) {
    this.reportModel.ReportName = 'rptProfitLossAppropriationAccount';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
    this.ProfitAndLoseForm = new UntypedFormGroup({
      IssueFromDate: new UntypedFormControl(''),
      VoucherCodeInput: new UntypedFormControl(''),
    });

    this.getInputHelpData();
  }
  public getInputHelpData() {
    this.proitLoassAppropriationReportService
      .GetInputHelpData()
      .pipe(first())
      .subscribe((data: any) => {
        this.pageLoadModel = data;
        this.ProfitAndLoseForm.controls['IssueFromDate'].setValue(
          this.pageLoadModel.FromDate
        );
      });
  }

  public getReportToken = () => {
    this.spinner.show();
    this.setParameter();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          openHtmlReport(x, true);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  private setParameter(): void {
    var fValue = this.ProfitAndLoseForm.value;
    this.reportModel.Values = [];

    this.reportModel.Values.push(
      new ReportKeyValue('fDate', fValue.IssueFromDate)
    );

    console.log(this.reportModel.Values);
  }

  exitPage() {
    this.router.navigate(['accounting/']);
  }
}
