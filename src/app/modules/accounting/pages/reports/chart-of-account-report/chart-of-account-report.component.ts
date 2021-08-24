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
import { FormControl, FormGroup } from '@angular/forms';
import { CoaReportInputHelp } from 'src/app/Models/coa-report.model';
import { CoaReportService } from 'src/app/services/coa-report.service';

@Component({
  selector: 'app-chart-of-account-report',
  templateUrl: './chart-of-account-report.component.html',
  styleUrls: ['./chart-of-account-report.component.css'],
})
export class ChartOfAccountReportComponent implements OnInit, OnDestroy {
  module: string = '1';
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  private reportModel: ReportCommonModel = new ReportCommonModel();
  private destroy$: Subject<void> = new Subject<void>();
  coaReportForm: FormGroup;
  public inputHelpData: CoaReportInputHelp = new CoaReportInputHelp();
  selectedValue:any;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private coaReportService: CoaReportService,
    private aService: ReportCommonService
  ) {
    this.reportModel.ReportName = 'ChartOfAccount';
  }

  ngOnInit(): void {
    this.initializeForm();
    this.spinner.show();
    this.coaReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        this.spinner.hide();
      });
  }

  private initializeForm() {
    this.coaReportForm = new FormGroup({
      HeadId: new FormControl('0'),
      MainHeadId: new FormControl('0'),
      SubHeadId: new FormControl('0'),
      BankAccountType: new FormControl('0'),
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.coaReportForm.value;
    this.reportModel.Values = [];
    this.reportModel.Values.push(new ReportKeyValue('Head', fValue.HeadId));
    this.reportModel.Values.push(
      new ReportKeyValue('MainHead', fValue.MainHeadId)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('SubHead', fValue.SubHeadId)
    );
  }

  public getReportToken = () => {
    this.setParameter();
    this.spinner.show();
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
  };

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };

  onChangeSubHead(event: any){
    let sHeadID = this.coaReportForm.controls['SubHeadId'].value;
    console.log(sHeadID);
    if (sHeadID) {
      this.selectedValue = sHeadID;
    }

  }
}
