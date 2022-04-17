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
import { EncashmentService } from 'src/app/services/encashment.service';
import {
  EncashmentInputHelp,
  EncashmentAccountViewModel,
  EncashmentDataModel,
  IEncashmentAccountDetails,
  EncashmentCreateModel,
  IEncashmentTransactionModel,
  OldMemberViewModel,
} from '../../models/encashment.model';
import { ImageProcessingService } from 'src/app/services/image-processing.service';
import { UserInfo } from 'src/app/Models/Common.model';
import { Store, select } from '@ngrx/store';
import { getUserInfo } from 'src/app/selector/user.selectors';
@Component({
  selector: 'app-encashment',
  templateUrl: './encashment.component.html',
  styleUrls: ['./encashment.component.css'],
})
export class EncashmentComponent implements OnInit {
  EncashmentForm: FormGroup;
  UserData: UserInfo;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: EncashmentInputHelp = new EncashmentInputHelp();
  public accountViewModel: EncashmentAccountViewModel;
  public detailsData: EncashmentDataModel = new EncashmentDataModel();
  public accountDetailsData: IEncashmentAccountDetails;
  public Transactions: FormArray;
  imageUrl: string = '';

  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: EncashmentService,
    private imageService: ImageProcessingService,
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
    this.EncashmentForm = this.fb.group({
      AccountTypeCode: new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl('0'),
      AccountNo: new FormControl(''),
      OldAccountNo: new FormControl(''),
      ManualAccountNo: new FormControl(''),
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
        this.spinner.hide();
      });
  }
  public addItem(x: IEncashmentTransactionModel): void {
    this.Transactions = this.EncashmentForm.get('Transactions') as FormArray;
    this.Transactions.push(this.AddToTransactions(x));
  }
  public ReloadTransactions(data: IEncashmentTransactionModel[]): void {
    this.Transactions = this.EncashmentForm.get('Transactions') as FormArray;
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
    totalAmount =
      this.detailsData.Transactions[3].TrnAmount +
      this.detailsData.Transactions[4].TrnAmount;
    this.detailsData.TotalAmount = totalAmount;
    this.EncashmentForm.controls['TotalAmount'].setValue(totalAmount);
  }
  private AddToTransactions(x: IEncashmentTransactionModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      PayTypeDes: [x.PayTypeDes],
      TrnAmount: [x.TrnAmount],
    });
  }
  private getFormValue(): EncashmentCreateModel {
    var fValue = this.EncashmentForm.value as EncashmentCreateModel;
    fValue.AccProvisionMode = this.accountViewModel.AccProvisionMode;
    fValue.AccExpenseMode = this.accountViewModel.AccExpenseMode;
    fValue.Transactions = this.detailsData.Transactions;
    fValue.AccountDetails = this.accountDetailsData;
    return fValue;
  }

  onAccountTypeChange(value: number): void {
    this.spinner.show();
    var item = new SelectListFilter().getItem(
      this.inputHelpData.AccountTypeList,
      value
    );
    this.EncashmentForm.controls['AccountTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.EncashmentForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );

    var fValue = this.EncashmentForm.value;
    this.pService
      .OnAccountTypeChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.EncashmentForm.controls['AccountTypeId'].setValue(0);
          this.EncashmentForm.controls['AccountTypeCode'].setValue('');
          return;
        }
        document.getElementById(`OldAccountNo`).focus();
        this.accountViewModel = data;
        this.EncashmentForm.controls['AccProductGLCode'].setValue(
          data.AccProductGLCode
        );
        this.EncashmentForm.controls['AccTypeClass'].setValue(
          data.AccTypeClass
        );
        
      });
  }

  onOldAccNoChange(): void {
    var data = {
      OldMemNo: +this.EncashmentForm.controls['OldAccountNo'].value,
      AccType: +this.EncashmentForm.controls['AccountTypeCode'].value,
    };
    this.spinner.show();
    this.pService
      .GetDetailsByOldMemberNo(data as OldMemberViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.EncashmentForm.controls['OldAccountNo'].setValue('');
          this.toaster.warning(data.Message);
          return;
        }
        this.spinner.show();
        this.EncashmentForm.controls['MemberNo'].setValue(data.MemNo);
        var fValue = this.EncashmentForm.value;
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
            this.EncashmentForm.controls['MemType'].setValue(data.MemType);
            this.accountDetailsData = data.AccountDetails;
            this.EncashmentForm.controls['AccountNo'].setValue(
              data.AccountDetails.AccountNo
            );
          });
      });
  }

  onEnterOldAccHandler(e: KeyboardEvent){
    if (e.keyCode != 13) return;
    if(!this.EncashmentForm.controls['OldAccountNo'].value){
      document.getElementById(`ManualAccountNo`).focus()
      return;
    }
  }

  onEnterManualAccHandler(e: KeyboardEvent){
    if (e.keyCode != 13) return;
    if(!this.EncashmentForm.controls['ManualAccountNo'].value){
      document.getElementById(`MemberNo`).focus()
      return;
    }
  }

  onMemberChange(): void {
    this.spinner.show();
    var fValue = this.EncashmentForm.value;
    this.pService
      .GetDetailsByMember(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.EncashmentForm.controls['MemberNo'].setValue('');
          return;
        }
        if(!data.HasMultipleAccount) document.getElementById(`VoucherNo`).focus();
        this.detailsData = data;
        this.accountDetailsData = data.AccountDetails;
        this.EncashmentForm.controls['MemType'].setValue(data.MemType);
        this.EncashmentForm.controls['AccountNo'].setValue(
          data.AccountDetails.AccountNo
        );
        this.EncashmentForm.controls['OldAccountNo'].setValue(
          data.AccountDetails.OldAccountNo
        );
      });
  }

  onAccountNoSelect(value: string): void {
    var fValue = this.getFormValue();
    fValue.AccountNo = value;
    this.spinner.show();
    this.pService
      .GetAccountDetails(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.accountDetailsData = data.AccountDetails;
        this.EncashmentForm.controls['AccountNo'].setValue(
          data.AccountDetails.AccountNo
        );
        this.EncashmentForm.controls['OldAccountNo'].setValue(
          data.AccountDetails.OldAccountNo
        );
        this.detailsData.HasMultipleAccount = false;
        document.getElementById(`VoucherNo`).focus();
      });
  }

  OnVoucherNoChange(): void {
    this.spinner.show();
    var fValue = this.EncashmentForm.value as EncashmentDataModel;
    this.pService
      .OnVoucherNoChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.EncashmentForm.controls['VoucherNo'].setValue('');
          this.toaster.warning(data.Message);
          return;
        }
        document.getElementById(`TransactionTypeCode`).focus()
      });
  }

  onTransTypeChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.inputHelpData.TransactionTypeList,
      value
    );
    this.EncashmentForm.controls['TransactionTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.EncashmentForm.controls['TransactionTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    var fValue = this.getFormValue();
    fValue.MemRegNo = this.detailsData.MemRegNo;
    fValue.MemSubRegNo = this.detailsData.MemSubRegNo;
    fValue.MemColCode = this.detailsData.MemColCode;
    if (fValue.TransactionTypeCode == 48){
      setTimeout(()=> document.getElementById(`BankChequeNo`).focus(),100)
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
        this.accountDetailsData = data.AccountDetails;
        this.detailsData.Transactions = data.Transactions;
        this.ReloadTransactions(data.Transactions);
      });
  }
  
  onCheckHandler(){
    document.getElementById(`BankCode`).focus();
  }

  onBankChange(value:number):void{
    var item= new SelectListFilter().getItem(this.inputHelpData.BankList,value);
    this.EncashmentForm.controls['BankId'].setValue(item!=null?item.Id:0);
    this.EncashmentForm.controls['BankCode'].setValue(item!=null?item.Id.toString():'');
    var fValue = this.getFormValue();
    fValue.MemRegNo = this.detailsData.MemRegNo;
    fValue.MemSubRegNo = this.detailsData.MemSubRegNo;
    fValue.MemColCode = this.detailsData.MemColCode;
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
        this.accountDetailsData = data.AccountDetails;
        this.detailsData.Transactions = data.Transactions;
        this.ReloadTransactions(data.Transactions);
      });
  }

  onItemChange(i: number, x: FormGroup): void {
    var fValue = this.getFormValue() as EncashmentCreateModel;
    fValue.AccountDetails = this.accountDetailsData;
    var item = x.value as IEncashmentTransactionModel;
    fValue.Transactions[i].Selected = true;
    fValue.Transactions[i].TrnAmount = item.TrnAmount;
    this.pService
      .onAmountChange(fValue, i)
      .pipe(takeUntil(this.destroy$))
      .subscribe((r) => {
        if (r.Success) {
          this.detailsData.Transactions = r.Transactions;
          this.ReloadTransactions(r.Transactions);
        } else {
          this.toaster.warning(r.Message);
        }
      });
  }

  onUpdate(): void {
    if (this.EncashmentForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    var fValue = this.getFormValue() as EncashmentCreateModel;
    fValue.AccountDetails = this.accountDetailsData;
    fValue.AutoVchflag = this.UserData.AutoVchflag;
    console.log('====', fValue);
    this.spinner.show();
    this.pService
      .SubmitEncashment(fValue)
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

  ViewImage() {
    this.spinner.show();
    this.imageService
      .GetMemberImages(this.detailsData.MemberNo, this.detailsData.MemType)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.imageUrl = data.ImagePicture;
      });
  }

  hideImageModal() {
    this.imageUrl = '';
  }
}
