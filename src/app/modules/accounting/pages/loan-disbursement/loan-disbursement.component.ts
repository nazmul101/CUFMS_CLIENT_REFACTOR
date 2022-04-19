import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { LoanDisbursementService } from 'src/app/services/loan-disbursement.service';
import {
  DisbursementAccountViewModel,
  IDisbursementAccountDetails,
  IDisbursementTransactionModel,
  LoanDisbursementCreateModel,
  LoanDisbursementDataModel,
  LoanDisbursementInputHelp,
} from '../../models/loan-disbursement.model';
import { UserInfo } from 'src/app/Models/Common.model';
import { Store, select } from '@ngrx/store';
import { getUserInfo } from 'src/app/selector/user.selectors';
@Component({
  selector: 'app-loan-disbursement',
  templateUrl: './loan-disbursement.component.html',
  styleUrls: ['./loan-disbursement.component.css'],
})
export class LoanDisbursementComponent implements OnInit, OnDestroy {
  UserData: UserInfo;
  loanDisbursementForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: LoanDisbursementInputHelp =
    new LoanDisbursementInputHelp();
  public detailsData: LoanDisbursementDataModel =
    new LoanDisbursementDataModel();
  public accountViewModel: DisbursementAccountViewModel;
  public accountDetailsData: IDisbursementAccountDetails;
  public Transactions: FormArray;
  public transactionList: IDisbursementTransactionModel[];
  public isDisabled: boolean = false;

  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: LoanDisbursementService,
    private spinner: NgxSpinnerService,
    private store: Store
  ) {
    this.accountDetailsData = { Success: true };
  }

  ngOnInit(): void {
    this.store.pipe(select(getUserInfo)).subscribe((userInfo: UserInfo) => {
      this.UserData = userInfo;
    });
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.loanDisbursementForm = this.fb.group({
      AccountTypeCode: new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl('0'),
      AccountNo: new FormControl(''),
      ApplicationNo: new FormControl(''),
      ApplicationDate: new FormControl(''),
      MemberNo: new FormControl('', [Validators.required]),
      VoucherNo: new FormControl(''),
      BankChequeNo: new FormControl(),
      BankCode: new FormControl(''),
      BankId: new FormControl('0'),
      TransactionTypeCode: new FormControl(''),
      TransactionTypeId: new FormControl('0'),
      TotalAmount: new FormControl(0),
      MemType: new FormControl('0'),
      AccTypeClass: new FormControl('0'),
      AccProductGLCode: new FormControl('0'),
      Transactions: this.fb.array([]),
    });
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        this.transactionList = data.Transactions;
        data.Transactions.forEach((x) => {
          this.addItem(x);
        });
        this.spinner.hide();
      });
  }

  onApplicationChange(): void {
    this.spinner.show();
    var fValue = this.loanDisbursementForm.value as LoanDisbursementCreateModel;
    this.pService
      .GetApplicationDetails(fValue.ApplicationNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
        } else {
          this.accountDetailsData = data.AccountInfo.AccountDetails;
          this.accountViewModel = data.AccountInfo;
          this.detailsData = data.MemberDetails;
          this.setApplicationData();
          document.getElementById(`VoucherNo`).focus();
        }
      });
  }

  setApplicationData(): void {
    this.loanDisbursementForm.controls['MemType'].setValue(
      this.detailsData.MemType
    );
    this.loanDisbursementForm.controls['AccProductGLCode'].setValue(
      this.accountViewModel.AccProductGLCode
    );
    this.loanDisbursementForm.controls['MemberNo'].setValue(
      this.detailsData.MemberNo
    );
    this.loanDisbursementForm.controls['AccountTypeCode'].setValue(
      this.accountViewModel.AccTypeCode.toString()
    );
    this.loanDisbursementForm.controls['AccountTypeId'].setValue(
      this.accountViewModel.AccTypeCode.toString()
    );
    this.loanDisbursementForm.controls['AccTypeClass'].setValue(
      this.accountViewModel.AccTypeClass
    );
    this.loanDisbursementForm.controls['AccountNo'].setValue(
      this.accountDetailsData.AccountNo
    );
    this.loanDisbursementForm.controls['ApplicationDate'].setValue(
      this.accountDetailsData.AccLoanAppDate
    );
  }

  onMemberChange(): void {
    this.spinner.show();
    var fValue = this.loanDisbursementForm.value;
    this.pService
      .GetDetailsByMember(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.detailsData = data;
        this.loanDisbursementForm.controls['MemType'].setValue(data.MemType);
        document.getElementById(`AccountTypeCode`).focus();
      });
  }

  OnVoucherNoChange(): void {
    this.spinner.show();
    var fValue = this.loanDisbursementForm.value as LoanDisbursementDataModel;
    this.pService
      .OnVoucherNoChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        document.getElementById(`TransactionTypeCode`).focus();
      });
  }

  onAccountTypeChange(value: number): void {
    this.spinner.show();
    var item = new SelectListFilter().getItem(
      this.inputHelpData.AccountTypeList,
      value
    );
    this.loanDisbursementForm.controls['AccountTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.loanDisbursementForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );

    var fValue = this.loanDisbursementForm.value;
    this.pService
      .OnAccountTypeChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.loanDisbursementForm.controls['AccountTypeId'].setValue(0);
          this.loanDisbursementForm.controls['AccountTypeCode'].setValue('');
          return;
        }
        this.accountViewModel = data;
        this.accountDetailsData = data.AccountDetails;
        this.loanDisbursementForm.controls['AccProductGLCode'].setValue(
          data.AccProductGLCode
        );
        this.loanDisbursementForm.controls['AccTypeClass'].setValue(
          data.AccTypeClass
        );
        this.loanDisbursementForm.controls['AccountNo'].setValue(
          this.accountDetailsData.AccountNo
        );
        this.loanDisbursementForm.controls['ApplicationNo'].setValue(
          this.accountDetailsData.AccLoanAppNo
        );
        this.loanDisbursementForm.controls['ApplicationDate'].setValue(
          this.accountDetailsData.AccLoanAppDate
        );
        document.getElementById(`VoucherNo`).focus();
      });
  }

  onTransTypeChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.inputHelpData.TransactionTypeList,
      value
    );
    this.loanDisbursementForm.controls['TransactionTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.loanDisbursementForm.controls['TransactionTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    var fValue = this.getFormValue();
    if (fValue.TransactionTypeCode == 48) {
      setTimeout(() => document.getElementById(`BankChequeNo`).focus(), 100);
      return;
    }
    this.spinner.show();
    this.pService
      .OnTransTypeChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.transactionList = data.Transactions;
        this.ReloadTransactions(data.Transactions);
        this.isDisabled = true;
      });
  }

  private getFormValue(): LoanDisbursementCreateModel {
    var fValue = this.loanDisbursementForm.value as LoanDisbursementCreateModel;
    fValue.Transactions = this.transactionList;
    fValue.AccountDetails = this.accountDetailsData;
    return fValue;
  }

  onChequeHandler() {
    document.getElementById(`BankCode`).focus();
  }

  onBankChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.inputHelpData.BankList,
      value
    );
    this.loanDisbursementForm.controls['BankId'].setValue(
      item != null ? item.Id : 0
    );
    this.loanDisbursementForm.controls['BankCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    this.spinner.show();
    var fValue = this.getFormValue();
    this.pService
      .OnTransTypeChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.transactionList = data.Transactions;
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.ReloadTransactions(data.Transactions);
        this.isDisabled = true;
      });
  }

  public addItem(x: IDisbursementTransactionModel): void {
    this.Transactions = this.loanDisbursementForm.get(
      'Transactions'
    ) as FormArray;
    this.Transactions.push(this.AddToTransactions(x));
  }

  public ReloadTransactions(data: IDisbursementTransactionModel[]): void {
    this.Transactions = this.loanDisbursementForm.get(
      'Transactions'
    ) as FormArray;
    while (this.Transactions.length !== 0) {
      this.Transactions.removeAt(0);
    }
    data.forEach((x) => {
      this.addItem(x);
    });
    this.CalculateAmount();
  }

  private CalculateAmount(): void {
    let totalAmount = 0;
    this.transactionList.forEach((x) => {
      totalAmount += x.TrnAmount;
    });
    this.detailsData.TotalAmount = totalAmount;
    this.loanDisbursementForm.controls['TotalAmount'].setValue(totalAmount);
  }

  private AddToTransactions(x: IDisbursementTransactionModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      PayTypeDes: [x.PayTypeDes],
      TrnAmount: [x.TrnAmount],
    });
  }

  onItemChange(i: number, x: FormGroup): void {
    var fValue = this.getFormValue() as LoanDisbursementCreateModel;
    var item = x.value as IDisbursementTransactionModel;
    fValue.Transactions[i].Selected = true;
    fValue.Transactions[i].PayTypeDes = item.PayTypeDes;
    fValue.Transactions[i].TrnAmount = item.TrnAmount;
    this.pService
      .onItemChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((r) => {
        if (!r.Success) {
          this.toaster.warning(r.Message);
        }
        this.transactionList = r.Transactions;
        this.ReloadTransactions(r.Transactions);
      });
  }

  onCreate(): void {
    if (this.loanDisbursementForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    this.spinner.show();
    var fValue = this.getFormValue() as LoanDisbursementCreateModel;
    fValue.AutoVchflag = this.UserData.AutoVchflag;
    this.pService
      .Submit(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.toaster.success(data.Message);
        setTimeout(() => {
          location.reload();
        }, 3000);
      });
  }

  onCancel(): void {
    location.reload();
  }
}
