import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { IdDescription } from 'src/app/interfaces/id-description';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { takeUntil } from 'rxjs/operators';
import { ApplicationCommonService } from 'src/app/services/application-common.service';
import { TransferFromModel, TransferToModel } from '../../../models/special-account-balance-transfer.model';

@Component({
  selector: 'app-account-balance-transfer',
  templateUrl: './account-balance-transfer.component.html',
  styleUrls: ['./account-balance-transfer.component.css']
})
export class AccountBalanceTransferComponent implements OnInit ,OnDestroy{

  public accountTypeList: IdDescription[]=[];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public fromMemberDetails:TransferFromModel=new TransferFromModel();
  public toMemberDetails:TransferToModel=new TransferToModel();
  public fromAccountTypeList: IdDescription[];
  public toAccountTypeList: IdDescription[];
  
  constructor(private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private commonService: ApplicationCommonService,
    private toaster: ToastrService) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      FromMemberNo: new FormControl(''),
      FromAccountTypeCode: new FormControl(''),
      FromAccountTypeId: new FormControl(''),
      ToMemberNo: new FormControl(''),
      ToAccountTypeCode: new FormControl(''),
      ToAccountTypeId: new FormControl(''),

      VoucherNo: new FormControl(''),
      InterestAmount: new FormControl(''),
      PrincipleAmount: new FormControl(''),
      TransactionAmount: new FormControl(''),
      FromDescription: new FormControl(''),
      ToDescription: new FormControl('')
    });
  }

  onFromMemberChange(value:number):any{
    this.commonService.getMemberDetails(value).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.fromMemberDetails.Member=sResponse;
      this.fromAccountTypeList=sResponse.AccountTyeList;
     });
  }

  onFromTypeChange(value: number): any {
    this.spinner.show();
    var item= new SelectListFilter().getItem(this.fromAccountTypeList,value);
    this.setupForm.controls['FromAccountTypeCode'].setValue(item!=null?item.Id:value);
    var formValue = this.setupForm.value;
    this.fromMemberDetails.AccTypeId=formValue.FromAccountTypeId;
    this.commonService.GetFromMemberDetails(this.fromMemberDetails).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.fromMemberDetails=sResponse;
     // this.setupForm.controls['FromAccountTypeId'].setValue(sResponse.AccTypeId);
      this.spinner.hide();
     });
  }

  onToMemberChange(value:number):any{
    this.commonService.getMemberDetails(value).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.toMemberDetails.Member=sResponse;
      this.toAccountTypeList=sResponse.AccountTyeList;
     });
  }

  onToTypeChange(value:number):any{
    this.spinner.show();
    var item= new SelectListFilter().getItem(this.toAccountTypeList,value);
    this.setupForm.controls['ToAccountTypeCode'].setValue(item!=null?item.Id:value);
    var formValue = this.setupForm.value;
    this.toMemberDetails.AccTypeId=formValue.ToAccountTypeId;
    this.commonService.GetToMemberDetails(this.toMemberDetails).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.toMemberDetails=sResponse;
      this.spinner.hide();
     });
  }

  calculateTransAmount(intAmount:string,pAmount:string){
    let total=(isNaN(parseInt(intAmount))?0:parseInt(intAmount))  + (isNaN(parseInt(pAmount))?0:parseInt(pAmount));
    this.setupForm.controls['TransactionAmount'].setValue(total);
  }
 
}
