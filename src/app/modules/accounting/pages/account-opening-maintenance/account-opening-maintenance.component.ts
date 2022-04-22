import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import {
  AccountOpenInputHelp,
  IAccountOpenCreate,
  IAccountOpenPeriodSlab,
  IAccountOpenViewModel,
} from '../../models/account-open.model';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { AddNomineeComponent } from '../approve-member-application/auto-new-account-openning/add-nominee/add-nominee.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-account-opening-maintenance',
  templateUrl: './account-opening-maintenance.component.html',
  styleUrls: ['./account-opening-maintenance.component.css'],
})
export class AccountOpeningMaintenanceComponent implements OnInit, OnDestroy {
  accountOpenForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AccountOpenInputHelp = new AccountOpenInputHelp();
  public accountViewModel: IAccountOpenViewModel = new IAccountOpenViewModel();
  MemType: any = '';
  AccTypeClass: number;
  showNomiBtn: boolean = false;
  public slabDetails: IAccountOpenPeriodSlab;
  openDate:string;
  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: AccountOpenService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    public datepipe: DatePipe,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.accountOpenForm = this.fb.group({
      AccountTypeCode: new FormControl(''),
      AccountTypeId: new FormControl('0'),
      MemberNo: new FormControl(''),
      MemberName: new FormControl(''),
      OpenDate: new FormControl(''),
      DepositAmount: new FormControl(''),
      FixedDeposit: new FormControl(''),
      Period: new FormControl(''),
      InterestRate: new FormControl(''),
      MaturityDate: new FormControl(''),
      MaturityAmount: new FormControl(''),
      InterestBenefits: new FormControl(''),
      WithdrawalAccountTypeId: new FormControl('0'),
      InterestCalculationId: new FormControl('1'),
      AutoRenewalId: new FormControl('1'),
      SpecialInstruction: new FormControl(''),
      CorrAccountNo: new FormControl(''),
      CorrAccountDescriptipn: new FormControl(''),
      IsAutoTransCorrAccount: new FormControl(false),
      IsContractInt: new FormControl(false),
      OldAccountNo: new FormControl(''),
      SmsService: new FormControl('1'),
      ShareStatusId: new FormControl('0'),
    });
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        this.accountOpenForm.controls['OpenDate'].setValue(data.OpenDate);
        this.openDate = data.OpenDate;
        this.spinner.hide();
      });
  }

  onMemberChange(value: number): void {
    this.spinner.show();
    var fValue = this.accountOpenForm.value;
    this.pService
      .GetDetailsByMember(
        fValue.MemberNo,
        this.accountViewModel.AccCorrType,
        this.accountViewModel.AccFlag,
        this.accountViewModel.AccountTypeId
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        console.log('this is data', data);
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['MemberNo'].setValue('');
          this.showNomiBtn = false;
        } else {
          this.accountOpenForm.controls['MemberName'].setValue(data.MemberName);
          this.accountOpenForm.controls['CorrAccountNo'].setValue(
            data.CorrAccountNo
          );
          this.accountOpenForm.controls['CorrAccountDescriptipn'].setValue(
            data.CorrAccountDescriptipn
          );
          this.MemType = data.MemType;
          this.showNomiBtn = true;
        }
      });
  }

  onAccountTypeChange(value: number): void {
    this.spinner.show();
    var item = new SelectListFilter().getItem(
      this.inputHelpData.AccountTypeList,
      value
    );
    this.accountOpenForm.controls['AccountTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.accountOpenForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    var fValue = this.accountOpenForm.value as IAccountOpenCreate;
    this.pService
      .OnAccountTypeChange(fValue.AccountTypeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.accountViewModel = data;
        this.AccTypeClass = this.accountViewModel.AccountClassId;
        this.accountOpenForm.controls['DepositAmount'].setValue(
          data.DepositAmount
        );
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['AccountTypeId'].setValue(0);
          this.accountOpenForm.controls['AccountTypeCode'].setValue('');
        }
      });
  }

  dateChecker(){
    var opDate = "22/11/2013";
    var proDate = "22/11/2022";
    var arrOpDate = opDate.split('/');
    var fOpDate = arrOpDate[2]+'-'+arrOpDate[1]+'-'+arrOpDate[0];
    var arrProDate = proDate.split('/');
    var fProDate = arrProDate[2]+'-'+arrProDate[1]+'-'+arrProDate[0];
    var arrPros = new Date(fOpDate);
    var arrOp = new Date(fProDate);
    var value = new Date(this.accountOpenForm.value.OpenDate);
    if(value<arrOp){
      this.toaster.error("Date cannot be less then opening date");
      this.accountOpenForm.value.OpenDate = this.openDate;
      this.accountOpenForm.controls['OpenDate'].setValue(this.openDate);
    }
    else if(value>arrPros){
      this.toaster.error("Date cannot be greater then process date");
      this.accountOpenForm.value.OpenDate = this.openDate;
      this.accountOpenForm.controls['OpenDate'].setValue(this.openDate);
    }
  }

  onCreate(): void {
    if (this.accountOpenForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    var fValue = this.accountOpenForm.value as IAccountOpenCreate;
    console.log(fValue);
    fValue.AccTypeClass = this.AccTypeClass;
    fValue.SlabDetails = this.slabDetails;
    fValue.AccCorrType = this.accountViewModel.AccCorrType;
    this.spinner.show();
    this.pService
      .Submit(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (data.Success) {
          this.toaster.success(data.Message);
          //location.reload();
          this.initializeForm();
        } else {
          this.toaster.warning(data.Message);
        }
      });
  }
  keyPress(event: any) {
    const pattern = /[0-9\+\-\, ]/;

    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }
  CorrAccChangeHandler = (e) => {
    var fValue = this.accountOpenForm.value as IAccountOpenCreate;
    if (!fValue.MemberNo) {
      this.toaster.warning('Please Input Member No!');
      return;
    }
    this.pService
      .GetCorrAccDetailsAccountNo(
        +fValue.MemberNo,
        +this.MemType,
        e.target.value
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['CorrAccountNo'].setValue('');
          this.accountOpenForm.controls['CorrAccountDescriptipn'].setValue('');
        }
        this.accountOpenForm.controls['CorrAccountNo'].setValue(
          data.CorrAccountNo
        );
        this.accountOpenForm.controls['CorrAccountDescriptipn'].setValue(
          data.CorrAccountDescriptipn
        );
      });
  };

  changeDepositAmountHandler = (e) => {
    if (this.accountViewModel.AccountClassId == 1) {
      let DepositValidationData = {
        AccTypeClass: this.accountViewModel.AccountClassId,
        MinDepositAmt: this.accountViewModel.MinDepositAmt,
        DepositAmount: e.target.value,
        Period: this.accountOpenForm.value.Period ?? 0,
        MemType: this.MemType,
        AccountTypeId: this.accountViewModel.AccountTypeId,
      };
      this.spinner.show();
      this.pService
        .OnDepositAmountChange(DepositValidationData)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          this.spinner.hide();
        });
    } else if (this.accountViewModel.AccountClassId != 1) {
      let DepositValidationData = {
        AccTypeClass: this.accountViewModel.AccountClassId,
        MinDepositAmt: this.accountViewModel.MinDepositAmt,
        DepositAmount: e.target.value,
        Period: this.accountOpenForm.value.Period ?? 0,
        MemType: this.MemType,
        AccountTypeId: this.accountViewModel.AccountTypeId,
        OpenDate: this.accountOpenForm.value.OpenDate,
      };
      this.spinner.show();
      this.pService
        .OnDepositAmountChange(DepositValidationData)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          this.spinner.hide();
          if (!data.Success) {
            this.toaster.warning(data.Message);
            this.accountOpenForm.controls['DepositAmount'].setValue('');
            return;
          }
          this.accountOpenForm.controls['MaturityDate'].setValue(
            data.MaturityDate
          );
          this.accountOpenForm.controls['InterestRate'].setValue(
            data.InterestRate
          );
          this.accountOpenForm.controls['MaturityAmount'].setValue(
            data.MaturedAmount
          );
          this.accountOpenForm.controls['Period'].setValue(data.Period);
        });
    }
  };
  changeFixedDepositAmountHandler = (e) => {
    // let DepositValidationData = {
    //   AccTypeClass: this.accountViewModel.AccountClassId,
    //   MinDepositAmt: this.accountViewModel.MinDepositAmt,
    //   DepositAmount: e.target.value,
    //   Period: this.accountOpenForm.value.Period ?? 0,
    //   MemType: this.MemType,
    //   AccountTypeId: this.accountViewModel.AccountTypeId,
    // }
    // this.spinner.show();
    // console.log('=====send data', DepositValidationData )
    // this.pService.OnDepositAmountChange(DepositValidationData).pipe(takeUntil(this.destroy$)).subscribe(data => {
    //   this.spinner.hide();
    //   console.log('=========res data',data)
    // });
  };
  convertDateToString(str) {
    var date = new Date(str),
      mnth = ('0' + (date.getMonth() + 1)).slice(-2),
      day = ('0' + date.getDate()).slice(-2);
    return [day, mnth, date.getFullYear()].join('/');
  }

  changePeriodHandler = (e) => {
    if (!this.accountOpenForm.value.Period) {
      return;
    }
    let PeriodValidationData = {
      AccTypeClass: this.accountViewModel.AccountClassId,
      DepositAmount: this.accountOpenForm.value.DepositAmount,
      FixedDeposit: this.accountOpenForm.value.FixedDeposit,
      Period: this.accountOpenForm.value.Period ?? 0,
      OpenDate:
        typeof this.accountOpenForm.value.OpenDate == 'string'
          ? this.accountOpenForm.value.OpenDate
          : this.convertDateToString(this.accountOpenForm.value.OpenDate),
      MemType: this.MemType,
      AccountTypeId: this.accountViewModel.AccountTypeId,
      BenefitBy: this.accountViewModel.BenefitBy,
      BenefitWBy: this.accountViewModel.BenefitWBy,
    };
    this.spinner.show();
    console.log('=====send data', PeriodValidationData);
    this.pService
      .OnPeriodChange(PeriodValidationData)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.slabDetails = data;
        if (data.Success) {
          console.log('data', data);
          this.accountOpenForm.controls['MaturityDate'].setValue(
            data.MaturityDate
          );
          this.accountOpenForm.controls['InterestRate'].setValue(
            data.InterestRate
          );
          this.accountOpenForm.controls['MaturityAmount'].setValue(
            data.MaturedAmount
          );
          this.accountOpenForm.controls['InterestBenefits'].setValue(
            data.InterestBenefits
          );
        } else {
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['Period'].setValue('');
        }
      });
  };

  callNomineeModal(event: any) {
    this.pService.checkTemp = true;
    this.pService.MemNo = this.accountOpenForm.value.MemberNo;
    this.pService.AccNo = this.accountOpenForm.value.CorrAccountNo;
    this.pService.MemType = this.MemType;
    this.pService.AccType = this.accountOpenForm.value.AccountTypeCode;

    const modalRef = this.modalService.open(AddNomineeComponent, {
      size: 'lg',
      backdrop: 'static',
      keyboard: false,
      windowClass: 'my-modal',
    });
  }
}
