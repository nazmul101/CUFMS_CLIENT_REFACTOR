import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-edit-user-id',
  templateUrl: './edit-user-id.component.html',
  styleUrls: ['./edit-user-id.component.css']
})
export class EditUserIdComponent implements OnInit {
  userlist = [];
  modulelist = [];
  EditUserForm: FormGroup;
  selectedCode: any = null;
  module: string = '3';
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.GetUserList();
    this.GetUserInformationById(this.selectedCode);
    this.initializeForm();
  }
  private initializeForm() {
    this.EditUserForm = new FormGroup({
      IdsNo: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      LIdsCashCredit: new FormControl(''),
      LIdsCashDebit: new FormControl(''),
      LIdsTrfCredit: new FormControl(''),
      LIdsTrfDebit: new FormControl(''),
      GLCashCode: new FormControl('', [Validators.required]),
      IdsName: new FormControl(''),
      SODflag: new FormControl(''),
      CSVPrintflag: new FormControl(''),
      GLVPrintflag: new FormControl(''),
      AutoVchflag: new FormControl(''),
      SMSflag: new FormControl(''),
      GLCashCodeDescription: new FormControl('0'),
    });
  }

  // Get User Information List
  GetUserList = () => {
    this.spinner.show();
    this.houseKeepingService
      .GetUserList('UserMaintenance')
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.userlist = x;
          console.log(this.userlist);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.userlist.find(
        (x) => x.IdsNo == this.EditUserForm.get('IdsNo').value
      );
      this.selectedCode = selectedCode.IdsNo;
      this.GetUserInformationById(this.selectedCode);
      // this.GetModulesByUserId(this.selectedCode);
      console.log(selectedCode);
    }
  };

  // Get Infromation by UserID 
  GetUserInformationById = (user) => {
    this.spinner.show();
    this.houseKeepingService
      .GetUserInformationById(user)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.EditUserForm.patchValue({
            LIdsCashCredit: x.LIdsCashCredit,
            LIdsCashDebit: x.LIdsCashDebit,
            LIdsTrfCredit: x.LIdsTrfCredit,
            LIdsTrfDebit: x.LIdsTrfDebit,
            GLCashCode: x.GLCashCode,
            IdsName: x.IdsName,
            SODflag: x.SODflag,
            IdsLevel: x.IdsLevel,
            GLCashCodeDescription: x.GLCashCodeDescription,
            CSVPrintflag: x.CSVPrintflag,
            GLVPrintflag: x.GLVPrintflag,
            AutoVchflag: x.AutoVchflag,
            SMSflag: x.SMSflag,
          });

        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Get module list by Id

  GetModulesByUserId = (user) => {
    this.spinner.show();
    this.houseKeepingService
      .GetModulesByUserId(user)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.modulelist = x;
          console.log(this.modulelist);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  moduleList() {
    this.GetModulesByUserId(this.selectedCode);
  }

  //update User information 

  
  UpdateUserInfo = () => {
    // this.spinner.show();
    var formValue=this.EditUserForm.value;
    this.houseKeepingService.UserInfoUpdate('UserMaintenance',formValue).pipe(first()).subscribe((x:any) => {
      this.initializeForm();
      this.spinner.hide();
      this.toastr.success("Information Updated !", "Success");
    }, err => {
      this.spinner.hide();
      this.toastr.error("Something Went Wrong !", "Error");
    })
  }


}
