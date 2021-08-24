import { Component, OnInit, HostListener } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service'
import { NgxSpinnerService } from "ngx-spinner";

//Model
import { TransactionCode } from '../../Models/HoseKeepingModel';

@Component({
  selector: 'app-transaction-code-maintenance',
  templateUrl: './transaction-code-maintenance.component.html',
  styleUrls: ['./transaction-code-maintenance.component.css']
})
export class TransactionCodeMaintenanceComponent implements OnInit {
  dataList:TransactionCode[] = [];
  submitButtonState: boolean = false;
  displayTabularData: boolean =false;
  selectedCode: any = null;
  TransactionCodeForm: FormGroup;
  submitOk: boolean = true;
  updateOk: boolean = false;

  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
    this.initializeForm();
  }
  private initializeForm(){
    this.TransactionCodeForm = new FormGroup({
      TrnCode: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
      TrnDescription: new FormControl(""),
      AccType: new FormControl("")
    });
  }

  // Transaction type Code Data
  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('TransactionCode').pipe(first()).subscribe((x: TransactionCode[]) => {
      this.spinner.hide();
      this.dataList = x;
    }, err => {
      this.spinner.hide();
    })
  }
public getTableReportData(){
  this.displayTabularData=true;
}

  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.dataList.find((x) => x.TrnCode == this.TransactionCodeForm.get('TrnCode').value);
      if (selectedCode) {
        this.TransactionCodeForm.patchValue({
          selectedOptionCode: selectedCode.TrnCode,
          TrnDescription: selectedCode.TrnDescription,
          AccType: selectedCode.AccType
        })
        this.selectedCode = selectedCode.TrnCode;
        this.submitOk = false;
        this.updateOk = true;
      }
      else{
        this.TransactionCodeForm.patchValue({
          selectedOptionCode: 0,
          TrnDescription: '',
          AccType: '',
        });
        this.submitOk = true;
        this.updateOk = false;
      }
    }
  }

  // TrnCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption!=0) {
      let selectedCode = this.dataList.find((x) => x.TrnCode == ChangeSelectedOption);
      this.TransactionCodeForm.patchValue({
        selectedOptionCode: selectedCode.TrnCode,
        TrnDescription: selectedCode.TrnCode==0?"":selectedCode.TrnDescription, 
        TrnCode:selectedCode.TrnCode==0?"": selectedCode.TrnCode,
        AccType:selectedCode.TrnCode==0?"": selectedCode.AccType
      });
      this.selectedCode = selectedCode.TrnCode;
      if(selectedCode.TrnCode==0){
        this.submitOk = true;
        this.updateOk = false;
      }
      else{
        this.submitOk = false;
        this.updateOk = true;
      }
    }
    else{
      this.TransactionCodeForm.patchValue({
        TrnDescription: "", 
        TrnCode:'',
        AccType:''
      });
      this.submitOk = true;
      this.updateOk = false;
    }
  }

  //Insert Update Transaction type data 
  insertData = () => {
    this.spinner.show();
    var formValue=this.TransactionCodeForm.value;
    if(formValue.TrnCode=="")
      formValue.TrnCode=0;
    console.log(formValue);
    this.houseKeepingService.insert('TransactionCode', formValue).pipe(first()).subscribe((x:TransactionCode[]) => {
      this.getDataList();
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }

  updateData = () => {
    this.spinner.show();
    var formValue=this.TransactionCodeForm.value;
    if(formValue.TrnCode=="")
      formValue.TrnCode=0;
    console.log(formValue);
    this.houseKeepingService.update('TransactionCode', formValue).pipe(first()).subscribe((x:TransactionCode[]) => {
      this.getDataList();
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }

}
