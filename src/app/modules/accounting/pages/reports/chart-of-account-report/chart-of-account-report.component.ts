import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { Subject } from 'rxjs';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { ReportEnum } from 'src/app/enums/report-enum';

@Component({
  selector: 'app-chart-of-account-report',
  templateUrl: './chart-of-account-report.component.html',
  styleUrls: ['./chart-of-account-report.component.css']
})
export class ChartOfAccountReportComponent implements OnInit, OnDestroy  {
  module:string = "1";
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  private reportModel: ReportCommonModel=new ReportCommonModel();
  private destroy$: Subject<void> = new Subject<void>();
  constructor(private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private aService:ReportCommonService) {
      this.reportModel.ReportName="ChartOfAccount";
      this.reportModel.Values=[]; 
     }

  ngOnInit(): void {
    this.setParameter();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter():void{
    this.reportModel.Values.push(new ReportKeyValue("Head","All"));
    this.reportModel.Values.push(new ReportKeyValue("MainHead","All"));
    this.reportModel.Values.push(new ReportKeyValue("SubHead","All"));
  }

 public getReportToken = () => {
    this.spinner.show();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService.getReportToken(this.reportModel).pipe(takeUntil(this.destroy$)).subscribe(x => {
      this.setIframe(x);
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }

  private setIframe=(x:any)=>{
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage("message", '*');

    var iFramePath =environment.reportUrl + 'id=' + x.id +'&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      iFramePath
    );
  }

}