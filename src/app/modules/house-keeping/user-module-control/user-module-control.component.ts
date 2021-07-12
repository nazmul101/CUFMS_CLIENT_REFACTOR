import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-user-module-control',
  templateUrl: './user-module-control.component.html',
  styleUrls: ['./user-module-control.component.css']
})
export class UserModuleControlComponent implements OnInit {
  dataList =[];
  userlist = [];

  ModuleControlForm: FormGroup;
  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    // this.getModuleList();
    this.GetUserList();
   this.initializeForm()
  }

  private initializeForm(){
    this.ModuleControlForm = new FormGroup({
      IDNumber: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
    });
  }

//Get the all Module Name 
  // getModuleList = () => {
  //   this.spinner.show();
  //   this.houseKeepingService.GetAllModule('Module').pipe(first()).subscribe((x: any) => {
  //     this.spinner.hide();
  //     this.dataList = x;
  //   }, err => {
  //     this.spinner.hide();
  //   })
  // }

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

}
