import { Component, HostListener, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-parameter-slab-report',
  templateUrl: './parameter-slab-report.component.html',
  styleUrls: ['./parameter-slab-report.component.css'],
})
export class ParameterSlabReportComponent implements OnInit {
  dataList = [];
  module: string = '3';
  ParameterSlabReportForm: FormGroup;
  iFrameUrl: SafeResourceUrl;
  selectedCode: any = null;

  displayIFrame = false;
  constructor(
    public fb: FormBuilder,
    private sanitizer: DomSanitizer,
    private spinner: NgxSpinnerService,
    private aService: HouseKeepingService
  ) {
    this.ParameterSlabReportForm = this.fb.group({
      parameterReportCtl: [''],
    });
  }
  // id=0AF3D89E-D216-4D8D-BB72-294676D32281&token=CfDJ8GA7LDynn0xEijnTeyE-aNCknf03Zo0tos4ObxGSYifW5GEAieP_4M87f_raxoHDLfT1XKAP9LlI2_umEZjFuQ2v7MfVf7JLL1sVmZaHy11KcYcYyM88FdvptKprgUPqKgoLOvQX7YiNcwq7iQVxN7um42LZzt43d_7MBNKioZQYc078skbkh4kSof2JfAUPHxWLZJGkp6xGtqj8ULZr6qqav4vYL3KZ_reO9QV7yn_Sj2wMlwTvWRe-CRjIfVty2g
  onOpenIFrame(): void {
    this.getReportToken();
    this.displayIFrame = true;
    this.getDataList();
  }

  ngOnInit(): void {
    this.getReportToken();
    this.getDataList();
    this.initializeForm();
  }

  resizeIframe(obj): void {
    obj.style.height =
      obj.contentWindow.document.documentElement.scrollHeight + 'px';
  }

  private initializeForm() {
    this.ParameterSlabReportForm = new FormGroup({
      ParameterSlabReport: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      AccTypeDescription: new FormControl(''),
    });
  }

  private getReportToken = () => {
    this.spinner.show();
    this.aService
      .getReportToken('HouseKeepingParameterReport')
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          console.log(x);
          console.log(x.id);

          // var formData: any = new FormData();
          // formData.append(
          //   'parameterReportCtl',
          //   this.ParameterSlabReportForm.get('parameterReportCtl').value
          // );

          var frame = document.querySelector('iframe');

          var json = { payload: 'Hello Data' };
          // frame.contentWindow.postMessage(JSON.stringify(json), '*');
          frame.contentWindow.postMessage('Hello data from Homepage', '*');

          var iFramePath ="";
            //environment.reportUrl + 'id=' + x.id + environment.tokenString;

          console.log(iFramePath);

          this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            iFramePath
          );
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  getDataList = () => {
    this.spinner.show();
    this.aService
      .getAccTypes('GetAccountTypes')
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // submit formdata
  submitForm() {}
}
