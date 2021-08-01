import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-generate-user-menu-accessibility',
  templateUrl: './generate-user-menu-accessibility.component.html',
  styleUrls: ['./generate-user-menu-accessibility.component.css'],
})
export class GenerateUserMenuAccessibilityComponent implements OnInit {

  allMenuList: any = [];
  allUserMenuList: any = [];
  userlist = [];
  modulelist = [];
  selectedCode: any = null;
  module: string = '3';
  MenuAccessibilityControlForm: FormGroup;

  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.GetUserList();
    this.initializeForm();
  }
  private initializeForm() {
    this.MenuAccessibilityControlForm = new FormGroup({
      IdsNo: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      selectedModule: new FormControl('0'),
    });
  }

  //getAllMenuList
  GetAllMenuListByModule = (module) => {
    this.houseKeepingService
      .AllMenuListByModule(module)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.allMenuList = x;
          // this.GetAllUserMenuList(module);
          console.log("this.allMenuList ----- >",this.allMenuList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  //get user Menu List
  // GetAllUserMenuList = (module) => {
  //   this.houseKeepingService
  //     .getMenuList(module)
  //     .pipe(first())
  //     .subscribe(
  //       (x: any) => {
  //         this.spinner.hide();
  //         this.allUserMenuList = x;
  //         console.log("this.allUserMenuList ----- >",this.allUserMenuList);
  //       },
  //       (err) => {
  //         this.spinner.hide();
  //       }
  //     );
  // };

  //getMenuList

  //module select handler
  selectModuleHandler=(e)=>{
    let target = e.target.value;
    this.GetAllMenuListByModule(target);
    console.log(target);
  }
  //Get user data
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
        (x) => x.IdsNo == this.MenuAccessibilityControlForm.get('IdsNo').value
      );
      if (selectedCode) {
        this.MenuAccessibilityControlForm.patchValue({
          selectedOptionCode: selectedCode.IdsNo,
        });
        this.selectedCode = selectedCode.IdsNo;
        this.GetModulesByUserId(this.selectedCode);
      } else {
        this.MenuAccessibilityControlForm.patchValue({
          selectedOptionCode: 0,
          IdsNo: '',
        });
      }
      console.log(selectedCode);
    }
  };

  // Select Change Handler

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.userlist.find(
        (x) => x.IdsNo == ChangeSelectedOption
      );
      this.MenuAccessibilityControlForm.patchValue({
        selectedOptionCode: selectedCode.IdsNo,
        IdsNo: selectedCode.IdsNo == 0 ? '' : selectedCode.IdsNo,
      });
      this.selectedCode = selectedCode.IdsNo;
      this.GetModulesByUserId(this.selectedCode);
    }
    console.log(this.selectedCode);
  }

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
}
