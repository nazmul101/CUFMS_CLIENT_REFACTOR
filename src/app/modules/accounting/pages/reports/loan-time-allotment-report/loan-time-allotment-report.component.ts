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

@Component({
  selector: 'app-loan-time-allotment-report',
  templateUrl: './loan-time-allotment-report.component.html',
  styleUrls: ['./loan-time-allotment-report.component.css'],
})
export class LoanTimeAllotmentReportComponent implements OnInit, OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;

  chbIsAllMemberStatus: any;

  //chbIsAllAccTypeStatus: any;
  //IsAccTypeDisabled: any;
  //chbShowZeroBalance: any;

  LoanTimeAllotmentForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService
  ) {
    this.reportModel.ReportName = 'LoanTimeAllotment';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
  }

  private initializeForm() {
    this.MemberDetailsList = null;

    this.chbIsAllMemberStatus = true;
    // this.chbIsAllAccTypeStatus = true;
    // this.IsAccTypeDisabled = true;
    // this.chbShowZeroBalance = false;

    this.LoanTimeAllotmentForm = new FormGroup({
      //IsAllAccType: new FormControl('true'),

      IsOldMem: new FormControl(false),
      AccTypeCode: new FormControl(''),
      AccType: new FormControl('0'),
      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),

      IsAllMember: new FormControl('true'),
      MemNo: new FormControl(''),
      MemName: new FormControl(''),

      // ShowZeroBalance: new FormControl('False'),
      // IssueFromDate: new FormControl(''),
      // IssueToDate: new FormControl(''),

      //AccStatus: new FormControl('1'),
    });
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.LoanTimeAllotmentForm.controls['IssueFromDate'].setValue(
          data.ApplicationDate
        );
        this.LoanTimeAllotmentForm.controls['IssueToDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
  }

  checkIsAllMemberValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllMemberStatus = true;
      this.MemberDetailsList = null;
      this.LoanTimeAllotmentForm.controls['MemNo'].setValue('');
      this.LoanTimeAllotmentForm.controls['MemName'].setValue('');
    } else {
      this.chbIsAllMemberStatus = false;
    }
  }

  onChangeMemNo(event: any) {
    let IsOldCheck = this.LoanTimeAllotmentForm.controls['IsOldMem'].value;
    console.log(IsOldCheck);
    let MemNoId = this.LoanTimeAllotmentForm.controls['MemNo'].value;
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
              this.toastr.error('Invalid Member No!', 'Error');
            }
            if (this.MemberDetailsList.MemberName) {
              this.LoanTimeAllotmentForm.patchValue({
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

  public getSelectedItemText(value: any, collection: IdDescription[]): string {
    let selected = collection.find((x) => x.Id == value);
    return selected.Description;
  }

  onChangeAccTypeCode(event: any) {
    let AccTypeCodeId = this.LoanTimeAllotmentForm.controls['AccTypeCode']
      .value;
    console.log(AccTypeCodeId);
    if (AccTypeCodeId) {
      this.LoanTimeAllotmentForm.patchValue({
        AccType: this.getSelectedItemIDAccType(
          AccTypeCodeId,
          this.inputHelpData.AccountTypeList
        ),
      });
      // start get acctype class
      // this.spinner.show();
      // this.loanReceivedReportService
      //   .getAccTypeClassDetails(AccTypeCodeId)
      //   .pipe(takeUntil(this.destroy$))
      //   .subscribe((data) => {
      //     this.accTypeClassData = data;
      //     console.log(this.accTypeClassData);

      //     if (this.accTypeClassData.AccTypeClass == 6) {
      //       this.reportModel.ReportName = 'LoanExpiryDate06';
      //     } else {
      //       this.reportModel.ReportName = 'LoanExpiryDate';
      //     }

      //     this.spinner.hide();

      //     (err) => {
      //       this.spinner.hide();
      //     };
      //   });
      //end get acctype class
    }
  }
  public getSelectedItemIDAccType(
    value: any,
    collection: IdDescription[]
  ): number {
    let selected = collection.find((x) => x.Id == value);
    if (selected != undefined) {
      return selected.Id;
    } else {
      this.toastr.error('Invalid Account Type!', 'Error');
      this.LoanTimeAllotmentForm.patchValue({
        AccType: 0,
        AccTypeCode: '',
      });
    }
    return selected.Id;
  }
  onChangeAccType(event: any) {
    let AccTypeId = this.LoanTimeAllotmentForm.controls['AccType'].value;
    console.log(AccTypeId);
    if (AccTypeId) {
      this.LoanTimeAllotmentForm.patchValue({
        AccTypeCode: AccTypeId,
      });
      //start get acc type class
      // this.spinner.show();
      // this.loanReceivedReportService
      //   .getAccTypeClassDetails(AccTypeId)
      //   .pipe(takeUntil(this.destroy$))
      //   .subscribe((data) => {
      //     this.accTypeClassData = data;
      //     console.log(this.accTypeClassData);

      //     if (this.accTypeClassData.AccTypeClass == 6) {
      //       this.reportModel.ReportName = 'LoanExpiryDate06';
      //     } else {
      //       this.reportModel.ReportName = 'LoanExpiryDate';
      //     }

      //     this.spinner.hide();

      //     (err) => {
      //       this.spinner.hide();
      //     };
      //   });
      //end get acc type class
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.LoanTimeAllotmentForm.value;
    this.reportModel.Values = [];

    this.reportModel.Values.push(new ReportKeyValue('AccType', fValue.AccType));
    this.reportModel.Values.push(
      new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IssueToDate', fValue.IssueToDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue(
        'AccTypeDesc',
        this.getSelectedItemText(
          fValue.AccType,
          this.inputHelpData.AccountTypeList
        )
      )
    );

    this.reportModel.Values.push(new ReportKeyValue('MemNo', fValue.MemNo));
    //start Member
    if (this.chbIsAllMemberStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('MemberDesc', 'All Member')
      );
    } else {
      var mName = this.MemberDetailsList.MemberName;
      this.reportModel.Values.push(new ReportKeyValue('MemberDesc', mName));
    }
    // end Member

    // this.reportModel.Values.push(
    //   new ReportKeyValue('ExpiryDate', fValue.ExpiryDate)
    // );
    //  this.reportModel.Values.push(new ReportKeyValue('AccType', fValue.AccType));
    // this.reportModel.Values.push(
    //   new ReportKeyValue('ShowZeroBalance', fValue.ShowZeroBalance ? '1' : '0')
    // );
  }

  public getReportToken = () => {
    let AccType = this.LoanTimeAllotmentForm.controls['AccType'].value;
    console.log(AccType);
    if (AccType == 0) {
      this.toastr.error('Please Select Account Type!', 'Error');
    } else {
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
    }
  };

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}
