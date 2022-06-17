import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { IdDescription } from 'src/app/interfaces/id-description';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { takeUntil } from 'rxjs/operators';
import { ApplicationCommonService } from 'src/app/services/application-common.service';
import { TransferBalanceViewModel, TransferFromModel, TransferToModel } from '../../../models/special-account-balance-transfer.model';
import { SpecialBalanceTransferService } from '../../../services/special-balance-transfer.service';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { SafeResourceUrl } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { ReportCommonService } from 'src/app/services/report-common.service';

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
  public balanceViewModel: TransferBalanceViewModel=new TransferBalanceViewModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  VPrintFlag:any;
  VPrintFOptFlag:any;
  
  constructor(private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private aService: ReportCommonService,
    private commonService: ApplicationCommonService,
    private balanceTransferService: SpecialBalanceTransferService,
    private toaster: ToastrService) 
    { 
      this.reportModel.ReportName = 'rptCSContraTransactionVchForAccBal';
      this.reportModel.Values = [];
    }

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      FromMemberNo: new FormControl('', [Validators.required]),
      FromAccountTypeCode: new FormControl('', [Validators.required]),
      FromAccountTypeId: new FormControl(''),
      ToMemberNo: new FormControl('', [Validators.required]),
      ToAccountTypeCode: new FormControl('', [Validators.required]),
      ToAccountTypeId: new FormControl(''),
      FromMemberName:new FormControl(''),

      VoucherNo: new FormControl('', [Validators.required]),
      InterestAmount: new FormControl(''),
      PrincipleAmount: new FormControl(''),
      TransactionAmount: new FormControl('', [Validators.required]),
      FromDescription: new FormControl('', [Validators.required]),
      ToDescription: new FormControl('', [Validators.required])
    });
    
  }

  onFromMemberChange(value:number):any{
    this.commonService.getMemberDetails(value).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      console.log("Response-------",sResponse)
      if(!sResponse.Success)
      {
        alert("Member Is Not Vallid!!!");
        this.setupForm.controls['FromMemberNo'].setValue('');
        this.setupForm.controls[''].setValue('');
        this.setupForm.controls[''].setValue('');
        return;
      }
      this.fromMemberDetails.Member=sResponse;

      this.fromAccountTypeList=sResponse.AccountTyeList;
      this.VPrintFlag= this.fromMemberDetails.Member.VPrintFlag;
      this.VPrintFOptFlag= this.fromMemberDetails.Member.VPrintFOptFlag;
     });
  }

  onFromTypeChange(value: number): any {
    this.spinner.show();
    var item= new SelectListFilter().getItem(this.fromAccountTypeList,value);
    this.setupForm.controls['FromAccountTypeCode'].setValue(item!=null?item.Id:value);
    var formValue = this.setupForm.value;
    this.fromMemberDetails.AccTypeId=formValue.FromAccountTypeId;
    this.balanceTransferService.GetFromMemberDetails({ data: this.fromMemberDetails }).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.fromMemberDetails=sResponse;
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
    this.balanceTransferService.GetToMemberDetails(this.toMemberDetails).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      this.toMemberDetails=sResponse;
      this.spinner.hide();
     });
  }

  calculateTransAmount(intAmount:string,pAmount:string){
    let total=(isNaN(parseInt(intAmount))?0:parseInt(intAmount))  + (isNaN(parseInt(pAmount))?0:parseInt(pAmount));
    this.setupForm.controls['TransactionAmount'].setValue(total);
  }
 
  onSubmit():void{
   
    if (this.setupForm.invalid) {
       alert("Please enter required fields.");
       return;
     }
     this.spinner.show();
     var formValue = this.setupForm.value;
     this.balanceViewModel.TransferFrom=this.fromMemberDetails;
     this.balanceViewModel.TransferTo=this.toMemberDetails;
     this.balanceViewModel.TransferTo.VoucherNo=formValue.VoucherNo;
     this.balanceViewModel.TransferTo.TransactionAmount=formValue.TransactionAmount;
     this.balanceViewModel.TransferTo.FromDescription=formValue.FromDescription;
     this.balanceViewModel.TransferTo.ToDescription=formValue.ToDescription;

     this.balanceViewModel.TransferTo.InterestAmount=formValue.InterestAmount;
     this.balanceViewModel.TransferTo.PrincipleAmount=formValue.PrincipleAmount;

     this.balanceTransferService.Transfer(this.balanceViewModel).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
      if(sResponse.Success){
        alert("Account Transfer Successfully Done");
        if(this.VPrintFlag==1 && this.VPrintFOptFlag==1)
        {
          this.getReportToken();
          return;
        }

      }
      else{
        alert(sResponse.Message);
      }
      this.spinner.hide();
      setTimeout(() => {
        location.reload();
      }, 1000);
     });
  }




  public getReportToken = () => {
    this.spinner.show();
    this.setParameter();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          this.setIframe(x);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  private setParameter(): void {
    var fValue = this.setupForm.value;
    this.reportModel.Values = [];

    this.reportModel.Values.push(
      new ReportKeyValue('VchNo', fValue.VoucherNo)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('MemNo', fValue.FromMemberNo)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('MemName', this.fromMemberDetails.Member?.MemberName.toString())
    );



    console.log(this.reportModel.Values);
  }

  private setIframe = (x: any) => {
    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    window.open(iFramePath, '_blank');
  };

}
