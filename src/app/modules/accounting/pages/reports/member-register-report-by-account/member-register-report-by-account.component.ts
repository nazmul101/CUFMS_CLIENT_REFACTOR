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
import { ChequeBookReportService } from 'src/app/services/chequebook-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import {
  ChequeBookReportInputHelp,
  ChequeBookReportAccTypeDetails,
} from 'src/app/Models/chequebook-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-member-register-report-by-account',
  templateUrl: './member-register-report-by-account.component.html',
  styleUrls: ['./member-register-report-by-account.component.css'],
})
export class MemberRegisterReportByAccountComponent
  implements OnInit, OnDestroy {
  module: string = '1';
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbIsAllMemberStatus: any;
  chbIsAllDateStatus: any;
  MemberRegisterReportByAccountForm: FormGroup;
  public inputHelpData: ChequeBookReportInputHelp = new ChequeBookReportInputHelp();
  public inputHelpDetails: ChequeBookReportAccTypeDetails = new ChequeBookReportAccTypeDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private chequeBookReportService: ChequeBookReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe
  ) {
    this.reportModel.ReportName = 'CSGenerateMemberInformationByAccount';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    // this.getReportToken();
    // this.displayIFrame = true;
  }

  private initializeForm() {
    this.chbIsAllMemberStatus = true;
    this.chbIsAllDateStatus = true;
    this.MemberRegisterReportByAccountForm = new FormGroup({
      AccType: new FormControl('0'),
      Collector: new FormControl('0'),
      Group: new FormControl('0'),
      Gender: new FormControl('0'),
      Religion: new FormControl('0'),
      BloodGroup: new FormControl('0'),
      AgeEqual: new FormControl('0'),
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public getReportToken = () => {
    this.spinner.show();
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
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}
