import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
  selector: 'app-edit-user-id',
  templateUrl: './edit-user-id.component.html',
  styleUrls: ['./edit-user-id.component.css'],
})
export class EditUserIdComponent implements OnInit {
  userlist = [];
  modulelist = [];
  dataList = [];
  glcashcodelist = [];
  EditUserForm: FormGroup;
  selectedCode: any = null;
  public loading: boolean = false;

  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.GetUserList();
    //this.GetUserInformationById(this.selectedCode);
    this.GetUserIdLevels();
    this.GetGLCashCodeList();
  }
  private initializeForm() {
    this.EditUserForm = new FormGroup({
      IdsNo: new FormControl('', [Validators.required]),
      IdsLevel: new FormControl('0', [Validators.required]),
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

  // Get User level

  GetUserIdLevels = () => {
    this.spinner.show();
    this.houseKeepingService
      .GetUserIdLevels('UserMaintenance')
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.dataList = x;
          console.log(this.dataList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // GL Cash Code
  GetGLCashCodeList = () => {
    this.spinner.show();
    this.houseKeepingService
      .GetGLCashCodeList('UserMaintenance')
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.glcashcodelist = x;
          console.log(this.glcashcodelist);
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
      this.GetTransactionLimit(this.selectedCode);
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
            GLCashCode: x.GLCashCode,
            IdsName: x.IdsName,
            SODflag: x.SODflag,
            IdsLevel: x.IdsLevel == null ? '0' : x.IdsLevel,
            CSVPrintflag: x.CSVPrintflag,
            GLVPrintflag: x.GLVPrintflag,
            AutoVchflag: x.AutoVchflag,
            SMSflag: x.SMSflag,
            GLCashCodeDescription: x.GLCashCode,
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
    if (this.EditUserForm.value.IdsNo == '') {
      alert('Please Input the Ids no first');
    } else {
      this.GetModulesByUserId(this.selectedCode);
    }
  }

  // Get Infromation by UserID

  GetTransactionLimit = (user) => {
    this.spinner.show();
    this.houseKeepingService
      .GetTransactionLimit(user)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.EditUserForm.patchValue({
            LIdsCashCredit: x.LIdsCashCredit,
            LIdsCashDebit: x.LIdsCashDebit,
            LIdsTrfCredit: x.LIdsTrfCredit,
            LIdsTrfDebit: x.LIdsTrfDebit,
          });
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  //update User information

  UpdateUserInfo = () => {
    if (this.EditUserForm.value.IdsNo == '') {
      alert('Please Input the Ids no first');
    } else {
      // this.spinner.show();
      var formValue = this.EditUserForm.value;
      this.houseKeepingService
        .UserInfoUpdate('UserMaintenance', formValue)
        .pipe(first())
        .subscribe(
          (x: any) => {
            if ((x.Success = true)) {
              this.initializeForm();
              this.spinner.hide();
              this.toastr.success('Information Updated !', 'Success');
            } else {
              this.loading = true;
            }
          },
          (err) => {
            this.loading = true;
            this.toastr.error('Something Went Wrong !', 'Error');
          }
        );
    }
  };
}
