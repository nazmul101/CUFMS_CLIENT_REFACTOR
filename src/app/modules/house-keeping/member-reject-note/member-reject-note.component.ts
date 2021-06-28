import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-member-reject-note',
  templateUrl: './member-reject-note.component.html',
  styleUrls: ['./member-reject-note.component.css']
})
export class MemberRejectNoteComponent implements OnInit {

  dataList = [];
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  displayTabularData: boolean =false;
  selectedCode: any = null;
  MemberRejectedCodeForm: FormGroup;

  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getDataList();
   this.initializeForm();
  }

  private initializeForm(){
    this.submitButtonText="Submit";
    this.MemberRejectedCodeForm = new FormGroup({
      MRejectCode: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
      MRejectDescription: new FormControl("")
    });
  }

  // Professional Code Data
  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('MemberRejectCode').pipe(first()).subscribe((x: any) => {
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
      let selectedCode = this.dataList.find((x) => x.MRejectCode == this.MemberRejectedCodeForm.get('MRejectCode').value);
      if (selectedCode) {
        this.MemberRejectedCodeForm.patchValue({
          selectedOptionCode: selectedCode.MRejectCode,
          MRejectDescription: selectedCode.MRejectDescription
        })
        this.selectedCode = selectedCode.MRejectCode;
        this.submitButtonText="Update";
      }
      else{
        this.MemberRejectedCodeForm.patchValue({
          selectedOptionCode: 0,
          MRejectCode:'',
          MRejectDescription: ''
        });
        this.submitButtonText="Submit";
      }
      console.log(selectedCode);
    }
  }

  // MRejectCode

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find((x) => x.MRejectCode == ChangeSelectedOption);
      this.MemberRejectedCodeForm.patchValue({
        selectedOptionCode: selectedCode.MRejectCode,
        MRejectDescription: selectedCode.MRejectCode==0?"":selectedCode.MRejectDescription, 
        MRejectCode:selectedCode.MRejectCode==0?"": selectedCode.MRejectCode
      });
      this.selectedCode = selectedCode.MRejectCode;
      this.submitButtonText=selectedCode.MRejectCode==0?"Submit":"Update";
      console.log(selectedCode);
    }
  }

  saveOrUpdate = () => {
    this.spinner.show();
    var formValue=this.MemberRejectedCodeForm.value;
    if(formValue.MRejectCode=="")
      formValue.MRejectCode=0;
    this.houseKeepingService.insert('MemberRejectCode', formValue).pipe(first()).subscribe((x:any) => {
      this.dataList=x.DataList;
      this.initializeForm();
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }

}
