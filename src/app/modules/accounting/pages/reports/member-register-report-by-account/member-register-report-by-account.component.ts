
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { AccountingService } from '../../../accounting.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-member-register-report-by-account',
  templateUrl: './member-register-report-by-account.component.html',
  styleUrls: ['./member-register-report-by-account.component.css']
})
export class MemberRegisterReportByAccountComponent implements OnInit, OnDestroy  {
  module:string = "1";
  private destroy$: Subject<void> = new Subject<void>();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  constructor(private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private aService:AccountingService) { }

  ngOnInit(): void {
    this.getReportToken();
    this.displayIFrame = true;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

 private getReportToken = () => {
    this.spinner.show();
      this.aService.getReportToken('CSGenerateMemberInformationByAccount').pipe(takeUntil(this.destroy$)).subscribe(x => {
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
