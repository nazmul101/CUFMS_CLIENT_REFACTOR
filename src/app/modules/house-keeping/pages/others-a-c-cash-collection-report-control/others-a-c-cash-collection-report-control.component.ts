import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { Module, ModuleListByUser } from 'src/app/modules/Models/HoseKeepingModel';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
  selector: 'app-others-a-c-cash-collection-report-control',
  templateUrl: './others-a-c-cash-collection-report-control.component.html',
  styleUrls: ['./others-a-c-cash-collection-report-control.component.css']
})
export class OthersACCashCollectionReportControlComponent implements OnInit {
  dataList = [];
  glcashcodelist = [];
  userlist = [];
  AddNewUserForm: FormGroup;
  selectedCode: any = null;
  selectedUserModulePermissionList: any = [];
  selectedUserModule: ModuleListByUser[] = [];
  selectedUser: any = null;
  allModuleList: Module[] = [];

  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    //this.GetUserIdLevels();
    // this.GetGLCashCodeList();
    this.initializeForm();
    //this.GetAllModule();
    //this.GetUserList();

  }
  private initializeForm() {
    this.AddNewUserForm = new FormGroup({
      IdsNo: new FormControl('', [Validators.required]),
      IdsLevel: new FormControl('0', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      IdsName: new FormControl(''),
      IDNumber: new FormControl(''),
     
      
    });
  }
  
  //Get the all Module Name
  // GetAllModule = () => {
  //   this.spinner.show();
  //   this.houseKeepingService
  //     .GetAllModule()
  //     .pipe(first())
  //     .subscribe(
  //       (x: any) => {
  //         this.spinner.hide();
  //         this.allModuleList = x;
  //         let data = [];
  //         this.allModuleList.map((module: Module) => {
  //           let checkModule = this.selectedUserModule.find(
  //             (x) => x.ModuleNo == module.Id
  //           );
  //           if (checkModule) {
  //             module['permission'] = true;
  //           } else {
  //             module['permission'] = false;
  //           }
  //           data.push(module);
  //         });
  //         this.selectedUserModulePermissionList = data;
  //       },
  //       (err) => {
  //         this.spinner.hide();
  //       }
  //     );
  // };


  // permissionChange = (value) => {
  //   let list = this.selectedUserModulePermissionList;
  //   let toBeUpdated = [];
  //   list.map((x) => {
  //     if (x.Id == value.Id) {
  //       x.permission = !x.permission;
  //     }
  //     toBeUpdated.push(x);
  //   });
  //   this.selectedUserModulePermissionList = toBeUpdated;
  // };
  

}
