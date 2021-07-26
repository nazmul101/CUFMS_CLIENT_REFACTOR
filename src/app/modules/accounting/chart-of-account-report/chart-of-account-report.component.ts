import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../accounting.service';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-chart-of-account-report',
  templateUrl: './chart-of-account-report.component.html',
  styleUrls: ['./chart-of-account-report.component.css']
})
export class ChartOfAccountReportComponent implements OnInit {
  module:string = "1";
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  constructor(private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private aService:AccountingService) { }

  ngOnInit(): void {
    this.getReportToken();
    this.displayIFrame = true;
  }

 private getReportToken = () => {
    this.spinner.show();
    this.aService.getReportToken('ChartOfAccount').pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log(x);
      this.setIframe(x);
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