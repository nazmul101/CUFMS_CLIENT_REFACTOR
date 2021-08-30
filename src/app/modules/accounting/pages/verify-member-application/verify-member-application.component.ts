import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from 'src/app/modules/house-keeping/house-keeping.service';
import { MemberRejectedCode, MemberVerifyCode } from 'src/app/modules/Models/HoseKeepingModel';
import { VerifyMemberApplicationService } from '../../services/verify-member-application.service';

@Component({
  selector: 'app-verify-member-application',
  templateUrl: './verify-member-application.component.html',
  styleUrls: ['./verify-member-application.component.css']
})
export class VerifyMemberApplicationComponent implements OnInit {
  module: string = "1";
  memberVerifyForm: FormGroup;
  memberAlldataForm: FormGroup;
  dataList: MemberVerifyCode[] = [];
  RdataList: MemberRejectedCode[] = [];
  applicationList= [];
  displayVerifyData: boolean = false;
  displayRejectData: boolean = false;
  applicationNoVerify: any;
  applicationNoReject: any;
  constructor(private houseKeepingService: HouseKeepingService, private verifyMemberApplicationService:VerifyMemberApplicationService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.getVerifyDataList();
    this.getRejectDataList();
    this.getMemberApplicationData();
   this.initializeForm();
  }
  private initializeForm() {
    this.memberVerifyForm = new FormGroup({
      selectedVerifyCode: new FormControl("0"),
      selectedRejectCode: new FormControl("0")
    });
  }

  // Get Member verify note  Data
  getVerifyDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('MemberVerifyCode').pipe(first()).subscribe((x: MemberVerifyCode[]) => {
      this.spinner.hide();
      this.dataList = x; 
    }, err => {
      this.spinner.hide();
    })
  }

  // Show Verify Application Screen 
  displayVerifyOption(event:any) {
    this.applicationNoVerify = event.target.value;
    console.log(this.applicationNoVerify)
    this.initializeForm();
    this.displayVerifyData = true;
    this.displayRejectData = false;
  }

  // Close Verify Application Screen 
  closeVerifyOption(){
    this.displayVerifyData = false;
  }

  // Get Member rejeted note Data
  getRejectDataList = () => {
    this.spinner.show();
    this.houseKeepingService.getDataList('MemberRejectCode').pipe(first()).subscribe((x: MemberRejectedCode[]) => {
      this.spinner.hide();
      this.RdataList = x;
      console.log(this.RdataList);
    }, err => {
      this.spinner.hide();
    })
  }

// Show Reject Application Screen 
  displayRejectOption(event:any) {
    this.applicationNoReject = event.target.value;
    console.log(this.applicationNoReject)
    this.initializeForm();
    this.displayRejectData = true;
    this.displayVerifyData = false;
  }
// Close Reject Application Screen 
  closeRejectOption(){
    this.displayRejectData = false;
  }


// Get Member Application information 

getMemberApplicationData = () => {
  this.spinner.show();
  this.verifyMemberApplicationService.getMemberApplicationInfo().pipe(first()).subscribe((x: any[]) => {
    this.spinner.hide();
    this.applicationList = x;
    console.log(this.applicationList);
  }, err => {
    this.spinner.hide();
  })
}

VerifyInfo(){
  //console.log(this.dataList);
  this.memberAlldataForm = new FormGroup({
    applicationNoVerify: new FormControl(""),
    MVerifyCode: new FormControl(""),
    MVerifyDescription: new FormControl("")
  });
  let dataCheck = this.memberAlldataForm.value;
  let verifyData = this.memberVerifyForm.value;
  let selectedCode = this.dataList.find((x) => x.MVerifyCode == verifyData.selectedVerifyCode);
  if(verifyData.selectedVerifyCode=='1'){
    dataCheck.applicationNoVerify = this.applicationNoVerify;
    dataCheck.MVerifyCode = verifyData.selectedVerifyCode;
    dataCheck.MVerifyDescription = selectedCode.MVerifyDescription;
  }
  console.log(dataCheck);
}


RejectInfo(){
  console.log(this.RdataList);
}
 
}
