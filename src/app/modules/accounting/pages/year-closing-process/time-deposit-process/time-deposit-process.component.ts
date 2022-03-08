

import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { IdDescription } from 'src/app/interfaces/id-description';
import { CalculationStatusModel, InterestParamModel, ProcessPostModel } from '../../../models/year-closing-process.model';
import { YearClosingProcessService } from '../../../services/year-closing-process.service';


@Component({
  selector: 'app-time-deposit-process',
  templateUrl: './time-deposit-process.component.html',
  styleUrls: ['./time-deposit-process.component.css']
})

export class TimeDepositProcessComponent implements OnInit,OnDestroy {
  public branchList: IdDescription[]=[];
  public accountTypeList: IdDescription[]=[];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public interestDetailsData: InterestParamModel=new InterestParamModel();
  public calculationStatusList: CalculationStatusModel[]=[];

  constructor(private pService: YearClosingProcessService, 
    private spinner: NgxSpinnerService,
    private fb: FormBuilder,
    private toaster: ToastrService) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelpData();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      BranchId: new FormControl(''),
      BranchCode: new FormControl(''),
      AccountTypeCode: new FormControl(''),
      AccountTypeId: new FormControl(''),
      VoucherNo: new FormControl('')
    });
  }

  private getInputHelpData(): void {
    this.pService.GetBranchList().pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.branchList = data;
      });
      this.pService.GetTimeDepositAccountTypes().pipe(takeUntil(this.destroy$)).subscribe((data) => {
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
    var item= new SelectListFilter().getItem(this.accountTypeList,value);
    this.setupForm.controls['AccountTypeCode'].setValue(item!=null?item.Id:value);
    this.pService.GetInterestDetails(value).pipe(takeUntil(this.destroy$)).subscribe((data) => {
     this.interestDetailsData=data;
    });
  }

  onCalculation():void{
    if (confirm("Are you sure?")){
      this.spinner.show();
      var formValue = this.setupForm.value;
      this.pService.TimeDepositInterestCalculation(formValue.AccountTypeId).pipe(takeUntil(this.destroy$)).subscribe((data) => {
       this.calculationStatusList=data;
       this.spinner.hide();
       this.toaster.success("Calculation Done");
      }, err => {
        this.spinner.hide();
      })
    }
  }

  onPost():void{
    if (confirm("Are you sure?")){
      var formValue = this.setupForm.value as ProcessPostModel;
      if(formValue.VoucherNo==""){
         this.toaster.warning("Please enter voucher no.");
         return;
       }
       this.spinner.show();
      formValue.InterestParam=this.interestDetailsData;
      this.pService.PostTimeDepositProcess(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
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
      var formValue = this.setupForm.value as ProcessPostModel;
      if(formValue.VoucherNo==""){
         this.toaster.warning("Please enter voucher no.");
         return;
       }
       this.spinner.show();
      formValue.InterestParam=this.interestDetailsData;
      this.pService.ReverseProcess(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
        this.calculationStatusList=res.Data;
        if(res.Success){
          this.toaster.success("Posting Done"); 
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

}

