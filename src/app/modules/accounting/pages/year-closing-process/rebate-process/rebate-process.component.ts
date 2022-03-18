
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { IdDescription } from 'src/app/interfaces/id-description';
import { CalculationStatusModel,  DebateTargetAccount,  RebateParameter, RebateProcessPostModel } from '../../../models/year-closing-process.model';
import { YearClosingProcessService } from '../../../services/year-closing-process.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RebateVerifyListComponent } from './rebate-verify-list/rebate-verify-list.component';

@Component({
  selector: 'app-rebate-process',
  templateUrl: './rebate-process.component.html',
  styleUrls: ['./rebate-process.component.css']
})
export class RebateProcessComponent implements OnInit,OnDestroy {
  public branchList: IdDescription[]=[];
  public accountTypeList: IdDescription[]=[];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public interestDetailsData: RebateParameter=new RebateParameter();
  public calculationStatusList: CalculationStatusModel[]=[];
  public targetAccountList: DebateTargetAccount[]=[];

  constructor(private pService: YearClosingProcessService, 
    private spinner: NgxSpinnerService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toaster: ToastrService) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelpData();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      BranchId: new FormControl(''),
      BranchCode: new FormControl(''),
      AccountTypeCode: new FormControl('', [Validators.required]),
      AccountTypeId: new FormControl(''),
      VoucherNo: new FormControl('')
    });
  }

  private getInputHelpData(): void {
    this.pService.GetBranchList().pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.branchList = data;
      });
      this.pService.GetRebateAccountTypes().pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.accountTypeList = data;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onBranchChange(value:number):any{
    var item= new SelectListFilter().getItem(this.branchList,value);
    this.setupForm.controls['BranchCode'].setValue(item!=null?item.Id:value);
  }

  onTypeChange(value: number): any {
    this.spinner.show();
    var item= new SelectListFilter().getItem(this.accountTypeList,value);
    this.setupForm.controls['AccountTypeCode'].setValue(item!=null?item.Id:value);
    this.pService.GetRebateParameters(value).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
     this.interestDetailsData=sResponse.Data;
     this.calculationStatusList=sResponse.StatusData;
     this.targetAccountList=sResponse.TargetAccData;
     this.spinner.hide();
    });
  }

  onCalculation():void{
    if (this.setupForm.invalid) {
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    if (confirm("Are you sure?")){
      this.spinner.show();
      var formValue = this.setupForm.value as RebateProcessPostModel;
      this.pService.CalculateRebateProcess(formValue.AccountTypeId).pipe(takeUntil(this.destroy$)).subscribe((sResponse) => {
        this.calculationStatusList=sResponse.StatusData;
        this.targetAccountList=sResponse.TargetAccData;
       this.spinner.hide();
       this.toaster.success("Calculation Done");
      }, err => {
        this.spinner.hide();
      })
    }
  }

  onPost():void{
    if (confirm("Are you sure?")){
      var formValue = this.setupForm.value as RebateProcessPostModel;
      if(formValue.VoucherNo==""){
         this.toaster.warning("Please enter voucher no.");
         return;
       }
       this.spinner.show();
      formValue.InterestParam=this.interestDetailsData;
      this.pService.PostRebateProcess(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
        this.calculationStatusList=res.Data;
        if(res.Success){
          this.toaster.success("Posting Done"); 
        }
        else{
          this.toaster.error("Voucher Already Exists"); 
        }
       
       this.spinner.hide();
      }, err => {
        this.spinner.hide();
      })
    }
  }

  onReversePost():void{
    if (confirm("Are you sure?")){
      var formValue = this.setupForm.value as RebateProcessPostModel;
      if(formValue.VoucherNo==""){
         this.toaster.warning("Please enter voucher no.");
         return;
       }
       this.spinner.show();
      formValue.InterestParam=this.interestDetailsData;
      this.pService.ReverseRebatePosting(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
        this.calculationStatusList=res.Data;
        if(res.Success){
          this.toaster.success("Reverse Done"); 
        }
        else{
          this.toaster.error(res.Message); 
        }
       
       this.spinner.hide();
      }, err => {
        this.spinner.hide();
      })
    }
  }

  onVerifyList():void{
    var formValue = this.setupForm.value as RebateProcessPostModel;
    const modalRef = this.modalService.open(RebateVerifyListComponent,
      { size: 'xl', backdrop: 'static', keyboard: false, windowClass:'my-modal' });
      (<RebateVerifyListComponent>modalRef.componentInstance).itemOb = formValue;
      modalRef.result.then((result) => {
      
      }).catch((result) => {
      
      });
  }

}
