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
  VoucherChangeViewModel,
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
  hideDiv: boolean = false;
  showModal: boolean = false;
  public DepositTransactions: FormArray;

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
      AccountType: new FormControl('0'),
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
      DepositTransactions: this.fb.array([]),
    });
  }
  public addItem(x: DepositTransformationModel): void {
    this.DepositTransactions = this.paymentWithdrawalForm.get(
      'DepositTransactions'
    ) as FormArray;
    this.DepositTransactions.push(this.AddToDepositedAccount(x)); 
    //this.getAccountDetails(x.AccNo);
  }

  private AddToDepositedAccount(x: DepositTransformationModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo==0?"":x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      TrnDesc: [x.GLAccNo==0?"":x.TrnDesc],
      TrnAmount: [x.GLAccNo==0?"":x.TrnAmount],
      MarkRecord: [x.MarkRecord],
      PayTypeCode: [x.PayTypeCode],
      ReadOnlyFlag: [x.ReadOnlyFlag],
      StepsFlag: [x.StepsFlag],
      ID : [x.ID],
    });
  }
  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.viewData = data;
        this.spinner.hide();
      });
  }

  onAccountTypeChange(value: number): void {
    new PaymentWithdrawalEventService(
      this.paymentWithdrawalForm,
      this.viewData
    ).setAccountType(value);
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
    this.viewData.AccountTypeId = fValue.AccountType;
    this.viewData.MemberNo = fValue.MemberNo;
    this.pService
      .GetDetailsByMember(this.viewData)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log("this is data", data);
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
    this.withdrawalViewModel.AccountTypeId = this.paymentWithdrawalForm.value.AccountTypeCode;
    this.withdrawalViewModel.MemberNo = this.paymentWithdrawalForm.value.MemberNo;
    this.withdrawalViewModel.OldAccNo = this.paymentWithdrawalForm.value.OldAccountNo;
    this.withdrawalViewModel.TransactionTypeId = this.paymentWithdrawalForm.value.TransactionTypeCode;
    this.withdrawalViewModel.TransactionType = this.paymentWithdrawalForm.value.TransactionCode;
    this.withdrawalViewModel.AccountNo = this.paymentWithdrawalForm.value.AccountNo;
    this.withdrawalViewModel.MemType = this.detailsData.MemType;
    this.withdrawalViewModel.VoucherNo = this.paymentWithdrawalForm.value.VoucherOrChqNo;
    this.withdrawalViewModel.Contracode = this.paymentWithdrawalForm.value.BankCode;
 
    this.spinner.show();
  //  var fValue = this.getFormValue();
    this.pService
      .onVoucherNoChange(this.withdrawalViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data:any) => {
        this.spinner.hide();
        console.log("This is response data", data);
        if (data.DivChqBookMSG) {
          this.showModal = true;
          // this.callChequebookModal()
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
