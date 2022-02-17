import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../../house-keeping.service';


//Model 
import { AccountStatusCode } from '../../../Models/HoseKeepingModel';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-account-status',
  templateUrl: './account-status.component.html',
  styleUrls: ['./account-status.component.css']
})
export class AccountStatusComponent implements OnInit {
  
  dataList:AccountStatusCode[] = [];
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  displayTabularData: boolean =false;
  selectedCode: any = null;
  AccountStatusCodeForm: FormGroup;

  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService, private toastr: ToastrService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
   this.initializeForm();
  }

  private initializeForm(){
    this.submitButtonText="Submit";
    this.AccountStatusCodeForm = new FormGroup({
      AccStatusCode: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
      AccStatusDescription: new FormControl("", [Validators.required])
    });
  }

  // Account Status Code Data
  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('AccountStatusCode').pipe(first()).subscribe((x: AccountStatusCode[]) => {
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
      let selectedCode = this.dataList.find((x) => x.AccStatusCode == this.AccountStatusCodeForm.get('AccStatusCode').value);
      if (selectedCode) {
        this.AccountStatusCodeForm.patchValue({
          selectedOptionCode: selectedCode.AccStatusCode,
          AccStatusDescription: selectedCode.AccStatusDescription
        })
        this.selectedCode = selectedCode.AccStatusCode;
        this.submitButtonText="Update";
      }
      else{
        this.AccountStatusCodeForm.patchValue({
          selectedOptionCode: 0,
          AccStatusCode:'',
          AccStatusDescription: ''
        });
        this.submitButtonText="Submit";
      }
      console.log(selectedCode);
    }
  }

  // AccStatusCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find((x) => x.AccStatusCode == ChangeSelectedOption);
      this.AccountStatusCodeForm.patchValue({
        selectedOptionCode: selectedCode.AccStatusCode,
        AccStatusDescription: selectedCode.AccStatusCode==0?"":selectedCode.AccStatusDescription, 
        AccStatusCode:selectedCode.AccStatusCode==0?"": selectedCode.AccStatusCode
      });
      this.selectedCode = selectedCode.AccStatusCode;
      this.submitButtonText=selectedCode.AccStatusCode==0?"Submit":"Update";
      console.log(selectedCode);
    }
  }


  //Insert and Update data 
  
  saveOrUpdate = () => {
    if (this.AccountStatusCodeForm.invalid) {
      this.toastr.warning('You Must Fillup Required Field !', 'Warning');
    } else{
    this.spinner.show();
    var formValue=this.AccountStatusCodeForm.value;
    if(formValue.AccStatusCode=="")
      formValue.AccStatusCode=0;
    this.houseKeepingService.insert('AccountStatusCode', formValue).pipe(first()).subscribe((x:AccountStatusCode[]) => {
      this.getDataList();
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
  }

}