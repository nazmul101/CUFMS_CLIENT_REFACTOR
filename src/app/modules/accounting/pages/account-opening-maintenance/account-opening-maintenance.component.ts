import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup
} from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import { AccountOpenInputHelp, IAccountOpenCreate, IAccountOpenViewModel } from '../../models/account-open.model';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { SelectListFilter } from 'src/app/filters/select-list-filter';

@Component({
  selector: 'app-account-opening-maintenance',
  templateUrl: './account-opening-maintenance.component.html',
  styleUrls: ['./account-opening-maintenance.component.css']
})
export class AccountOpeningMaintenanceComponent implements OnInit,OnDestroy {
  accountOpenForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AccountOpenInputHelp = new AccountOpenInputHelp();
  public accountViewModel: IAccountOpenViewModel;

  constructor( private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: AccountOpenService,
    private spinner: NgxSpinnerService) { }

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
        MemberName:new FormControl(''),
        OpenDate: new FormControl(''),
        DepositAmount: new FormControl(''),
        FixedDeposit: new FormControl(''),
        Period: new FormControl(''),
        MaturityDate: new FormControl(''),
        InterestBenefits: new FormControl(''),
        WithdrawalAccountTypeId: new FormControl('0'),
        InterestCalculationId: new FormControl('0'),
        SpecialInstruction: new FormControl(''),
        CorrAccountNo: new FormControl(''),
        IsAutoTransCorrAccount: new FormControl(false),
        OldAccountNo: new FormControl(''),
        SmsService: new FormControl('0'),
        ShareStatusId: new FormControl('0')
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
          this.spinner.hide();
        });
    }

    onMemberChange(value:number):void{
      this.spinner.show();
       var fValue=this.accountOpenForm.value;
      this.pService.GetDetailsByMember(fValue.MemberNo).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.accountOpenForm.controls['MemberName'].setValue(data.MemberName);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
    }

    onAccountTypeChange(value: number): void {
      this.spinner.show();
      var item= new SelectListFilter().getItem(this.inputHelpData.AccountTypeList,value);
      this.accountOpenForm.controls['AccountTypeId'].setValue(item!=null?item.Id:0);
      this.accountOpenForm.controls['AccountTypeCode'].setValue(item!=null?item.Id.toString():'');
      var fValue=this.accountOpenForm.value as IAccountOpenCreate;
      this.pService.OnAccountTypeChange(fValue.AccountTypeId).pipe(takeUntil(this.destroy$)).subscribe(data => {
        this.spinner.hide();
        this.accountViewModel=data;
        this.accountOpenForm.controls['DepositAmount'].setValue(data.DepositAmount);
        if(!data.Success){
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['AccountTypeId'].setValue(0);
          this.accountOpenForm.controls['AccountTypeCode'].setValue('');
        }
      });
    }

    onCreate():void{
      if (this.accountOpenForm.invalid) {
        this.toaster.warning('Please fill all the required field!');
        return;
      }
      this.spinner.show();
      var fValue=this.accountOpenForm.value as IAccountOpenCreate;
       this.pService.Submit(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
         this.spinner.hide();
         if(data.Success){
          this.toaster.success(data.Message);
          location.reload();
         }
         else{
          this.toaster.warning(data.Message);
         }
         
       });
    }
  

}
