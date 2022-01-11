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
import { JournalReportService } from 'src/app/services/journal-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { JournalReportInputHelp } from 'src/app/Models/journal-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';

@Component({
  selector: 'app-journal-report',
  templateUrl: './journal-report.component.html',
  styleUrls: ['./journal-report.component.css'],
})
export class JournalReportComponent implements OnInit, OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  public inputHelpData2: JournalReportInputHelp = new JournalReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;

  chbIsAllAccTypeStatus: any;
  chbIsAllCollectorStatus: any;
  chbIsAllGroupStatus: any;
  chbIsAllTellerStatus: any;
  chbIsAllMemberStatus: any;
  chbIsAllPurposeStatus: any;
  chbIsAllGenderStatus: any;
  chbIsAllDisburseStatus: any;

  IsAccTypeDisabled: any;
  IsCollectorDisabled: any;
  IsGroupDisabled: any;
  IsTellerDisabled: any;
  IsPurposeDisabled: any;
  IsGenderDisabled: any;
  IsDisburseDisabled: any;
  IsVchNoDisabled: any;

  LoanDisbursementForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private journalReportService: JournalReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private loanInfoReportService: LoanInfoReportService
  ) {
    this.reportModel.ReportName = 'GLTransactionDetailList';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
    this.setDefaultOptions2();
  }

  private initializeForm() {
    this.MemberDetailsList = null;

    this.chbIsAllAccTypeStatus = true;
    this.chbIsAllCollectorStatus = true;
    this.chbIsAllGroupStatus = true;
    this.chbIsAllTellerStatus = true;
    this.chbIsAllMemberStatus = true;
    this.chbIsAllPurposeStatus = true;
    this.chbIsAllGenderStatus = true;
    this.chbIsAllDisburseStatus = true;

    this.IsAccTypeDisabled = true;
    this.IsCollectorDisabled = true;
    this.IsGroupDisabled = true;
    this.IsTellerDisabled = true;
    this.IsPurposeDisabled = true;
    this.IsGenderDisabled = true;
    this.IsDisburseDisabled = true;
    this.IsVchNoDisabled = true;

    this.LoanDisbursementForm = new FormGroup({
      IsOldMem: new FormControl(false),

      IsAllAccType: new FormControl('true'),
      AccTypeCode: new FormControl(''),
      AccType: new FormControl('0'),
      IsAllCollector: new FormControl('true'),
      CollectorCode: new FormControl(''),
      Collector: new FormControl('0'),
      IsAllGroup: new FormControl('true'),
      GroupCode: new FormControl(''),
      Group: new FormControl('0'),

      IsAllTeller: new FormControl('true'),
      TellerCode: new FormControl(''),
      Teller: new FormControl('0'),

      IsAllPurpose: new FormControl('true'),
      PurposeCode: new FormControl(''),
      // Purpose: new FormControl('0'),

      IsAllMember: new FormControl('true'),
      MemNo: new FormControl(''),
      // MemName: new FormControl(''),

      IsAllGender: new FormControl('true'),
      Gender: new FormControl('0'),

      IsAllDisburse: new FormControl('true'),
      Disburse: new FormControl('0'),

      rbCollection: new FormControl('0'),

      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),
      // chbSkipLoanPurpose: new FormControl('true'),
      rbReportName: new FormControl('1'),
    });
  }

  //events GL Code
  checkIsAllAccTypeValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllAccTypeStatus = true;
      this.IsAccTypeDisabled = true;
      this.LoanDisbursementForm.controls['AccType'].setValue('0');
      this.LoanDisbursementForm.controls['AccTypeCode'].setValue('');
    } else {
      this.chbIsAllAccTypeStatus = false;
      this.LoanDisbursementForm.get('AccType').enable();
    }
  }

  onChangeAccTypeCode(event: any) {
    let AccTypeCodeId = this.LoanDisbursementForm.controls['AccTypeCode'].value;
    console.log(AccTypeCodeId);
    if (AccTypeCodeId) {
      this.LoanDisbursementForm.patchValue({
        AccType: this.getSelectedItemIDAccType(
          AccTypeCodeId,
          this.inputHelpData2.GLcodeList
        ),
      });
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
      this.toastr.error('Invalid GL Code!', 'Error');
      this.LoanDisbursementForm.patchValue({
        AccType: 0,
        AccTypeCode: '',
      });
    }
    return selected.Id;
  }

  onChangeAccType(event: any) {
    let AccTypeId = this.LoanDisbursementForm.controls['AccType'].value;
    console.log(AccTypeId);
    if (AccTypeId) {
      this.LoanDisbursementForm.patchValue({
        AccTypeCode: AccTypeId,
      });
    }
  }

  // events Trn.Type
  checkIsAllCollectorValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllCollectorStatus = true;
      this.IsCollectorDisabled = true;
      this.LoanDisbursementForm.controls['Collector'].setValue('0');
      this.LoanDisbursementForm.controls['CollectorCode'].setValue('');
    } else {
      this.chbIsAllCollectorStatus = false;
      this.LoanDisbursementForm.get('Collector').enable();
    }
  }

  onChangeCollectorCode(event: any) {
    let CollectorCodeId = this.LoanDisbursementForm.controls['CollectorCode']
      .value;
    console.log(CollectorCodeId);
    if (CollectorCodeId) {
      this.LoanDisbursementForm.patchValue({
        Collector: this.getSelectedItemIDCollector(
          CollectorCodeId,
          this.inputHelpData2.TrnTypeList
        ),
      });
    }
  }

  public getSelectedItemIDCollector(
    value: any,
    collection: IdDescription[]
  ): number {
    let selected = collection.find((x) => x.Id == value);
    if (selected != undefined) {
      return selected.Id;
    } else {
      this.toastr.error('Invalid Trn.Type !', 'Error');
      this.LoanDisbursementForm.patchValue({
        Collector: 0,
        CollectorCode: '',
      });
    }
    return selected.Id;
  }

  onChangeCollector(event: any) {
    let CollectorId = this.LoanDisbursementForm.controls['Collector'].value;
    console.log(CollectorId);
    if (CollectorId) {
      this.LoanDisbursementForm.patchValue({
        CollectorCode: CollectorId,
      });
    }
  }

  // events Trn.Mode
  checkIsAllGroupValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllGroupStatus = true;
      this.IsGroupDisabled = true;
      this.LoanDisbursementForm.controls['Group'].setValue('0');
      this.LoanDisbursementForm.controls['GroupCode'].setValue('');
    } else {
      this.chbIsAllGroupStatus = false;
      this.LoanDisbursementForm.get('Group').enable();
    }
  }
  onChangeGroupCode(event: any) {
    let GroupCodeId = this.LoanDisbursementForm.controls['GroupCode'].value;
    console.log(GroupCodeId);
    if (GroupCodeId) {
      this.LoanDisbursementForm.patchValue({
        Group: this.getSelectedItemIDGroup(
          GroupCodeId,
          this.inputHelpData2.TrnModeList
        ),
      });
    }
  }
  public getSelectedItemIDGroup(
    value: any,
    collection: IdDescription[]
  ): number {
    let selected = collection.find((x) => x.Id == value);
    if (selected != undefined) {
      return selected.Id;
    } else {
      this.toastr.error('Invalid Trn.Mode !', 'Error');
      this.LoanDisbursementForm.patchValue({
        Group: 0,
        GroupCode: '',
      });
    }
    return selected.Id;
  }

  onChangeGroup(event: any) {
    let GroupId = this.LoanDisbursementForm.controls['Group'].value;
    console.log(GroupId);
    if (GroupId) {
      this.LoanDisbursementForm.patchValue({
        GroupCode: GroupId,
      });
    }
  }

  // events Vch.No.
  checkIsAllMemberValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllMemberStatus = true;
      this.IsVchNoDisabled = true;
      // this.MemberDetailsList = null;
      this.LoanDisbursementForm.controls['MemNo'].setValue('');
      // this.LoanDisbursementForm.controls['MemName'].setValue('');
    } else {
      this.chbIsAllMemberStatus = false;
      this.IsVchNoDisabled = false;
      this.LoanDisbursementForm.get('MemNo').enable();
    }
  }

  // events TransactionType
  checkIsAllGenderValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllGenderStatus = true;

      this.IsGenderDisabled = true;
      this.LoanDisbursementForm.controls['Gender'].setValue('0');
    } else {
      this.chbIsAllGenderStatus = false;
      this.LoanDisbursementForm.get('Gender').enable();
    }
  }

  // events Normal Transaction
  checkIsAllDisburseValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllDisburseStatus = true;

      this.IsDisburseDisabled = true;
      this.LoanDisbursementForm.controls['Disburse'].setValue('0');
    } else {
      this.chbIsAllDisburseStatus = false;
      this.LoanDisbursementForm.get('Disburse').enable();
    }
  }

  // events User id/ teller
  checkIsAllTellerValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllTellerStatus = true;
      this.IsTellerDisabled = true;
      this.LoanDisbursementForm.controls['Teller'].setValue('0');
      this.LoanDisbursementForm.controls['TellerCode'].setValue('');
    } else {
      this.chbIsAllTellerStatus = false;
      this.LoanDisbursementForm.get('Teller').enable();
    }
  }
  onChangeTellerCode(event: any) {
    let TellerCodeId = this.LoanDisbursementForm.controls['TellerCode'].value;
    console.log(TellerCodeId);
    if (TellerCodeId) {
      this.LoanDisbursementForm.patchValue({
        Teller: this.getSelectedItemIDTeller(
          TellerCodeId,
          this.inputHelpData.cashDisbTellerList
        ),
      });
    }
  }

  public getSelectedItemIDTeller(
    value: any,
    collection: IdDescription[]
  ): number {
    let selected = collection.find((x) => x.Id == value);
    if (selected != undefined) {
      return selected.Id;
    } else {
      this.toastr.error('Invalid Teller !', 'Error');
      this.LoanDisbursementForm.patchValue({
        Teller: 0,
        TellerCode: '',
      });
    }
    return selected.Id;
  }

  onChangeTeller(event: any) {
    let TellerId = this.LoanDisbursementForm.controls['Teller'].value;
    console.log(TellerId);
    if (TellerId) {
      this.LoanDisbursementForm.patchValue({
        TellerCode: TellerId,
      });
    }
  }

  // events Transaction Amount
  checkIsAllPurposeValue(e) {
    console.log(e);
    if (e) {
      this.chbIsAllPurposeStatus = true;
      this.IsPurposeDisabled = true;
      // this.LoanDisbursementForm.controls['Purpose'].setValue('0');
      this.LoanDisbursementForm.controls['PurposeCode'].setValue('');
    } else {
      this.chbIsAllPurposeStatus = false;
      this.LoanDisbursementForm.get('PurposeCode').enable();
    }
  }

  onChangePurpose(event: any) {
    let PurposeId = this.LoanDisbursementForm.controls['Purpose'].value;
    console.log(PurposeId);
    if (PurposeId) {
      this.LoanDisbursementForm.patchValue({
        PurposeCode: PurposeId,
      });
    }
  }

  public getSelectedItemText(value: any, collection: IdDescription[]): string {
    let selected = collection.find((x) => x.Id == value);
    return selected.Description;
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log(this.inputHelpData);
        this.LoanDisbursementForm.controls['IssueFromDate'].setValue(
          data.ApplicationDate
        );
        this.LoanDisbursementForm.controls['IssueToDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
  }

  private setDefaultOptions2(): void {
    this.spinner.show();
    this.journalReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData2 = data;
        console.log(this.inputHelpData2);

        this.spinner.hide();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.LoanDisbursementForm.value;
    this.reportModel.Values = [];

    // report Name

    // if (fValue.chbSkipLoanPurpose) {
    //   this.reportModel.ReportName = 'GLTransactionDetailList';
    // } else {
    //   this.reportModel.ReportName = 'GLTransactionDetailList';
    // }

    if (fValue.rbReportName === '1') {
      this.reportModel.ReportName = 'GLTransactionDetailList';
    } else if (fValue.rbReportName === '2') {
      this.reportModel.ReportName = 'GLTransactionSummaryList';
    } else if (fValue.rbReportName === '3') {
      this.reportModel.ReportName = 'GLTransactionSummaryListByGLCode';
    } else {
      this.reportModel.ReportName = 'GLTransactionDetailListByVch';
    }
    // report Name

    // this.reportModel.Values.push(
    //   new ReportKeyValue('rbAccNoWise', fValue.rbAccNoWise)
    // );

    this.reportModel.Values.push(
      new ReportKeyValue('rbCollection', fValue.rbCollection)
    );

    this.reportModel.Values.push(
      new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IssueToDate', fValue.IssueToDate)
    );

    this.reportModel.Values.push(new ReportKeyValue('GLCode', fValue.AccType));
    this.reportModel.Values.push(
      new ReportKeyValue('Trn.Type', fValue.Collector)
    );
    this.reportModel.Values.push(new ReportKeyValue('Trn.Mode', fValue.Group));
    this.reportModel.Values.push(
      new ReportKeyValue('TransactionType', fValue.Gender)
    );
    this.reportModel.Values.push(new ReportKeyValue('Teller', fValue.Teller));
    this.reportModel.Values.push(
      new ReportKeyValue('NormalTransactionType', fValue.Disburse)
    );

    // start Transaction Amount
    if (this.chbIsAllPurposeStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('TransactionAmount', '0')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue('TransactionAmount', fValue.PurposeCode)
      );
    }

    // start vch no
    if (this.chbIsAllMemberStatus) {
      this.reportModel.Values.push(new ReportKeyValue('Vch.No.', '0'));
    } else {
      this.reportModel.Values.push(new ReportKeyValue('Vch.No.', fValue.MemNo));
    }

    //start GL Code
    if (this.chbIsAllAccTypeStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('GLCodeDesc', 'All GLCode')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'GlCodeDesc',
          this.getSelectedItemText(
            fValue.AccType,
            this.inputHelpData2.GLcodeList
          )
        )
      );
    }
    // end GL Code

    // start Trn.Mode
    if (this.chbIsAllGroupStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('Trn.ModeDesc', 'All Trn.Mode')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'Trn.ModeDesc',
          this.getSelectedItemText(
            fValue.Group,
            this.inputHelpData2.TrnModeList
          )
        )
      );
    }
    // end Trn.Mode

    //start Trn.Type
    if (this.chbIsAllCollectorStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('Trn.TypeDesc', 'All Trn.Type')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'Trn.TypeDesc',
          this.getSelectedItemText(
            fValue.Collector,
            this.inputHelpData2.TrnTypeList
          )
        )
      );
    }
    //end Trn.Type

    //start Teller
    if (this.chbIsAllTellerStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('TellerDesc', 'All Teller')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'TellerDesc',
          this.getSelectedItemText(
            fValue.Teller,
            this.inputHelpData.cashDisbTellerList
          )
        )
      );
    }
    // end Teller

    //start TransactionType
    if (this.chbIsAllGenderStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('TransactionTypeDesc', 'All TransactionType')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'TransactionTypeDesc',
          this.getSelectedItemText(
            fValue.Gender,
            this.inputHelpData2.TransactionTypeList
          )
        )
      );
    }
    // end TransactionType

    //start Normal Transaction
    if (this.chbIsAllDisburseStatus) {
      this.reportModel.Values.push(
        new ReportKeyValue('NormalTransactionDesc', 'All Normal Transaction')
      );
    } else {
      this.reportModel.Values.push(
        new ReportKeyValue(
          'NormalTransactionTypeDesc',
          this.getSelectedItemText(
            fValue.Disburse,
            this.inputHelpData2.NormalTransactionTypeList
          )
        )
      );
    }
    // end Normal Transaction
  }

  public getReportToken = () => {
    // let mNo = this.PrevTransTransferListForm.controls['MemNo'].value;
    // console.log(mNo);
    // if (mNo === '') {
    //   this.toastr.error('Please Input Member!', 'Error');
    // } else {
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

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}
