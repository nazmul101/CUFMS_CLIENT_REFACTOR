import { openHtmlReport } from 'src/app/helpers/html-report';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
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
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-guarantor-surity-report',
    templateUrl: './guarantor-surity-report.component.html',
    styleUrls: ['./guarantor-surity-report.component.css', '../_report-page.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class GuarantorSurityReportComponent implements OnInit, OnDestroy {
  module: string = '1';
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  LoanGurantorReportForm: UntypedFormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanInfoReportService: LoanInfoReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService
  ) {
    this.reportModel.ReportName = 'rpt_SuretyAllGuarantor';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.LoanGurantorReportForm = new UntypedFormGroup({
      MemNo: new UntypedFormControl(''),
      MemName: new UntypedFormControl(''),
      IsOldMem: new UntypedFormControl(false),
      IsClosedAcc: new UntypedFormControl(false),
      BranchNo: new UntypedFormControl('0'),
      rbShare: new UntypedFormControl('1'),
      rbGiven: new UntypedFormControl('1'),
    });
  }

  private setParameter(): void {
    var fValue = this.LoanGurantorReportForm.value;
    this.reportModel.Values = [];
    this.reportModel.Values.push(
      new ReportKeyValue('MemberNumber', fValue.MemNo)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('MemberName', fValue.MemName)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('BranchNo', this.MemberDetailsList.BranchNo.toString())
    );
    this.reportModel.Values.push(
      new ReportKeyValue('MemType', this.MemberDetailsList.MemType.toString())
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IsClosedAcc', fValue.IsClosedAcc ? '1' : '0')
    );
    this.reportModel.Values.push(new ReportKeyValue('rbShare', fValue.rbShare));
    this.reportModel.Values.push(new ReportKeyValue('rbGiven', fValue.rbGiven));
  }

  onChangeMemNo(event: any) {
    let IsOldCheck = this.LoanGurantorReportForm.controls['IsOldMem'].value;
    console.log(IsOldCheck);
    let MemNoId = this.LoanGurantorReportForm.controls['MemNo'].value;
    console.log(MemNoId);
    if (MemNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetMemberDetails(IsOldCheck, MemNoId)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.MemberDetailsList = x;
            // invalid memberno
            if (this.MemberDetailsList.MemberNo == 0) {
              alert('Invalid Member No!');
            }
            if (this.MemberDetailsList.MemberName) {
              this.LoanGurantorReportForm.patchValue({
                //MemNo: this.MemberDetailsList.MemberNo,
                MemName: this.MemberDetailsList.MemberName,
              });
            }
            console.log(this.MemberDetailsList);
            console.log(this.MemberDetailsList.MemberName);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.MemberDetailsList = null;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // private getReportToken = () => {
  //   this.spinner.show();
  //   this.aService
  //     .getReportToken(this.reportModel)
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe(
  //       (x) => {
  //         this.setIframe(x);
  //         this.spinner.hide();
  //       },
  //       (err) => {
  //         this.spinner.hide();
  //       }
  //     );
  // };

  public getReportToken = (type: any) => {
    this.setParameter();
    this.spinner.show();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          if (type === 'HTML') {
            openHtmlReport(x);
          } else if (type === 'CRV') {
            this.setIframeCRV(x);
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
  private setIframeCRV = (x: any) => {
    var iFramePath =
      environment.reportUrl +
      'id=' +
      x.id +
      '&token=' +
      x.token +
      '&type=crViewer';

    window.open(iFramePath, '_blank');
  };
}
