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
import { DailyCsTransactionVchRptService } from 'src/app/services/daily-cs-transaction-voucher.service';
import { DailyCsTransactionVchPageLoadModel } from '../../../models/daily-cs-transaction-vch.model';

@Component({
  selector: 'app-cs-daily-transaction-voucher-report',
  templateUrl: './cs-daily-transaction-voucher-report.component.html',
  styleUrls: ['./cs-daily-transaction-voucher-report.component.css']
})
export class CsDailyTransactionVoucherReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  public VoucherDetailsList: VoucherDetailsModel = new VoucherDetailsModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  GetInputHelpData: DailyCsTransactionVchPageLoadModel = new DailyCsTransactionVchPageLoadModel();
  CSTransactionVchForm: FormGroup;

  defaultDateData: any;
  showVoucherNo:boolean=false;
  applicationDate:any;
  processDate:any;
  vchFlag:any;
  ddlValue:any;
  glCashCode:any;
  vchNo:any;


  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService,
    private editAccountService: EditLoanAccountService,
    private dailyCsTransactionVoucherService:DailyCsTransactionVchRptService,
  ) {
    this.reportModel.ReportName = 'CSTransactionVchReport';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
    //this.setDefaultOptions();
  }
  private initializeForm() {
    this.CSTransactionVchForm = new FormGroup({
      ProcessDate: new FormControl(''),
      VoucherNo: new FormControl(''),
      ChangeFuntionType:new FormControl('0')
    });
    this.getInputHelpData();
  }


  public getInputHelpData()
  {
    this.dailyCsTransactionVoucherService.GetInputHelpData().pipe(first()).subscribe((data:any)=>{
      console.log("GetInputHelpData:",data);
      this.GetInputHelpData = data;
      this.CSTransactionVchForm.controls['ProcessDate'].setValue(this.GetInputHelpData.ProcDate);
    
    })
  
  }

  // private setDefaultOptions(): void {
  //   this.spinner.show();
  //   this.loanReceivedReportService
  //     .getInputHelp()
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data) => {
  //       this.inputHelpData = data;
  //       console.log(this.inputHelpData);
  //       this.CSTransactionVchForm.controls['ProcessDate'].setValue(
  //         data.ApplicationDate
  //       );
  //       this.defaultDateData = data.ApplicationDate;

  //       this.spinner.hide();
  //     });
  // }

  // event voucher no change
  // onChangeVchNo(event:any)
  // {
    
  // }

//Date Formatting
  convertDateToString(str) {
    var date = new Date(str),
      mnth = ("0" + (date.getMonth() + 1)).slice(-2),
      day = ("0" + date.getDate()).slice(-2);
    return [day,mnth,date.getFullYear()].join("/");
  }

  onChangeVchNo() {
    this.processDate = this.CSTransactionVchForm.controls['ProcessDate'].value;
    this.processDate=typeof this.CSTransactionVchForm.value.ProcessDate == 'string' ? this.CSTransactionVchForm.value.ProcessDate : this.convertDateToString(this.CSTransactionVchForm.value.ProcessDate);
    this.applicationDate=typeof this.CSTransactionVchForm.value.ProcessDate == 'string' ? this.CSTransactionVchForm.value.ProcessDate : this.convertDateToString(this.CSTransactionVchForm.value.ProcessDate);
    console.log("ApplicationDate:",this.applicationDate)
    this.vchNo = this.CSTransactionVchForm.controls['VoucherNo'].value;
    this.ddlValue=this.CSTransactionVchForm.controls['ChangeFuntionType'].value;
    console.log("ddlValue:",this.ddlValue);
    console.log(this.vchNo);
    this.glCashCode= this.GetInputHelpData.GLCashCode;
    console.log("GLCashCodeValue:",this.glCashCode)
    if (this.processDate != this.applicationDate) {
      this.vchFlag = '1';
    } else {
      this.vchFlag = '0';
    }

      this.spinner.show();
      this.dailyCsTransactionVoucherService
        .GetVchInfo(this.vchNo, this.vchFlag, this.processDate,this.applicationDate,this.glCashCode,this.ddlValue)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.VoucherDetailsList = x;
            console.log("VoucherInformation:", this.VoucherDetailsList)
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
    
    // } else {
    //   this.VoucherDetailsList = null;
    // }
  }

  // event process date change
  // ProcessDateDateChange() {
  //   var fv = this.CSTransactionVchForm.value;
  //   var value = this.datepipe.transform(fv.ProcessDate, 'dd-MM-yyyy');
  //   this.CSTransactionVchForm.value.ProcessDate = this.editAccountService.convertDateToString(
  //     value
  //   );
  //   console.log(
  //     'This is updated process date',
  //     this.CSTransactionVchForm.value.ProcessDate
  //   );
  //   this.inputHelpData.ApplicationDate = this.CSTransactionVchForm.value.ProcessDate;
  // }


  //OnchangeFuntionType

  onChangeFunctionType()
  {
   this.showVoucherNo=true;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.CSTransactionVchForm.value;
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
    
    let vchNo = this.CSTransactionVchForm.controls['VoucherNo'].value;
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
