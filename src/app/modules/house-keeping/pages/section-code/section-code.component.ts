import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { SectionCode } from '../../../Models/HoseKeepingModel';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
  selector: 'app-section-code',
  templateUrl: './section-code.component.html',
  styleUrls: ['./section-code.component.css']
})
export class SectionCodeComponent implements OnInit {

  dataList:SectionCode[] = [];
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  displayTabularData: boolean =false;
  selectedCode: any = null;
  SectionCodeForm: FormGroup;


  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService,private toastr: ToastrService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
   this.initializeForm();
  }

  private initializeForm(){
    this.submitButtonText="Submit";
    this.SectionCodeForm = new FormGroup({
      SectionCode: new FormControl(""),
      selectedOptionCode: new FormControl("0"),
      SectionName: new FormControl("", [Validators.required])
    });
  }

  // Section Code Data
  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('SectionCode').pipe(first()).subscribe((x: SectionCode[]) => {
      this.spinner.hide();
      this.dataList = x;
      console.log(this.getDataList);
    }, err => {
      this.spinner.hide();
    })
  }

public getTableReportData(){
  this.displayTabularData=true;
}

  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.dataList.find((x) => x.SectionCode == this.SectionCodeForm.get('SectionCode').value);
      if (selectedCode) {
        this.SectionCodeForm.patchValue({
          selectedOptionCode: selectedCode.SectionCode,
          SectionName: selectedCode.SectionName
        })
        this.selectedCode = selectedCode.SectionCode;
        this.submitButtonText="Update";
      }
      else{
        this.SectionCodeForm.patchValue({
          selectedOptionCode: 0,
          SectionCode:'',
          SectionName: ''
        });
        this.submitButtonText="Submit";
      }
      console.log(selectedCode);
    }
  }

  // SectionCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find((x) => x.SectionCode == ChangeSelectedOption);
      this.SectionCodeForm.patchValue({
        selectedOptionCode: selectedCode.SectionCode,
        SectionName: selectedCode.SectionCode==0?"":selectedCode.SectionName, 
        SectionCode:selectedCode.SectionCode==0?"": selectedCode.SectionCode
      });
      this.selectedCode = selectedCode.SectionCode;
      this.submitButtonText=selectedCode.SectionCode==0?"Submit":"Update";
      console.log(selectedCode);
    }
  }

  saveOrUpdate = () => {
    if (this.SectionCodeForm.value.SectionName == '') {
      this.toastr.warning('You Must Fillup Description Field !', 'Warning');
    } else{
 
    this.spinner.show();
    var formValue=this.SectionCodeForm.value;
    if(formValue.SectionCode=="")
      formValue.SectionCode=0;
    this.houseKeepingService.insert('SectionCode', formValue).pipe(first()).subscribe((x:SectionCode[]) => {
      this.getDataList();
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
     
}
}