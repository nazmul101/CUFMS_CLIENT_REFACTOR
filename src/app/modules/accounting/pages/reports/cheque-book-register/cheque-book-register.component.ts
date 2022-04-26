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
  ChequeBookReportAccNoDetails,
} from 'src/app/Models/chequebook-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';

@Component({
  selector: 'app-cheque-book-register',
  templateUrl: './cheque-book-register.component.html',
  styleUrls: ['./cheque-book-register.component.css'],
})
export class ChequeBookRegisterComponent implements OnInit, OnDestroy {
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbIsAllMemberStatus: any;
  chbIsAllDateStatus: any;
  IsAccNoCodeDisabled: any;
  IsAccNoDisabled: any;
  ChequeBookReportByGroupForm: FormGroup;
  public inputHelpData: ChequeBookReportInputHelp = new ChequeBookReportInputHelp();
  public inputHelpDetails: ChequeBookReportAccTypeDetails = new ChequeBookReportAccTypeDetails();
  public inputHelpAccNoDetails: ChequeBookReportAccNoDetails = new ChequeBookReportAccNoDetails();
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
    this.reportModel.ReportName = 'ChequeBookReportByGroup';
    //this.reportModel.ReportName = 'ChequeBookReportList';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
    // this.spinner.show();
    // this.chequeBookReportService
    //   .getInputHelp()
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe((data) => {
    //     this.inputHelpData = data;
    //     console.log(this.inputHelpData);
    //     this.spinner.hide();
    //   });
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.chequeBookReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.ChequeBookReportByGroupForm.controls['IssueFromDate'].setValue(
          data.ApplicationDate
        );
        this.ChequeBookReportByGroupForm.controls['IssueToDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
  }

  private initializeForm() {
    this.chbIsAllMemberStatus = true;
    this.chbIsAllDateStatus = true;
    // this.IsAccNoCodeDisabled = true;
    this.IsAccNoDisabled = true;

    this.ChequeBookReportByGroupForm = new FormGroup({
      IsAllMember: new FormControl('true'),
      MemNo: new FormControl(''),
      AccTypeCode: new FormControl(''),
      AccType: new FormControl('0'),
      IsAllDate: new FormControl('true'),
      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),

      AccNo: new FormControl('0'),
    });
  }

  checkIsAllMemberValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllMemberStatus = true;
      this.ChequeBookReportByGroupForm.get('MemNo').disable();
      this.IsAccNoDisabled = true;
      this.chbIsAllMemberStatus = true;
      this.chbIsAllDateStatus = true;
      this.ChequeBookReportByGroupForm.controls['MemNo'].setValue('');
      this.ChequeBookReportByGroupForm.controls['AccNo'].setValue('0');
    } else {
      this.chbIsAllMemberStatus = false;

      this.ChequeBookReportByGroupForm.get('MemNo').enable();
      this.ChequeBookReportByGroupForm.get('AccNo').enable();
      this.IsAccNoDisabled = false;
    }
  }
  checkIsAllDateValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllDateStatus = true;
      this.ChequeBookReportByGroupForm.get('IssueFromDate').disable();
      this.ChequeBookReportByGroupForm.get('IssueToDate').disable();
    } else {
      this.chbIsAllDateStatus = false;
      this.ChequeBookReportByGroupForm.get('IssueFromDate').enable();
      this.ChequeBookReportByGroupForm.get('IssueToDate').enable();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.ChequeBookReportByGroupForm.value;
    this.reportModel.Values = [];
    this.reportModel.Values.push(
      new ReportKeyValue('IsAllMember', fValue.IsAllMember ? '0' : '1')
    );
    this.reportModel.Values.push(new ReportKeyValue('MemNo', fValue.MemNo));
    this.reportModel.Values.push(new ReportKeyValue('AccType', fValue.AccType));
    this.reportModel.Values.push(
      new ReportKeyValue('IsAllDate', fValue.IsAllDate ? '0' : '1')
    );
    if (this.chbIsAllDateStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('IssueFromDate', this.inputHelpData.ApplicationDate)
      );
      this.reportModel.Values.push(
        new ReportKeyValue('IssueToDate', this.inputHelpData.ApplicationDate)
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
      );
      this.reportModel.Values.push(
        new ReportKeyValue('IssueToDate', fValue.IssueToDate)
      );
    }

    this.reportModel.Values.push(new ReportKeyValue('AccNo', fValue.AccNo));
    this.reportModel.Values.push(
      new ReportKeyValue(
        'AccTypeDesc',
        this.getSelectedItemText(
          fValue.AccType,
          this.inputHelpData.AccountTypeList
        )
      )
    );
    if (fValue.IsAllMember) {
      //this.reportModel.ReportName = 'ChequeBookReportByGroup';
      this.reportModel.ReportName = 'rptChequeBookReportByGroup';
    } else {
      // this.reportModel.ReportName = 'ChequeBookReportList';
      this.reportModel.ReportName = 'rptChequeBookReportList';
    }
  }

  public getSelectedItemText(value: any, collection: IdDescription[]): string {
    let selected = collection.find((x) => x.Id == value);
    return selected.Description;
  }

  public getReportToken = () => {
    let AccType = this.ChequeBookReportByGroupForm.controls['AccType'].value;
    console.log(AccType);
    if (AccType == 0) {
      this.toastr.warning('Please Select Account Type!');
    } else {
      if (
        !this.chbIsAllMemberStatus &&
        this.ChequeBookReportByGroupForm.controls['MemNo'].value == ''
      ) {
        this.toastr.warning('Please Select Member No!');
        return;
      }
      this.spinner.show();
      this.setParameter();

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

  onChangeAccType(event: any) {
    let AccTypeId = this.ChequeBookReportByGroupForm.controls['AccType'].value;
    console.log(AccTypeId);
    if (AccTypeId) {
      this.ChequeBookReportByGroupForm.patchValue({
        AccTypeCode: AccTypeId,
      });
    }
  }

  onChangeMemNo(event: any) {
    let memNumber = this.ChequeBookReportByGroupForm.controls['MemNo'].value;
    let AccTypeCodeId = this.ChequeBookReportByGroupForm.controls['AccTypeCode']
      .value;
    console.log(memNumber);
    console.log(AccTypeCodeId);
    if (memNumber && AccTypeCodeId) {
      this.spinner.show();
      this.chequeBookReportService
        .getAccountNo(memNumber, AccTypeCodeId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          if (data.AccountNoList.length == 0) {
            this.spinner.hide();
            this.toastr.error('Invalid Account Type or Member No!', 'Error');
            this.ChequeBookReportByGroupForm.patchValue({
              AccType: 0,
              AccTypeCode: '',
              MemNo: '',
            });
          } else {
            this.inputHelpAccNoDetails = data;
            console.log(this.inputHelpAccNoDetails);
            this.ChequeBookReportByGroupForm.patchValue({
              AccNo: this.inputHelpAccNoDetails.AccountNoList[0].Description,
            });

            this.spinner.hide();
          }

          (err) => {
            this.spinner.hide();
          };
        });
    } else {
      this.toastr.error('Invalid Account Type or Member No!', 'Error');
    }
  }

  onChangeAccTypeCode(event: any) {
    let AccTypeCodeId = this.ChequeBookReportByGroupForm.controls['AccTypeCode']
      .value;
    console.log(AccTypeCodeId);
    if (AccTypeCodeId) {
      this.spinner.show();
      this.chequeBookReportService
        .getAccountTypeDetails(AccTypeCodeId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          if (data.AccountTypeDetails.length == 0) {
            this.spinner.hide();
            this.toastr.error('Invalid Account Type!', 'Error');
            this.ChequeBookReportByGroupForm.patchValue({
              AccType: 0,
              AccTypeCode: '',
            });
          } else {
            this.inputHelpDetails = data;
            console.log(this.inputHelpDetails);
            if (
              AccTypeCodeId == this.inputHelpDetails.AccountTypeDetails[0].Id
            ) {
              this.ChequeBookReportByGroupForm.patchValue({
                AccType: this.inputHelpDetails.AccountTypeDetails[0].Id,
              });
            } else {
              this.toastr.error('Invalid Account Type!', 'Error');
              this.ChequeBookReportByGroupForm.patchValue({
                AccType: 0,
                AccTypeCode: '',
              });
            }
            this.spinner.hide();
          }

          (err) => {
            this.spinner.hide();
          };
        });

      // if (AccTypeCodeId == this.inputHelpData.AccountTypeList[0].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[0].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[1].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[1].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[2].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[2].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[3].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[3].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[4].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[4].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[5].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[5].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[6].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[6].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[7].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[7].Id,
      //   });
      // } else if (AccTypeCodeId == this.inputHelpData.AccountTypeList[8].Id) {
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: this.inputHelpData.AccountTypeList[8].Id,
      //   });
      // } else {
      //   this.toastr.error('Invalid Account Type!', 'Error');
      //   this.ChequeBookReportByGroupForm.patchValue({
      //     AccType: 0,
      //     AccTypeCode: '',
      //   });
      // }
    }
  }

  private setIframe = (x: any) => {
    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    window.open(iFramePath, '_blank');
  };
}
