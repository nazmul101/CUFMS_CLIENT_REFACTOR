import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { FixedDepositAccountViewModel, FixedDepositCreateModel, FixedDepositDataModel, FixedDepositInputHelp, IFixedDepositAccountDetails } from '../../models/fixed-deposit.model';
import { FixedDepositService } from 'src/app/services/fixed-deposit.service';

@Component({
  selector: 'app-new-fixed-deposit',
  templateUrl: './new-fixed-deposit.component.html',
  styleUrls: ['./new-fixed-deposit.component.css']
})
export class NewFixedDepositComponent implements OnInit, OnDestroy {
  fixedDepositForm:FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData:FixedDepositInputHelp=new FixedDepositInputHelp();
  public detailsData:FixedDepositDataModel=new FixedDepositDataModel(); 
  public accountViewModel:FixedDepositAccountViewModel; 
  public accountDetailsData: IFixedDepositAccountDetails;
  public DepositedAccountList: FormArray;

  constructor(private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: FixedDepositService,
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
    this.fixedDepositForm = this.fb.group({
      AccountTypeCode:new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl('0'),
      AccountNo: new FormControl(''),
      MemberNo: new FormControl('', [Validators.required]),
      VoucherNo: new FormControl('', [Validators.required]),
      TransactionTypeCode:new FormControl(''),
      TransactionTypeId:new FormControl('0'),
      TotalAmount:new FormControl(0),
      MemType: new FormControl('0'),
      AccTypeClass: new FormControl('0'),
      AccProductGLCode: new FormControl('0'),
      DepositedAccountList: this.fb.array([])
    });
  }

  private getInputHelp():void{
    this.spinner.show();
    this.pService.GetInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.spinner.hide();
    });
  }

  onMemberChange():void{
    this.spinner.show();
    var fValue=this.fixedDepositForm.value;
    this.pService.GetDetailsByMember(fValue.MemberNo).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.detailsData=data;
      this.fixedDepositForm.controls['MemType'].setValue(data.MemType);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
    });
  }


  onAccountTypeChange(value:number):void{
    var item= new SelectListFilter().getItem(this.inputHelpData.AccountTypeList,value);
    this.fixedDepositForm.controls['AccountTypeId'].setValue(item!=null?item.Id:0);
    this.fixedDepositForm.controls['AccountTypeCode'].setValue(item!=null?item.Id.toString():'');

    var fValue=this.fixedDepositForm.value;
    this.pService.OnAccountTypeChange(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.spinner.hide();
      this.accountViewModel=data;
      this.accountDetailsData=data.AccountDetails;
      this.fixedDepositForm.controls['AccountNo'].setValue(data.AccountDetails.AccountNo);
      this.fixedDepositForm.controls['AccProductGLCode'].setValue(data.AccProductGLCode);
      this.fixedDepositForm.controls['AccTypeClass'].setValue(data.AccTypeClass);
      if(!data.Success){
        this.toaster.warning(data.Message);
        this.fixedDepositForm.controls['AccountTypeId'].setValue(0);
        this.fixedDepositForm.controls['AccountTypeCode'].setValue('');
      }
      });
  }



  onCreate():void{
    if (this.fixedDepositForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    this.spinner.show();
    var fValue=this.fixedDepositForm.value as FixedDepositCreateModel;
    fValue.DepositedAccountList=this.detailsData.DepositTransactions;
    fValue.AccountDetails=this.accountDetailsData;
     this.pService.SubmitDeposit(fValue).pipe(takeUntil(this.destroy$)).subscribe(data => {
       this.spinner.hide();
       if(data.Success){
        this.toaster.success("Transaction Successfully posted");
        location.reload();
       }
       else{
        this.toaster.warning(data.Message);
       }
       
     });
  }


}
