import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import {EncashmentService} from 'src/app/services/encashment.service'
import { EncashmentInputHelp, EncashmentAccountViewModel, EncashmentDataModel, IEncashmentAccountDetails, EncashmentCreateModel } from '../../models/encashment.model';
@Component({
  selector: 'app-encashment',
  templateUrl: './encashment.component.html',
  styleUrls: ['./encashment.component.css']
})
export class EncashmentComponent implements OnInit {
  EncashmentForm:FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData:EncashmentInputHelp = new EncashmentInputHelp();
  public accountViewModel:EncashmentAccountViewModel; 
  public detailsData:EncashmentDataModel=new EncashmentDataModel(); 
  public accountDetailsData: IEncashmentAccountDetails;
  constructor(private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: EncashmentService,
    private spinner: NgxSpinnerService) {
    this.accountDetailsData={Success:true};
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
    this.EncashmentForm = this.fb.group({
      AccountTypeCode:new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl('0'),
      AccountNo: new FormControl(''),
      OldAccountNo:new FormControl(''),
      ManualAccountNo:new FormControl(''),
      MemberNo: new FormControl('', [Validators.required]),
      VoucherNo: new FormControl('', [Validators.required]),
      BankChequeNo:new FormControl(),
      BankCode:new FormControl(''),
      BankId:new FormControl('0'),
      TransactionTypeCode:new FormControl(''),
      TransactionTypeId:new FormControl('0'),
      TotalAmount:new FormControl(0),
      MemType: new FormControl('0'),
      AccTypeClass: new FormControl('0'),
      AccProductGLCode: new FormControl('0'),
      Transactions: this.fb.array([])
    });
  }

  private getInputHelp():void{
    this.spinner.show();
    this.pService.GetInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.spinner.hide();
    });
  }
  private getFormValue():EncashmentCreateModel{
    var fValue=this.EncashmentForm.value as EncashmentCreateModel;
    fValue.AccProvisionMode = this.accountViewModel.AccProvisionMode
    fValue.Transactions=this.detailsData.Transactions;
    fValue.AccountDetails=this.accountDetailsData;
    return fValue;
  }
  onMemberChange():void{
    this.spinner.show();
    var fValue=this.EncashmentForm.value;
    this.pService.GetDetailsByMember(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.detailsData=data;
      this.EncashmentForm.controls['MemType'].setValue(data.MemType);
      this.accountDetailsData=data.AccountDetails;
      this.EncashmentForm.controls['AccountNo'].setValue(data.AccountDetails.AccountNo);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
  }

  OnVoucherNoChange():void{
    this.spinner.show();
    var fValue=this.EncashmentForm.value as EncashmentDataModel;
    this.pService.OnVoucherNoChange(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
  }

  onAccountTypeChange(value:number):void{
    this.spinner.show();
    var item= new SelectListFilter().getItem(this.inputHelpData.AccountTypeList,value);
    this.EncashmentForm.controls['AccountTypeId'].setValue(item!=null?item.Id:0);
    this.EncashmentForm.controls['AccountTypeCode'].setValue(item!=null?item.Id.toString():'');

    var fValue=this.EncashmentForm.value;
    this.pService.OnAccountTypeChange(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.accountViewModel=data;
      this.EncashmentForm.controls['AccProductGLCode'].setValue(data.AccProductGLCode);
      this.EncashmentForm.controls['AccTypeClass'].setValue(data.AccTypeClass);
      if(!data.Success){
        this.toaster.warning(data.Message);
        this.EncashmentForm.controls['AccountTypeId'].setValue(0);
        this.EncashmentForm.controls['AccountTypeCode'].setValue('');
      }
      });
  }

  onTransTypeChange(value:number):void{
    var item= new SelectListFilter().getItem(this.inputHelpData.TransactionTypeList,value);
    this.EncashmentForm.controls['TransactionTypeId'].setValue(item!=null?item.Id:0);
    this.EncashmentForm.controls['TransactionTypeCode'].setValue(item!=null?item.Id.toString():'');
    var fValue=this.getFormValue();
    if(fValue.TransactionTypeCode==48)
      return;
    this.spinner.show();
    this.pService.OnTransTypeChange(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      console.log('data====', data)
      // this.detailsData.Transactions=data.Transactions;
      // if(!data.Success){
      //   this.toaster.warning(data.Message);
      //   return;
      // }
      // this.ReloadTransactions(data.Transactions);
     
       });
  }

  onAccountNoSelect(value:string):void{
    this.spinner.show();
    this.pService.GetAccountDetails(value).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.accountDetailsData=data;
      this.EncashmentForm.controls['AccountNo'].setValue(data.AccountNo);
      this.detailsData.HasMultipleAccount=false;
    });
  }

  // private getFormValue():InterestWithdrawCreateModel{
  //   var fValue=this.interestWithdrawalForm.value as InterestWithdrawCreateModel;
  //   fValue.AccProvisionMode = this.accountViewModel.AccProvisionMode
  //   fValue.Transactions=this.detailsData.Transactions;
  //   fValue.AccountDetails=this.accountDetailsData;
  //   return fValue;
  // }

  // onBankChange(value:number):void{
  //   var item= new SelectListFilter().getItem(this.inputHelpData.BankList,value);
  //   this.interestWithdrawalForm.controls['BankId'].setValue(item!=null?item.Id:0);
  //   this.interestWithdrawalForm.controls['BankCode'].setValue(item!=null?item.Id.toString():'');
  // }

  // public addItem(x:IInterestTransactionModel): void {
  //   this.Transactions = this.interestWithdrawalForm.get('Transactions') as FormArray;
  //   this.Transactions.push(this.AddToTransactions(x));
  // }

  // public ReloadTransactions(data:IInterestTransactionModel []):void{
  //   this.Transactions = this.interestWithdrawalForm.get('Transactions') as FormArray;
  //   while (this.Transactions.length !== 0) {
  //     this.Transactions.removeAt(0)
  //   }
  //   data.forEach(x => {
  //     this.addItem(x);
  //   });
  //   this.CalculateAmount();
  // }

  // private CalculateAmount():void{
  //   let totalAmount=0;
  //   this.detailsData.Transactions.forEach(x => {
  //     totalAmount+=x.TrnAmount;
  //   });
  //   this.detailsData.TotalAmount=totalAmount;
  //   this.interestWithdrawalForm.controls['TotalAmount'].setValue(totalAmount);
  // }

  // private AddToTransactions(x:IInterestTransactionModel): FormGroup {
  //   return this.fb.group({
  //     GLAccNo: [x.GLAccNo],
  //     GLAccDesc: [x.GLAccDesc],
  //     PayTypeDes: [x.PayTypeDes],
  //     TrnAmount: [x.TrnAmount]
  //   });
  // }

  onItemChange(i: number, x: FormGroup): void {
    // var fValue=this.getFormValue() as InterestWithdrawCreateModel;
    // fValue.AccountDetails=this.accountDetailsData;
    // var item = x.value as IInterestTransactionModel;
    // fValue.Transactions[i].Selected = true;
    // fValue.Transactions[i].PayTypeDes = item.PayTypeDes;
    // fValue.Transactions[i].TrnAmount = item.TrnAmount;
    // this.pService
    //   .onItemChange(fValue)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe((r) => {
    //     if (r.Success) {
    //       this.detailsData.Transactions = r.Transactions;
    //       this.ReloadTransactions(r.Transactions);
    //     } else {
    //       this.toaster.warning(r.Message);
    //     }
    //   });
  }

  
  onCreate():void{
    // if (this.interestWithdrawalForm.invalid) {
    //   this.toaster.warning('Please fill all the required field!');
    //   return;
    // }
    // this.spinner.show();
    // var fValue=this.getFormValue() as InterestWithdrawCreateModel;
    // fValue.AccountDetails=this.accountDetailsData;
    //  this.pService.SubmitDeposit(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
    //    this.spinner.hide();
    //    if(data.Success){
    //     this.toaster.success("TRANSACTION SUCCESSFULLY DONE");
    //     location.reload();
    //    }
    //    else{
    //     this.toaster.warning(data.Message);
    //    }
       
    //  });
  }

}
