import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CashDepositViewModel,CashDepositInputHelp,  ICashDepositAccountDetails, MemberGroupAccount, ICashDepositTransactionModel } from '../../models/cash-deposit.model';
import { NgxSpinnerService } from 'ngx-spinner';
import { CashDepositService } from 'src/app/services/cash-deposit.service';
import { takeUntil } from 'rxjs/operators';
import { CashDepositEventService } from '../../services/cash-deposit-event-service';

@Component({
  selector: 'app-cash-deposit',
  templateUrl: './cash-deposit.component.html',
  styleUrls: ['./cash-deposit.component.css']
})
export class CashDepositComponent implements OnInit , OnDestroy   {
  module:string = "1";
  cashDepositForm:FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public viewData:CashDepositInputHelp=new CashDepositInputHelp();
  public detailsData:CashDepositViewModel=new CashDepositViewModel(); 
  public accountDetailsData:ICashDepositAccountDetails; 
  public DepositedAccountList: FormArray;

  constructor(private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: CashDepositService,
    private spinner: NgxSpinnerService) {
      this.accountDetailsData={
        Success:true
      }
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
    this.cashDepositForm = this.fb.group({
      AccountTypeCode:new FormControl(''),
      AccountType: new FormControl('0'),
      OldAccountNo: new FormControl(''),
      ManualAccountNo: new FormControl(''),
      MemberNo: new FormControl('', [Validators.required]),
      VoucherNo: new FormControl(''),
      SpecialInstruction: new FormControl(''),
      GLCodeHelp:new FormControl(false),
      DepositedAccountList: this.fb.array([])
    });
   // this.addItem(new MemberGroupAccount());
  }

  private getInputHelp():void{
    this.spinner.show();
    this.pService.GetInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.viewData = data;
      data.DepositTransactions.forEach(x => {
        this.addItem(x);
      });
      this.spinner.hide();
    });
  }

  onAccountTypeChange(value:number):void{
    new CashDepositEventService(this.cashDepositForm,this.viewData).setAccountType(value);
  }

  public addItem(x:ICashDepositTransactionModel): void {
    //TODO: check duplication GLCode and AccNo
    this.cashDepositForm.controls['GLCodeHelp'].setValue(false);
    this.DepositedAccountList = this.cashDepositForm.get('DepositedAccountList') as FormArray;
    this.DepositedAccountList.push(this.AddToDepositedAccount(x));
    //this.getAccountDetails(x.AccNo);
  }

  public deleteItem(i:number){
    this.DepositedAccountList.removeAt(i);
  }

  private AddToDepositedAccount(x:ICashDepositTransactionModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      TrnAmount: [x.TrnAmount],
      AccType: [x.AccType],
      AccNo: [x.AccNo],
      AccountBalance: [x.AccBalance]
    });
  }

  onMemberChange():void{
    this.spinner.show();
    var fValue=this.cashDepositForm.value;
    this.pService.GetDetailsByMember(fValue.MemberNo).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.detailsData=data;
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
  }

  private getAccountDetails(accNo:string):void{
    this.pService.GetAccountDetails(accNo).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.accountDetailsData=data;
    });
  }


  onCreate():void{
    var fValue=this.cashDepositForm.value;
  }

}
