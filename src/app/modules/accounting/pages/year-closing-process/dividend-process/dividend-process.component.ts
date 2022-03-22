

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
  selector: 'app-dividend-process',
  templateUrl: './dividend-process.component.html',
  styleUrls: ['./dividend-process.component.css']
})

export class DividendProcessComponent implements OnInit,OnDestroy {

  public accountTypeList: IdDescription[]=[];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public interestDetailsData: InterestParamModel=new InterestParamModel();
  public calculationStatusList: CalculationStatusModel[]=[];
  public dividendType="Dividend ";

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
      AccountTypeCode: new FormControl(''),
      AccountTypeId: new FormControl(''),
      VoucherNo: new FormControl(''),
      DividendTypeId:new FormControl('1')
    });
  }

  private getInputHelpData(): void {
      this.pService.GetDividendAccountTypes().pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.accountTypeList = data;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setDividendType():void{
    var formValue = this.setupForm.value as ProcessPostModel;
    switch(formValue.DividendTypeId){
      case "1":
        this.dividendType="Dividend";
        break;
        case "2":
        this.dividendType="Bonus";
        break;
        case "3":
        this.dividendType="Special";
        break;
        default:
        this.dividendType="Dividend";
        break;
    }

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
      var formValue = this.setupForm.value as ProcessPostModel;
      this.pService.CalculateDividendProcess(formValue).pipe(takeUntil(this.destroy$)).subscribe((data) => {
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
      this.pService.PostDividendProcess(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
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
      this.pService.ReverseDividendPosting(formValue).pipe(takeUntil(this.destroy$)).subscribe((res) => {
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

}

