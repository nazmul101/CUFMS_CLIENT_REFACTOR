import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../../house-keeping.service';

//Model
import { LoanSecurityCode } from '../../../Models/HoseKeepingModel';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-loan-security-code',
  templateUrl: './loan-security-code.component.html',
  styleUrls: ['./loan-security-code.component.css']
})
export class LoanSecurityCodeComponent implements OnInit {
  
  dataList:LoanSecurityCode[] = [];
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  displayTabularData: boolean =false;
  selectedCode: any = null;
  LoanSecurityCodeForm: FormGroup;

  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService,private toastr: ToastrService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
   this.initializeForm();
  }

  private initializeForm(){
    this.submitButtonText="Submit";
    this.LoanSecurityCodeForm = new FormGroup({
      LSecurityCode: new FormControl(""),
      selectedOptionCode: new FormControl("0"),
      LSecurityDescription: new FormControl("", [Validators.required])
    });
  }

  // Loan Security Code Data
  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('LoanSecurityCode').pipe(first()).subscribe((x: LoanSecurityCode[]) => {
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
      let selectedCode = this.dataList.find((x) => x.LSecurityCode == this.LoanSecurityCodeForm.get('LSecurityCode').value);
      if (selectedCode) {
        this.LoanSecurityCodeForm.patchValue({
          selectedOptionCode: selectedCode.LSecurityCode,
          LSecurityDescription: selectedCode.LSecurityDescription
        })
        this.selectedCode = selectedCode.LSecurityCode;
        this.submitButtonText="Update";
      }
      else{
        this.LoanSecurityCodeForm.patchValue({
          selectedOptionCode: 0,
          LSecurityCode:'',
          LSecurityDescription: ''
        });
        this.submitButtonText="Submit";
      }
      console.log(selectedCode);
    }
  }

  // LSecurityCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find((x) => x.LSecurityCode == ChangeSelectedOption);
      this.LoanSecurityCodeForm.patchValue({
        selectedOptionCode: selectedCode.LSecurityCode,
        LSecurityDescription: selectedCode.LSecurityCode==0?"":selectedCode.LSecurityDescription, 
        LSecurityCode:selectedCode.LSecurityCode==0?"": selectedCode.LSecurityCode
      });
      this.selectedCode = selectedCode.LSecurityCode;
      this.submitButtonText=selectedCode.LSecurityCode==0?"Submit":"Update";
      console.log(selectedCode);
    }
  }

  //Insert and Update Loan Security code data
  
  saveOrUpdate = () => {
    if (this.LoanSecurityCodeForm.value.LSecurityDescription == '') {
      this.toastr.warning('You Must Fillup Description Field !', 'Warning');
    } else{
    this.spinner.show();
    var formValue=this.LoanSecurityCodeForm.value;
    if(formValue.LSecurityCode=="")
      formValue.LSecurityCode=0;
    this.houseKeepingService.insert('LoanSecurityCode', formValue).pipe(first()).subscribe((x:LoanSecurityCode[]) => {
      this.getDataList();
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
}
}