import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { IdDescription } from 'src/app/interfaces/id-description';
import { GeneralJournalTransactionService } from 'src/app/services/general-journal-transaction.service';
import { CashDataModel, GLCodeDropDownModel, GvDepositTrnInfoModel, TransactionGridViewInfoModel } from '../../models/general-journal-transaction.model';

@Component({
  selector: 'app-general-journal-transaction',
  templateUrl: './general-journal-transaction.component.html',
  styleUrls: ['./general-journal-transaction.component.css']
})
export class GeneralJournalTransactionComponent implements OnInit {
  module:string = "1";
  TransactionTypeEnum: IdDescription[] = [];
  GLCodeDropDown: GLCodeDropDownModel[] = [];
  GLBankCodeDropDown:GLCodeDropDownModel[] = [];
  GLCashCodeDropDown:GLCodeDropDownModel[] = [];
  grneralJournalTransactionForm:FormGroup;
  GvDepositTransInformation:GvDepositTrnInfoModel[]=[];
  TransactionGridViewInfo: TransactionGridViewInfoModel[] = [];
  showCash:boolean = false;
  showBank: boolean = false;
  temporary:GvDepositTrnInfoModel = new GvDepositTrnInfoModel();
  CashDataAll:CashDataModel;
  totalDebitAmount:number = 0;
  totalCreditAmount: number = 0;
  isDuplicate:boolean =  false;
  public VoucherList: FormArray;
  showVoucher:boolean = false;
  ctrlVoucherFlag:number;
  showEdit = false;
  constructor(
    private generalJournalTrnService: GeneralJournalTransactionService,
    private fb: FormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }


  getResolvedUrl(route: ActivatedRouteSnapshot): string {
    let url = route.pathFromRoot.map((v) => v.url.map((segment) => segment.toString()).join('/')).join('/');
    const queryParam = route.queryParamMap;
    if (queryParam.keys.length > 0) {
      url += '?' + queryParam.keys.map(key => queryParam.getAll(key).map(value => key + '=' + value).join('&')).join('&');
    }
    return this.getModuleName(url);
  }
  getModuleName(urlData:any){
    console.log(urlData)
    var result = '';
    for(var i=1;i<urlData.length;i++){
      if(urlData[i]=='/') return result;
      result+=urlData[i];
    }
  }

  ngOnInit(): void {
    var urlData = this.getResolvedUrl(this.route.snapshot);
    if(urlData=='booth') this.module = '3'
    else if(urlData=='accounting') this.module = '1';
    this.isDuplicate = false;
    this.showBank = false;
    this.showCash = false;
    this.showEdit = false;
    this.showVoucher = false;
    this.initializeForm();
  }
  onPageLoad(){
    this.spinner.show();
    this.generalJournalTrnService.generalJournalTrnPageNewLoad(this.module).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.TransactionTypeEnum = x.TrancsactionTypeDropDown;
      this.GLCodeDropDown = x.GLCodeDropDown;
      this.GLBankCodeDropDown = x.GLBankCodeDropDown;
      this.GLCashCodeDropDown = x.GLCashCodeDropDown;
      this.CashDataAll = x.CashDataAll;
      this.ctrlVoucherFlag = this.CashDataAll.CtrlPrmAutoVchFlag;
      if(this.ctrlVoucherFlag==1){
        this.showVoucher = false;
      }
      else{
        this.showVoucher = true;
      }
      this.GvDepositTransInformation = x.GvDepositTransIformation;
      this.grneralJournalTransactionForm.controls['GLCashCodeDesc'].setValue(this.GLCashCodeDropDown[0].GLAccDesc);
      this.grneralJournalTransactionForm.controls['GLCashCode'].setValue(this.GLCashCodeDropDown[0].GLAccNo);
      this.TransactionGridViewInfo = x.TransactionGridViewInfo;
      x.GvDepositTransIformation.forEach((data) => {
        this.addItem(data);
      });
      this.grneralJournalTransactionForm.controls['CashCode'].setValue(this.CashDataAll.CashCode);
      this.grneralJournalTransactionForm.controls['CashCodeDesc'].setValue(this.CashDataAll.CashCodeDesc);
      this.grneralJournalTransactionForm.controls['CtrlProcDate'].setValue(this.CashDataAll.CtrlProcDate);
      this.grneralJournalTransactionForm.controls['CtrlPrmGLAutoVchCtrl'].setValue(this.CashDataAll.CtrlPrmGLAutoVchCtrl);
      this.grneralJournalTransactionForm.controls['CtrlPrmAutoVchFlag'].setValue(this.CashDataAll.CtrlPrmAutoVchFlag);
      this.spinner.hide();
    })

  }
  initializeForm(){
    this.grneralJournalTransactionForm = this.fb.group({
      TrnMode: new FormControl('0'),
      CashCode: new FormControl(''),
      CashCodeDesc: new FormControl(''),
      CtrlProcDate: new FormControl(''),
      CtrlPrmGLAutoVchCtrl: new FormControl(''),
      CtrlPrmAutoVchFlag: new FormControl(''),
      TransactionType: new FormControl('0'),
      BankType: new FormControl('0'),
      ChequeNo: new FormControl(''),
      ChequeDescription: new FormControl(''),
      VoucherNo: new FormControl('', [Validators.required]),
      GLCodeDropDown: new FormControl('0'),
      GLCashCode: new FormControl(''),
      GLCashCodeDesc: new FormControl(''),
      TotalDebitAmount: new FormControl(''),
      TotalCreditAmount: new FormControl(''),
      VoucherList: this.fb.array([]),
      ModuleNo: new FormControl(''),
    });
    this.onPageLoad();
  }

  public addItem(x: GvDepositTrnInfoModel): void {
    this.VoucherList = this.grneralJournalTransactionForm.get(
      'VoucherList'
    ) as FormArray;
    this.VoucherList.push(this.AddToDepositedAccount(x));
    //this.getAccountDetails(x.AccNo);
  }

  private AddToDepositedAccount(x: GvDepositTrnInfoModel): FormGroup {
    return this.fb.group({
      GLAccNo: [x.GLAccNo==0?"":x.GLAccNo],
      GLAccDesc: [x.GLAccDesc],
      GLAccType: [x.GLAccType],
      GLCreditAmt: [x.GLAccNo==0?"":x.GLCreditAmt],
      GLDebitAmt: [x.GLAccNo==0?"":x.GLDebitAmt],
      MarkRecord: [x.MarkRecord],
      TrnDesc: [x.TrnDesc],
      Id : [x.Id]
    });
  }

  selectChangeHandler(event:any){
    let selectedCode = this.GvDepositTransInformation.find(x=>x.GLAccNo==event.target.value);
    if(this.grneralJournalTransactionForm.value.TransactionType=="0"){
      this.toaster.error("Please Select Transaction Type", "Error");
      this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
    }
    else if(this.grneralJournalTransactionForm.value.TransactionType=="48"){
      if(this.grneralJournalTransactionForm.value.BankType=="0"){
        this.toaster.error("Please Select Bank Code", "Error");
        this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      }
      else if(this.grneralJournalTransactionForm.value.ChequeNo==""){
        this.toaster.error("Please Enter Cheque No", "Error");
        this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      }
      else if(this.grneralJournalTransactionForm.value.ChequeDescription==""){
        this.toaster.error("Please Enter Cheque Description", "Error");
        this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      }
      else if(this.grneralJournalTransactionForm.value.VoucherNo=="" && this.showVoucher==true){
        this.toaster.error("Please Enter Voucher No", "Error");
        this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      }
      else if(this.grneralJournalTransactionForm.value.BankType==event.target.value){
        this.toaster.error("Not Allowed Bank GL Code", "Error");
        this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      }
      else if(selectedCode){
        if(this.isDuplicate){
          this.addToTable(event);
        }
        else{
          this.toaster.error("Duplicate GL Code", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
        }
      }
      else{
        if(selectedCode){
          if(this.isDuplicate){
            this.addToTable(event);
          }
          else{
            this.toaster.error("Duplicate GL Code", "Error");
            this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          }
        }
        else{
          this.addToTable(event);
        }
      }
    }
    else if(this.grneralJournalTransactionForm.value.VoucherNo=="" && this.showVoucher==true){
      this.toaster.error("Please Enter Voucher No", "Error");
      this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
    }
    else{
      if(selectedCode){
          if(this.isDuplicate){
            this.addToTable(event);
          }
          else{
            this.toaster.error("Duplicate GL Code", "Error");
            this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          }
        }
        else{
          this.addToTable(event);
        }
    }

  }
  GlAccNoChangeHandler(event:any,i:number,item:FormGroup){
    if(!event.target.value) return;
    if(this.grneralJournalTransactionForm.value.TransactionType=="0"){
      this.toaster.error("Please Select Transaction Type", "Error");
      this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      return;
    } else if(this.grneralJournalTransactionForm.value.TransactionType=="48"){
        if(this.grneralJournalTransactionForm.value.BankType=="0"){
          this.toaster.error("Please Select Bank Code", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          return;
        }
        else if(this.grneralJournalTransactionForm.value.ChequeNo==""){
          this.toaster.error("Please Enter Cheque No", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          return;
        }
        else if(this.grneralJournalTransactionForm.value.ChequeDescription==""){
          this.toaster.error("Please Enter Cheque Description", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          return;
        }
        else if(this.grneralJournalTransactionForm.value.VoucherNo=="" && this.showVoucher==true){
          this.toaster.error("Please Enter Voucher No", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          return;
        }
        else if(this.grneralJournalTransactionForm.value.BankType==event.target.value){
          this.toaster.error("Not Allowed Bank GL Code", "Error");
          this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
          return;
        }
    } else if(this.grneralJournalTransactionForm.value.VoucherNo=="" && this.showVoucher==true){
      this.toaster.error("Please Enter Voucher No", "Error");
      this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
      return;
    }

    let selectedCode;
    if(event.target.value.length == 6){
      selectedCode = this.GLCodeDropDown.find(x=> x.GLAccNo.toString().slice(2,8) == event.target.value);
    }else if(event.target.value.length == 8){
      selectedCode = this.GLCodeDropDown.find(x=> x.GLAccNo == event.target.value);
    }else{
      if(!event.target.value) this.toaster.error('Invalid GL Code!', 'Error');
      return;
    }
    this.VoucherList = this.grneralJournalTransactionForm.get('VoucherList') as FormArray;
    var temp = this.VoucherList.value[this.VoucherList.length-1];
    this.VoucherList.removeAt(this.VoucherList.length-1);

    this.temporary.GLAccNo = selectedCode.GLAccNo;
    this.temporary.GLAccDesc =  selectedCode.GLAccDesc;
    this.temporary.GLAccType = temp.GLAccType;
    this.temporary.GLCreditAmt = 0;
    this.temporary.GLDebitAmt = 0;
    this.temporary.MarkRecord = temp.MarkRecord;
    this.temporary.TrnDesc = temp.TrnDesc;
    this.temporary.Id = temp.Id;

    this.addItem(this.temporary);
  }

  addToTable(event:any){
    let selectedCode = this.GLCodeDropDown.find(x=> x.GLAccNo == event.target.value);
    this.VoucherList = this.grneralJournalTransactionForm.get(
      'VoucherList'
    ) as FormArray;
    var temp = this.VoucherList.value[this.VoucherList.length-1];
    this.VoucherList.removeAt(this.VoucherList.length-1);

    this.temporary.GLAccNo = selectedCode.GLAccNo;
    this.temporary.GLAccDesc =  selectedCode.GLAccDesc;
    this.temporary.GLAccType = temp.GLAccType;
    this.temporary.GLCreditAmt = 0;
    this.temporary.GLDebitAmt = 0;
    this.temporary.MarkRecord = temp.MarkRecord;
    this.temporary.TrnDesc = temp.TrnDesc;
    this.temporary.Id = temp.Id;

    this.addItem(this.temporary);
  }

  changeTrnType(event:any){
    let selectedCode = this.TransactionTypeEnum.find(x=> x.Id==event.target.value);
    if(selectedCode){
      this.grneralJournalTransactionForm.controls['TransactionType'].setValue(event.target.value);
      if(event.target.value=="1"){
        this.showCash = true;
        this.showBank = false;
      }
      else if(event.target.value=="48"){
        this.grneralJournalTransactionForm.controls['TransactionType'].setValue(event.target.value);
        this.showBank = true;
        this.showCash = false;
      }
      else{
        this.showBank = false;
        this.showCash = false;
      }
    }
    else{
      if(event.target.value!="0"){
        this.toaster.error("Please enter a valid Transaction Type", "Error");
      }
      else{
        this.grneralJournalTransactionForm.controls['TransactionType'].setValue(event.target.value);
        this.showBank = false;
        this.showCash = false;
      }
    }
  }

  onChangeDesc(i:number,x:FormGroup){
    if(x.value.TrnDesc==""){
      this.toaster.error("Please give the description", "Error");
    }
    else{
      if(x.value.GLDebitAmt!=""){
        this.onChangeDebit(i,x);
      } else if(x.value.GLCreditAmt!=""){
        this.onChangeCredit(i,x);
      }
    }
  }

  reshapeData(index:number, check:number){
    var tempListAfter = [];
    for(var i=index+1;i<this.VoucherList.value.length;i++){
      tempListAfter.push(this.VoucherList.value[i]);
    }
    while(this.VoucherList.value.length-1>index){
      this.VoucherList.removeAt(this.VoucherList.value.length-1);
    }
    var temp = this.VoucherList.value[index];
    //console.log(this.VoucherList.value);
    this.VoucherList.removeAt(index);
    //console.log(this.VoucherList.value);
    this.temporary.GLAccNo = temp.GLAccNo;
    this.temporary.GLAccDesc =  temp.GLAccDesc;
    this.temporary.GLCreditAmt = check==1?Number(temp.GLCreditAmt):0;
    this.temporary.GLDebitAmt = check==2?Number(temp.GLDebitAmt):0;
    this.temporary.MarkRecord = temp.MarkRecord;
    this.temporary.TrnDesc = temp.TrnDesc;
    this.temporary.Id = temp.Id;
    this.addItem(this.temporary);
    for(var i=0;i<tempListAfter.length;i++){
      this.addItem(tempListAfter[i]);
    }
  }


  onChangeDebit(i:number, x:FormGroup){
    var item = x.value as GvDepositTrnInfoModel;
    if(this.grneralJournalTransactionForm.value.VoucherList[i].GLCreditAmt!="0"){
      this.reshapeData(i,1);
      return;
    }
    if(this.grneralJournalTransactionForm.value.VoucherList[i].TrnDesc==""){
      this.toaster.error("Please give the description", "Error");
    }
    else if(i!=0){
      if((this.grneralJournalTransactionForm.value.VoucherList[i-1].GLDebitAmt==0 || this.grneralJournalTransactionForm.value.VoucherList[i-1].GLDebitAmt=="") && this.grneralJournalTransactionForm.value.TransactionType!="3"){
        this.toaster.error("Not Allowed Debit Transaction", "Error");
        this.reshapeData(i,1);
      }
      else{
        this.addToTempData(i,x);
      }
    }
    else{
      this.addToTempData(i,x);
    }
  }
  onChangeCredit(i:number, x:FormGroup){
    console.log("here", i);
    if(this.grneralJournalTransactionForm.value.VoucherList[i].GLDebitAmt!="0"){
      this.reshapeData(i,2);
      return;
    }
    var item = x.value as GvDepositTrnInfoModel;
    if(this.grneralJournalTransactionForm.value.VoucherList[i].TrnDesc==""){
      this.toaster.error("Please give the description", "Error");
    }
    else if(i!=0){
      console.log("coming here");
      console.log(this.grneralJournalTransactionForm.value.VoucherList[i].GLCreditAmt);
      if((this.grneralJournalTransactionForm.value.VoucherList[i-1].GLCreditAmt=="0" || this.grneralJournalTransactionForm.value.VoucherList[i-1].GLCreditAmt=="") && this.grneralJournalTransactionForm.value.TransactionType!="3"){
        this.toaster.error("Not Allowed Credit Transaction", "Error");
        this.reshapeData(i,2);
      }
      else{
        this.addToTempData(i,x);
      }
    }
    else{
      this.addToTempData(i,x);
    }
  }
  addToTempData(i:number,x:FormGroup){
    var item = x.value as GvDepositTrnInfoModel;
    var data = {
      Id:this.grneralJournalTransactionForm.value.VoucherList[i].Id,
      CtrlProcDate:this.CashDataAll.CtrlProcDate,
      CtrlTrnType:this.grneralJournalTransactionForm.value.TransactionType,
      CtrlGLCode: this.grneralJournalTransactionForm.value.VoucherList[i].GLAccNo,
      CtrlTrnDesc: this.grneralJournalTransactionForm.value.VoucherList[i].TrnDesc,
      CtrlGLCodeDesc: this.grneralJournalTransactionForm.value.VoucherList[i].GLAccDesc,
      CtrlDRAmount: this.grneralJournalTransactionForm.value.VoucherList[i].GLDebitAmt,
      CtrlCRAmount: this.grneralJournalTransactionForm.value.VoucherList[i].GLCreditAmt,
      CtrlMarkFlag: this.grneralJournalTransactionForm.value.VoucherList[i].MarkRecord,
      CashCode: this.CashDataAll.CashCode,
      IsUpdateSelf: (i==this.VoucherList.length-1)?false:true,
    }
    console.log(data);
    this.generalJournalTrnService.generalJournalTrnTempDataAdd(data).pipe(first()).subscribe((x:any)=>{
      this.GvDepositTransInformation = x;
      console.log(this.GvDepositTransInformation);
      this.VoucherList = this.grneralJournalTransactionForm.get(
        'VoucherList'
      ) as FormArray;
      while (this.VoucherList.length !== 0) {
        this.VoucherList.removeAt(0);
      }
      this.totalCreditAmount = 0;
      this.totalDebitAmount = 0;
      this.GvDepositTransInformation.forEach((data) => {
        this.totalCreditAmount+= data.GLCreditAmt;
        this.totalDebitAmount+= data.GLDebitAmt;
        this.grneralJournalTransactionForm.controls['TotalDebitAmount'].setValue(this.totalDebitAmount);
        this.grneralJournalTransactionForm.controls['TotalCreditAmount'].setValue(this.totalCreditAmount);
        this.addItem(data);
      });
      this.grneralJournalTransactionForm.controls['GLCodeDropDown'].setValue('0');
    })
  }

  changeBankCode(event:any){
    let selectedCode = this.GLBankCodeDropDown.find(x=>x.GLAccNo==event.target.value);
    if(selectedCode){
      this.grneralJournalTransactionForm.controls['BankType'].setValue(event.target.value);
    }
    else{
      this.toaster.error("Please enter a valid Bank Type", "Error");
    }
  }

  duplicateChange(){
    if(this.isDuplicate==false){
      this.isDuplicate = true;
    } else {
      this.isDuplicate = false;
    }
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }

  allUpdate(){
    this.grneralJournalTransactionForm.controls['ModuleNo'].setValue(Number(this.module));
    console.log(this.grneralJournalTransactionForm.value);
    console.log(this.module);
    this.generalJournalTrnService.generalJournalFinalUpdateData(this.grneralJournalTransactionForm.value).pipe(first()).subscribe((x:any)=>{
      if(x.Success){
        this.toaster.success(x.Message, "Success");
        this.ngOnInit();
      }
      else{
        this.toaster.error("Data did not updated.", "Error");
      }
    })
  }

  checkVoucher(event:any){
    let selectedCode = this.TransactionGridViewInfo.find(x=> x.VchNo==event.target.value);
    if(selectedCode){
      this.showEdit = true;
    }
    else{
      this.showEdit = false;
    }
  }
  modalYes(){
    this.showEdit = false;
    console.log('coming here');
    this.VoucherList = this.grneralJournalTransactionForm.get(
      'VoucherList'
    ) as FormArray;
    while (this.VoucherList.length !== 0) {
      this.VoucherList.removeAt(0);
    }
    this.generalJournalTrnService.generalJournalEditVoucharData(this.grneralJournalTransactionForm.value.VoucherNo).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      x.forEach((data) => {
        this.addItem(data);
      });
      this.VoucherList = x;
    })
  }
  modalNo(){
    this.showEdit = false;
    this.grneralJournalTransactionForm.controls['VoucherNo'].setValue('');
  }
  cancelPage(){
    this.ngOnInit();
  }
  voucherTransactionChange(){
    if(this.showVoucher==false){
      this.showVoucher = true;
    }
    else{
      this.showVoucher = false;
    }
  }
}
