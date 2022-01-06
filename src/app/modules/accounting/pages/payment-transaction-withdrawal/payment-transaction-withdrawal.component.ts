import { TransactionCode } from './../../../Models/HoseKeepingModel';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { PaymentWithdrawalService } from 'src/app/services/payment-withdrawal.service';
import {
  DepositTransformationModel,
  IAccountDetails,
  IWithdrawCreate,
  IWithdrawTransactionModel,
  VoucherChangeViewModel,
  WithdrawAccountViewModel,
  WithdrawalInputHelpViewModel,
  WithdrawalViewModel,
} from '../../models/payment-withdrawal.model';
import { AccountingService } from '../../services/accounting.service';
import { PaymentWithdrawalEventService } from '../../services/payment-withdrawal-event-service';
import { AddNomineeComponent } from '../approve-member-application/auto-new-account-openning/add-nominee/add-nominee.component';
import { ChequeBookCounterComponent } from '../counter-cheque-book/cheque-book-counter/cheque-book-counter.component';
import { CounterChequeBookComponent } from '../counter-cheque-book/counter-cheque-book.component';

@Component({
  selector: 'app-payment-transaction-withdrawal',
  templateUrl: './payment-transaction-withdrawal.component.html',
  styleUrls: ['./payment-transaction-withdrawal.component.css'],
})
export class PaymentTransactionWithdrawalComponent
  implements OnInit, OnDestroy
{
  paymentWithdrawalForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();

  public viewData: WithdrawalInputHelpViewModel =
    new WithdrawalInputHelpViewModel();
  public detailsData: IAccountDetails;
  public accountViewModel:WithdrawAccountViewModel; 
  hideDiv: boolean = false;
  showModal: boolean = false;
  public Transactions: FormArray;

  public withdrawalViewModel = new WithdrawalViewModel();
  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: PaymentWithdrawalService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private aService: AccountingService
  ) {
    this.detailsData = {
      Success: true,
    };
  }

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.paymentWithdrawalForm = this.fb.group({
      AccountTypeCode: new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl('0'),
      OldAccountNo: new FormControl(''),
      ManualAccountNo: new FormControl(''),
      AccountNo: new FormControl(''),
      MemberNo: new FormControl(''),
      TransactionTypeCode: new FormControl(''),
      TransactionType: new FormControl('0'),
      VoucherOrChqNo: new FormControl(''),
      BankChequeNo: new FormControl(''),
      BankCode: new FormControl(''),
      BankId: new FormControl('0'),
      SpInstruction: new FormControl(''),
      TotalAmount: new FormControl(0),
      MemType: new FormControl('0'),
      AccTypeClass: new FormControl('0'),
      AccProductGLCode: new FormControl('0'),
      VoucherNo: new FormControl('', [Validators.required]),
      Transactions: this.fb.array([]),
    });
  }
  public addItem(x: IWithdrawTransactionModel): void {
    this.Transactions = this.paymentWithdrawalForm.get(
      'Transactions'
    ) as FormArray;
    this.Transactions.push(this.AddToDepositedAccount(x)); 
    //this.getAccountDetails(x.AccNo);
  }

  private AddToDepositedAccount(x: IWithdrawTransactionModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      PayTypeDes: [x.PayTypeDes],
      TrnAmount: [x.TrnAmount],
      Id : [x.Id]
    });
  }
  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.viewData = data;
        data.Transactions.forEach((x) => {
          this.addItem(x);
        });
        this.spinner.hide();
      });
  }

  onAccountTypeChange(value: number): void {
    new PaymentWithdrawalEventService(
      this.paymentWithdrawalForm,
      this.viewData
    ).setAccountType(value);

    var fValue=this.paymentWithdrawalForm.value;
    console.log("this is form value", fValue)
    this.pService.OnAccountTypeChange(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.accountViewModel=data;
      console.log("This is account view", data)
      this.paymentWithdrawalForm.controls['AccProductGLCode'].setValue(data.AccProductGLCode);
      this.paymentWithdrawalForm.controls['AccTypeClass'].setValue(data.AccTypeClass);
      if(!data.Success){
        this.toaster.warning(data.Message);
        this.paymentWithdrawalForm.controls['AccountTypeId'].setValue(0);
        this.paymentWithdrawalForm.controls['AccountTypeCode'].setValue('');
      }
      });
  }

  onAccountNoSelect(value:string):void{
    this.spinner.show();
    this.pService.GetAccountDetails(value).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.detailsData=data;
      this.paymentWithdrawalForm.controls['AccountNo'].setValue(data.AccountNo);
      this.detailsData.HasMultipleAccount=false;
    });
  }

  onTransactionTypeChange(value: number): void {
    new PaymentWithdrawalEventService(
      this.paymentWithdrawalForm,
      this.viewData
    ).setTransactionType(value);
  }

  onMemberChange(): void {
    this.spinner.show();
    var fValue = this.paymentWithdrawalForm.value;
    this.viewData.AccountTypeId = fValue.AccountTypeId;
    this.viewData.MemberNo = fValue.MemberNo;
    this.pService
      .GetDetailsByMember(this.viewData)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log("this is member change response", data);
        this.spinner.hide();
        this.detailsData = data;
        this.paymentWithdrawalForm.controls['OldAccountNo'].setValue(
          data.OldAccountNo
        );
        this.paymentWithdrawalForm.controls['AccountNo'].setValue(
          data.AccountNo
        );
        if (!data.Success) {
          this.toaster.warning(data.Message);
        }
      });
  }

  onBankChange(value: number): void {
    var item = new SelectListFilter().getItem(this.viewData.BankList, value);
    this.paymentWithdrawalForm.controls['BankId'].setValue(
      item != null ? item.Id : 0
    );
    this.paymentWithdrawalForm.controls['BankCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
  }

  private getFormValue(): IWithdrawCreate {
    var fValue = this.paymentWithdrawalForm.value as IWithdrawCreate;
    fValue.AccountDetails = this.detailsData;
    return fValue;
  }

  onItemChange(i: number, x: FormGroup): void {
    
  }

  onCreate(): void {
    if (this.paymentWithdrawalForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    this.spinner.show();
    var fValue = this.getFormValue();
    this.pService
      .Submit(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (data.Success) {
          this.toaster.success('Transaction Successfully posted');
          location.reload();
        } else {
          this.toaster.warning(data.Message);
        }
      });
  }

  
  onVoucherChange(): void {
    var fValue = this.paymentWithdrawalForm.value as IWithdrawCreate;
    fValue.AccountDetails = this.detailsData;
    fValue.MemType = this.detailsData.MemType;
    this.spinner.show();
  //  var fValue = this.getFormValue();
    console.log("This is voucher change value", fValue)
    this.pService
      .onVoucherNoChange(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data:any) => {
        this.spinner.hide();
        console.log("This is response data", data);
        if (data.DivChqBookMSG) {
          this.showModal = true;
        } else {
          alert("This is false")
        }
      });
  }
  callChequebookModal() {
    this.showModal = false;
    this.aService.showHideDiv = false;
    this.aService.showDiv = true;
    const modalRef = this.modalService.open(ChequeBookCounterComponent,
      { size: 'lg', backdrop: 'static', keyboard: false, windowClass:'my-modal' });
  }

  hideModal(){
    this.showModal = false;
    this.paymentWithdrawalForm.controls["VoucherOrChqNo"].setValue('');
    
  }
}
