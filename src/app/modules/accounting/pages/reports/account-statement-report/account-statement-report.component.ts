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
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
  AccNoDetails,
} from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { ChequeBookReportService } from 'src/app/services/chequebook-report.service';
import {
  MemberDetailsCode,
  MemberDetailsCodeByOldAcNo,
} from 'src/app/interfaces/loan-info-report';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';

@Component({
  selector: 'app-account-statement-report',
  templateUrl: './account-statement-report.component.html',
  styleUrls: ['./account-statement-report.component.css'],
})
export class AccountStatementReportComponent implements OnInit, OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  public inputHelpAccNoDetails: AccNoDetails = new AccNoDetails();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  public MemberDetailsListByOldAcNo: MemberDetailsCodeByOldAcNo = new MemberDetailsCodeByOldAcNo();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;

  accInfoDetails = [];
  displayTabularData: boolean = false;

  IsActiveOrClosedText: any;
  chbIsActiveAccStatus: boolean;

  // chbIsAllMemberStatus: any;

  // chbIsAllAccTypeStatus: any;
  // chbIsAllTellerStatus: any;
  // chbIsAllBranchStatus: any;
  // IsAccTypeDisabled: any;
  // IsTellerDisabled: any;
  // IsBranchDisabled: any;
  // IsTrnDisabled: any;
  //chbShowZeroBalance: any;

  // chbIsAllTrnStatus: any;

  // ShowWhenUserlvl40: any;
  // ShowWhenUserlvlNot40: any;

  AccountStatementForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private chequeBookReportService: ChequeBookReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService
  ) {
    //this.reportModel.ReportName = 'AccountStatementIntPenalty01';
    //this.reportModel.ReportName = 'AccountStatementIntPenalty02';
    //this.reportModel.ReportName = 'AccountStatementIntPenalty05';
    //this.reportModel.ReportName = 'AccountStatementIntPenalty06';
    //this.reportModel.ReportName = 'AccountStatementIntPenalty07';
    // this.reportModel.ReportName = 'AccountStatement01';
    //this.reportModel.ReportName = 'AccountStatement02';

    //this.reportModel.ReportName = 'AccountStatement03';
    //this.reportModel.ReportName = 'AccountStatement04';
    // this.reportModel.ReportName = 'AccountStatement05';
    //this.reportModel.ReportName = 'AccountStatement06';
    //this.reportModel.ReportName = 'AccountStatement07';
    this.reportModel.ReportName = 'AccountStatement08';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
    //this.getUserDetails();
  }

  private initializeForm() {
    this.MemberDetailsList = null;

    this.IsActiveOrClosedText = 'Active A/c';
    this.chbIsActiveAccStatus = true;
    //  this.chbIsAllMemberStatus = true;
    // this.chbIsAllAccTypeStatus = true;
    // this.chbIsAllTellerStatus = true;
    // this.chbIsAllBranchStatus = true;
    // this.chbIsAllTrnStatus = true;
    //this.IsAccTypeDisabled = true;
    // this.IsTellerDisabled = true;
    // this.IsBranchDisabled = true;
    // this.IsTrnDisabled = true;
    // this.chbShowZeroBalance = false;
    // this.ShowWhenUserlvl40 = false;
    // this.ShowWhenUserlvlNot40 = true;

    this.AccountStatementForm = new FormGroup({
      // IsAllAccType: new FormControl('true'),
      // IsAllTeller: new FormControl('true'),
      // IsAllBranch: new FormControl('true'),
      // IsAllTrn: new FormControl('true'),

      //  IsOldMem: new FormControl(false),
      // AccTypeCode: new FormControl(''),
      // TellerCode: new FormControl(''),
      // BranchCode: new FormControl(''),
      // TrnCode: new FormControl(''),
      //  AccType: new FormControl('0'),
      // Teller: new FormControl('0'),
      // Branch: new FormControl('0'),
      // Trn: new FormControl('0'),
      IsOldMem: new FormControl(false),
      AccTypeCode: new FormControl('', Validators.required),
      AccType: new FormControl('0'),
      OldAcNo: new FormControl(''),
      MemNo: new FormControl('', Validators.required),
      MemName: new FormControl(''),
      AccNo: new FormControl('', Validators.required),
      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),
      Balance: new FormControl(''),
      Status: new FormControl(''),
      IsActiveAcc: new FormControl(true),
      ShowPenalty: new FormControl(false),
      // rbConsolidated: new FormControl('1'),
      // rbOptConsolidated: new FormControl('1'),

      //  IsAllMember: new FormControl('true'),
      //  MemNo: new FormControl(''),
      // MemName: new FormControl(''),

      // ShowZeroBalance: new FormControl('False'),
      // IssueFromDate: new FormControl(''),
      // IssueToDate: new FormControl(''),

      //AccStatus: new FormControl('1'),
    });
  }
  // private getUserDetails(): void {
  //   this.spinner.show();

  //   this.loanReceivedReportService
  //     .getUserInformation()
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data) => {
  //       this.UserData = data;
  //       console.log(this.UserData);

  //       // test for lvl40 user START
  //       // this.UserData.IdsFlag = 40;
  //       // test for lvl40 user END

  //       if (this.UserData.IdsFlag != 40) {
  //         this.ShowWhenUserlvl40 = false;
  //         this.ShowWhenUserlvlNot40 = true;
  //       } else {
  //         this.ShowWhenUserlvl40 = true;
  //         this.ShowWhenUserlvlNot40 = false;
  //       }

  //       this.spinner.hide();
  //     });
  // }
  private setDefaultOptions(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.AccountStatementForm.controls['IssueFromDate'].setValue(
          data.ApplicationDate
        );
        this.AccountStatementForm.controls['IssueToDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
  }

  onChangeOldAcNo(event: any) {
    let accType = this.AccountStatementForm.controls['AccType'].value;
    console.log(accType);
    let OldAcNoId = this.AccountStatementForm.controls['OldAcNo'].value;
    console.log(OldAcNoId);
    let isActive = this.AccountStatementForm.controls['IsActiveAcc'].value
      ? '1'
      : '0';
    console.log(isActive);
    if (accType && OldAcNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetMemberDetailsByOldAccNo(accType, OldAcNoId, isActive)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.MemberDetailsListByOldAcNo = x;
            // invalid memberno
            if (this.MemberDetailsListByOldAcNo.MemNo == 0) {
              this.toastr.error('Invalid Account Type or OldAcNo No!', 'Error');
            }
            if (this.MemberDetailsListByOldAcNo.MemberName) {
              this.AccountStatementForm.patchValue({
                MemNo: this.MemberDetailsListByOldAcNo.MemNo,
                MemName: this.MemberDetailsListByOldAcNo.MemberName,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccNo) {
              this.AccountStatementForm.patchValue({
                AccNo: this.MemberDetailsListByOldAcNo.AccNo,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccBalance) {
              this.AccountStatementForm.patchValue({
                Balance: this.MemberDetailsListByOldAcNo.AccBalance,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccStatusDescription) {
              this.AccountStatementForm.patchValue({
                Status: this.MemberDetailsListByOldAcNo.AccStatusDescription,
              });
            }

            console.log(this.MemberDetailsListByOldAcNo);
            console.log(this.MemberDetailsListByOldAcNo.MemberName);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.MemberDetailsListByOldAcNo = null;
    }
    this.getGetAccountInfoDetails();
  }

  onChangeAcNo(event: any) {
    let accType = this.AccountStatementForm.controls['AccType'].value;
    console.log(accType);
    let AcNoId = this.AccountStatementForm.controls['AccNo'].value;
    console.log(AcNoId);
    let isActive = this.AccountStatementForm.controls['IsActiveAcc'].value
      ? '1'
      : '0';
    console.log(isActive);
    if (accType && AcNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetMemberDetailsByAccNo(accType, AcNoId, isActive)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.MemberDetailsListByOldAcNo = x;
            // invalid memberno
            if (this.MemberDetailsListByOldAcNo.MemNo == 0) {
              this.toastr.error('Invalid Account Type or Account No!', 'Error');
            }
            if (this.MemberDetailsListByOldAcNo.MemberName) {
              this.AccountStatementForm.patchValue({
                MemNo: this.MemberDetailsListByOldAcNo.MemNo,
                MemName: this.MemberDetailsListByOldAcNo.MemberName,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccNo) {
              this.AccountStatementForm.patchValue({
                AccNo: this.MemberDetailsListByOldAcNo.AccNo,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccOldNumber) {
              this.AccountStatementForm.patchValue({
                OldAcNo: this.MemberDetailsListByOldAcNo.AccOldNumber,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccBalance) {
              this.AccountStatementForm.patchValue({
                Balance: this.MemberDetailsListByOldAcNo.AccBalance,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccStatusDescription) {
              this.AccountStatementForm.patchValue({
                Status: this.MemberDetailsListByOldAcNo.AccStatusDescription,
              });
            }

            console.log(this.MemberDetailsListByOldAcNo);
            console.log(this.MemberDetailsListByOldAcNo.MemberName);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.MemberDetailsListByOldAcNo = null;
    }
    this.getGetAccountInfoDetails();
  }

  onChangeMemNo(event: any) {
    let accType = this.AccountStatementForm.controls['AccType'].value;
    console.log(accType);
    let MemNoId = this.AccountStatementForm.controls['MemNo'].value;
    let isActive = this.AccountStatementForm.controls['IsActiveAcc'].value
      ? '1'
      : '0';
    console.log(isActive);
    console.log(MemNoId);
    if (accType && MemNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetMemberDetailsByMemNo(accType, MemNoId, isActive)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.MemberDetailsListByOldAcNo = x;
            // invalid memberno
            if (this.MemberDetailsListByOldAcNo.MemNo == 0) {
              this.toastr.error('Invalid Member No!', 'Error');
            }
            if (this.MemberDetailsListByOldAcNo.MemberName) {
              this.AccountStatementForm.patchValue({
                // MemNo: this.MemberDetailsListByOldAcNo.MemNo,
                MemName: this.MemberDetailsListByOldAcNo.MemberName,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccNo) {
              this.AccountStatementForm.patchValue({
                AccNo: this.MemberDetailsListByOldAcNo.AccNo,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccOldNumber) {
              this.AccountStatementForm.patchValue({
                OldAcNo: this.MemberDetailsListByOldAcNo.AccOldNumber,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccBalance) {
              this.AccountStatementForm.patchValue({
                Balance: this.MemberDetailsListByOldAcNo.AccBalance,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccStatusDescription) {
              this.AccountStatementForm.patchValue({
                Status: this.MemberDetailsListByOldAcNo.AccStatusDescription,
              });
            }
            console.log(this.MemberDetailsList);
            //console.log(this.MemberDetailsList.MemberName);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.MemberDetailsList = null;
    }

    // set AccNO Start
    // let memNumber = this.AccountStatementForm.controls['MemNo'].value;
    // let AccTypeCodeId = this.AccountStatementForm.controls['AccTypeCode'].value;
    // console.log(memNumber);
    // console.log(AccTypeCodeId);
    // if (memNumber && AccTypeCodeId) {
    //   this.spinner.show();
    //   this.chequeBookReportService
    //     .getAccountNo(memNumber, AccTypeCodeId)
    //     .pipe(takeUntil(this.destroy$))
    //     .subscribe((data) => {
    //       if (data.AccountNoList.length == 0) {
    //         this.spinner.hide();
    //         this.toastr.error('Invalid Account Type or Member No!', 'Error');
    //         this.AccountStatementForm.patchValue({
    //           AccType: 0,
    //           AccTypeCode: '',
    //           MemNo: '',
    //         });
    //       } else {
    //         this.inputHelpAccNoDetails = data;
    //         console.log(this.inputHelpAccNoDetails);
    //         this.AccountStatementForm.patchValue({
    //           AccNo: this.inputHelpAccNoDetails.AccountNoList[0].Description,
    //         });

    //         this.spinner.hide();
    //       }

    //       (err) => {
    //         this.spinner.hide();
    //       };
    //     });
    // } else {
    //   this.toastr.error('Invalid Account Type or Member No!', 'Error');
    // }
    // set AccNo End

    this.getGetAccountInfoDetails();
  }

  // Account Info table data
  getGetAccountInfoDetails = () => {
    let accType = this.AccountStatementForm.controls['AccType'].value;
    console.log(accType);
    let MemNoId = this.AccountStatementForm.controls['MemNo'].value;
    let isActive = this.AccountStatementForm.controls['IsActiveAcc'].value
      ? '1'
      : '0';
    console.log(isActive);
    console.log(MemNoId);

    if (accType && MemNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetAccountInfo(accType, MemNoId, isActive)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.accInfoDetails = x;
            console.log(
              'This is accInfoTable information',
              this.accInfoDetails
            );
            //show table
            console.log(
              'This is accInfoDetails.length',
              this.accInfoDetails.length
            );

            if (this.accInfoDetails.length > 0) {
              this.getTableReportData();
            } else {
              this.displayTabularData = false;
            }

            //show table

            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
            this.toastr.error('Invalid !', 'Error');
          }
        );
    }
  };

  public getTableReportData() {
    this.displayTabularData = true;
  }

  onChangeAccTypeCode(event: any) {
    let AccTypeCodeId = this.AccountStatementForm.controls['AccTypeCode'].value;
    console.log(AccTypeCodeId);
    if (AccTypeCodeId) {
      this.AccountStatementForm.patchValue({
        AccType: this.getSelectedItemIDAccType(
          AccTypeCodeId,
          this.inputHelpData.accTransferAccountTypeList
        ),
        OldAcNo: '',
        MemNo: '',
        MemName: '',
        AccNo: '',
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
      this.AccountStatementForm.patchValue({
        AccType: 0,
        AccTypeCode: '',
      });
    }
    return selected.Id;
  }
  onChangeAccType(event: any) {
    let AccTypeId = this.AccountStatementForm.controls['AccType'].value;
    console.log(AccTypeId);
    if (AccTypeId) {
      this.AccountStatementForm.patchValue({
        AccTypeCode: AccTypeId,
        OldAcNo: '',
        MemNo: '',
        MemName: '',
        AccNo: '',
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

  // checkIsAllMemberValue(e) {
  //   console.log(e);
  //   if (e) {
  //     this.chbIsAllMemberStatus = true;
  //     this.MemberDetailsList = null;
  //     this.LoanTimeAllotmentForm.controls['MemNo'].setValue('');
  //     this.LoanTimeAllotmentForm.controls['MemName'].setValue('');
  //   } else {
  //     this.chbIsAllMemberStatus = false;
  //   }
  // }

  // onChangeMemNo(event: any) {
  //   let IsOldCheck = this.MemberNomineeStatementForm.controls['IsOldMem'].value;
  //   console.log(IsOldCheck);
  //   let MemNoId = this.MemberNomineeStatementForm.controls['MemNo'].value;
  //   console.log(MemNoId);
  //   if (MemNoId) {
  //     this.spinner.show();
  //     this.loanInfoReportService
  //       .GetMemberDetails(IsOldCheck, MemNoId)
  //       .pipe(first())
  //       .subscribe(
  //         (x: any) => {
  //           this.spinner.hide();
  //           this.MemberDetailsList = x;
  //           // invalid memberno
  //           if (this.MemberDetailsList.MemberNo == 0) {
  //             this.toastr.error('Invalid Member No!', 'Error');
  //           }
  //           if (this.MemberDetailsList.MemberName) {
  //             this.MemberNomineeStatementForm.patchValue({
  //               //MemNo: this.MemberDetailsList.MemberNo,
  //               MemName: this.MemberDetailsList.MemberName,
  //             });
  //           }
  //           console.log(this.MemberDetailsList);
  //           console.log(this.MemberDetailsList.MemberName);
  //         },
  //         (err) => {
  //           this.spinner.hide();
  //         }
  //       );
  //   } else {
  //     this.MemberDetailsList = null;
  //   }
  // }

  public getSelectedItemText(value: any, collection: IdDescription[]): string {
    let selected = collection.find((x) => x.Id == value);
    return selected.Description;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.AccountStatementForm.value;
    this.reportModel.Values = [];

    this.reportModel.Values.push(
      new ReportKeyValue(
        'AccAtyClass',
        this.MemberDetailsListByOldAcNo.AccAtyClass
      )
    );

    // logic for report names start

    if (
      fValue.ShowPenalty &&
      this.MemberDetailsListByOldAcNo.AccAtyClass == '1'
    ) {
      //this.reportModel.ReportName = 'AccountStatementIntPenalty01';
      this.reportModel.ReportName = 'rptMCSAccountStatementIntPenalty01g';

      console.log(this.reportModel.ReportName);
    } else if (
      fValue.ShowPenalty &&
      this.MemberDetailsListByOldAcNo.AccAtyClass == '2'
    ) {
      // this.reportModel.ReportName = 'AccountStatementIntPenalty02';
      this.reportModel.ReportName = 'rptMCSAccountStatementIntPenalty02';

      console.log(this.reportModel.ReportName);
    } else if (
      fValue.ShowPenalty &&
      this.MemberDetailsListByOldAcNo.AccAtyClass == '5'
    ) {
      //this.reportModel.ReportName = 'AccountStatementIntPenalty05';
      this.reportModel.ReportName = 'rptMCSAccountStatementIntPenalty05';
      console.log(this.reportModel.ReportName);
    } else if (
      fValue.ShowPenalty &&
      this.MemberDetailsListByOldAcNo.AccAtyClass == '6'
    ) {
      //this.reportModel.ReportName = 'AccountStatementIntPenalty06';
      this.reportModel.ReportName = 'rptMCSAccountStatementIntPenalty06';

      console.log(this.reportModel.ReportName);
    } else if (
      fValue.ShowPenalty &&
      this.MemberDetailsListByOldAcNo.AccAtyClass == '7'
    ) {
      //this.reportModel.ReportName = 'AccountStatementIntPenalty07';
      this.reportModel.ReportName = 'rptMCSAccountStatementIntPenalty07';

      console.log(this.reportModel.ReportName);
    } else {
      if (this.MemberDetailsListByOldAcNo.AccAtyClass == '1') {
        // this.reportModel.ReportName = 'AccountStatement01';
        this.reportModel.ReportName = 'rptMCsAccountStatement01';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '2') {
        // this.reportModel.ReportName = 'AccountStatement02';
        this.reportModel.ReportName = 'rptMCsAccountStatement02';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '3') {
        // this.reportModel.ReportName = 'AccountStatement03';
        this.reportModel.ReportName = 'rptMCsAccountStatement03';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '4') {
        // this.reportModel.ReportName = 'AccountStatement04';
        this.reportModel.ReportName = 'rptMCsAccountStatement04';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '5') {
        //this.reportModel.ReportName = 'AccountStatement05';
        this.reportModel.ReportName = 'rptMCsAccountStatement05';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '6') {
        //this.reportModel.ReportName = 'AccountStatement06';
        this.reportModel.ReportName = 'rptMCsAccountStatement06';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '7') {
        // this.reportModel.ReportName = 'AccountStatement07';
        this.reportModel.ReportName = 'rptMCsAccountStatement07';

        console.log(this.reportModel.ReportName);
      } else if (this.MemberDetailsListByOldAcNo.AccAtyClass == '8') {
        // this.reportModel.ReportName = 'AccountStatement08';
        this.reportModel.ReportName = 'rptMCsAccountStatement08';

        console.log(this.reportModel.ReportName);
      }
    }

    //logic for report names end

    this.reportModel.Values.push(new ReportKeyValue('AccType', fValue.AccType));
    this.reportModel.Values.push(new ReportKeyValue('OldAcNo', fValue.OldAcNo));
    this.reportModel.Values.push(new ReportKeyValue('MemNo', fValue.MemNo));
    var mName = this.MemberDetailsListByOldAcNo.MemberName;
    this.reportModel.Values.push(new ReportKeyValue('MemberDesc', mName));
    this.reportModel.Values.push(new ReportKeyValue('AccNo', fValue.AccNo));
    this.reportModel.Values.push(
      new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IssueToDate', fValue.IssueToDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IsActiveAcc', fValue.IsActiveAcc ? '1' : '0')
    );
    this.reportModel.Values.push(
      new ReportKeyValue('ShowPenalty', fValue.ShowPenalty ? '1' : '0')
    );
    this.reportModel.Values.push(
      new ReportKeyValue(
        'AccTypeDesc',
        this.getSelectedItemText(
          fValue.AccType,
          this.inputHelpData.accTransferAccountTypeList
        )
      )
    );
    this.reportModel.Values.push(new ReportKeyValue('AcStatus', fValue.Status));

    // this.reportModel.Values.push(new ReportKeyValue('MemNo', fValue.MemNo));
    //start Member
    // if (this.chbIsAllMemberStatus) {
    //   this.reportModel.Values.push(
    //     new ReportKeyValue('MemberDesc', 'All Member')
    //   );
    // } else {
    // var mName = this.MemberDetailsList.MemberName;
    // this.reportModel.Values.push(new ReportKeyValue('MemberDesc', mName));
    //  }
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
    // let mNo = this.PrevTransTransferListForm.controls['MemNo'].value;
    // console.log(mNo);
    // if (mNo === '') {
    //   this.toastr.error('Please Input Member!', 'Error');
    // } else {

    if (this.AccountStatementForm.invalid) {
      this.toastr.warning('Please fill all the required field!');
      return;
    }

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
    // }
  };

  // public isActiveAccClick = () => {
  //   this.IsActiveOrClosedText = 'Closed A/c';
  //   this.getGetAccountInfoDetails();
  // };

  isActiveAccClick(e) {
    console.log(e);
    if (e) {
      this.chbIsActiveAccStatus = true;
      this.IsActiveOrClosedText = 'Active A/c';
      this.getGetAccountInfoDetails();
      this.AccountStatementForm.patchValue({
        AccNo: '',
        Balance: '',
        Status: '',
      });
    } else {
      this.chbIsActiveAccStatus = false;
      this.IsActiveOrClosedText = 'Closed A/c';
      this.getGetAccountInfoDetails();
      this.AccountStatementForm.patchValue({
        AccNo: '',
        Balance: '',
        Status: '',
      });
    }
  }

  bindSelectedAccNo(event: any) {
    //console.log(event.target.value);
    //alert(event.target.value);
    this.AccountStatementForm.patchValue({
      AccNo: event.target.value,
    });
    this.bindUsingSelectedAccNo(event.target.value);
  }
  bindUsingSelectedAccNo(AcNoId: string) {
    let accType = this.AccountStatementForm.controls['AccType'].value;
    console.log(accType);
    // let AcNoId = this.AccountStatementForm.controls['AccNo'].value;
    console.log(AcNoId);
    let isActive = this.AccountStatementForm.controls['IsActiveAcc'].value
      ? '1'
      : '0';
    console.log(isActive);
    if (accType && AcNoId) {
      this.spinner.show();
      this.loanInfoReportService
        .GetMemberDetailsByAccNo(accType, AcNoId, isActive)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.spinner.hide();
            this.MemberDetailsListByOldAcNo = x;
            // invalid memberno
            if (this.MemberDetailsListByOldAcNo.MemNo == 0) {
              this.toastr.error('Invalid Account Type or Account No!', 'Error');
            }
            if (this.MemberDetailsListByOldAcNo.MemberName) {
              this.AccountStatementForm.patchValue({
                MemNo: this.MemberDetailsListByOldAcNo.MemNo,
                MemName: this.MemberDetailsListByOldAcNo.MemberName,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccNo) {
              this.AccountStatementForm.patchValue({
                AccNo: this.MemberDetailsListByOldAcNo.AccNo,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccOldNumber) {
              this.AccountStatementForm.patchValue({
                OldAcNo: this.MemberDetailsListByOldAcNo.AccOldNumber,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccBalance) {
              this.AccountStatementForm.patchValue({
                Balance: this.MemberDetailsListByOldAcNo.AccBalance,
              });
            }

            if (this.MemberDetailsListByOldAcNo.AccStatusDescription) {
              this.AccountStatementForm.patchValue({
                Status: this.MemberDetailsListByOldAcNo.AccStatusDescription,
              });
            }

            console.log(this.MemberDetailsListByOldAcNo);
            console.log(this.MemberDetailsListByOldAcNo.MemberName);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    } else {
      this.MemberDetailsListByOldAcNo = null;
    }
    this.getGetAccountInfoDetails();
  }

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}
