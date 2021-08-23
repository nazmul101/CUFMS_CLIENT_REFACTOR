import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-account-open-control-maintenance',
  templateUrl: './account-open-control-maintenance.component.html',
  styleUrls: ['./account-open-control-maintenance.component.css']
})
export class AccountOpenControlMaintenanceComponent implements OnInit {
  module: string = "3"
  AccountOpenControlForm: FormGroup;
  dataList = [];
  infoList = [];
  selectedCode: any = [];
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.GetDropDownData();
    this.GetallAcctypeCtrl();
    this.initializeForm();
  }

  private initializeForm() {
    this.AccountOpenControlForm = new FormGroup({
      AccountTypeClass: new FormControl("",),
      selectedOptionCode: new FormControl("0"),
    });
  }

  // Get dropdown value

  GetDropDownData = () => {
    this.spinner.show();
    this.houseKeepingService.getdropdownvalue().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.dataList = x;
      console.log(this.dataList)
    }, err => {
      this.spinner.hide();
    })
  }


  selectChangeHandler(event: any) {
    console.log(event.target.value)

    console.log("hello")
  }


  //Get all information Account type Control

  GetallAcctypeCtrl = () => {
    this.spinner.show();
    this.houseKeepingService.getAllinfo().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.infoList = x;
      console.log(this.infoList)
    }, err => {
      this.spinner.hide();
    })
  }
}

