import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ICashDepositDetails,CashDepositInputHelpViewModel, CashDepositedAccountModel } from '../../models/cash-deposit.model';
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
  public viewData:CashDepositInputHelpViewModel=new CashDepositInputHelpViewModel();
  public detailsData:ICashDepositDetails; 
  public DepositedAccountList: FormArray;

  constructor(private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: CashDepositService,
    private spinner: NgxSpinnerService) {
      this.detailsData={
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
      DepositedAccountList: this.fb.array([])
    });
    this.addItem(new CashDepositedAccountModel());
  }

  private getInputHelp():void{
    this.spinner.show();
    this.pService.GetInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.viewData = data;
      this.spinner.hide();
    });
  }

  onAccountTypeChange(value:number):void{
    new CashDepositEventService(this.cashDepositForm,this.viewData).setAccountType(value);
  }

  public addItem(x:CashDepositedAccountModel): void {
    this.DepositedAccountList = this.cashDepositForm.get('DepositedAccountList') as FormArray;
    this.DepositedAccountList.push(this.AddToDepositedAccount(x));
  }

  private AddToDepositedAccount(x:CashDepositedAccountModel): FormGroup {
    return this.fb.group({
      GLCode: [x.GLCode],
      AccountDescription: [x.AccountDescription],
      Amount: [x.Amount],
      AccountType: [x.AccountType],
      AccountNo: [x.AccountNo],
      AccountBalance: [x.AccountBalance]
    });
  }

  onMemberChange():void{
    this.spinner.show();
    var fValue=this.cashDepositForm.value;
    this.viewData.AccountTypeId=fValue.AccountType;
    this.viewData.MemberNo=fValue.MemberNo;
    this.pService.GetDetailsByMember(this.viewData).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.detailsData=data;
      this.cashDepositForm.controls['OldAccountNo'].setValue(data.OldAccountNo);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
  }

  onCreate():void{

  }

}
