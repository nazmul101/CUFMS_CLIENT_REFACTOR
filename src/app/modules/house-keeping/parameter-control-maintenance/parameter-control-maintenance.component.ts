import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-parameter-control-maintenance',
  templateUrl: './parameter-control-maintenance.component.html',
  styleUrls: ['./parameter-control-maintenance.component.css']
})
export class ParameterControlMaintenanceComponent implements OnInit {
  module: string = "3"
  PerameterControlForm: FormGroup;
  dataList = [];
  infoList = [];
  selectedCode: any = [];
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.GetDropDownData();
    this.GetallParameterCtrl();
    this.initializeForm();
  }

  private initializeForm() {
    this.PerameterControlForm = new FormGroup({
      AccountTypeClass: new FormControl("",),
      selectedOptionCode: new FormControl("0"),
    });
  }

  // Get dropdown value

  GetDropDownData = () => {
    this.spinner.show();
    this.houseKeepingService.getparameterdropdownvalue().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.dataList = x;
      console.log(this.dataList)
    }, err => {
      this.spinner.hide();
    })
  }


  //Get all information Parameter type Control

  GetallParameterCtrl = () => {
    this.spinner.show();
    this.houseKeepingService.ParameterCtrlgetAllinfo().pipe(first()).subscribe((x: any[]) => {
      this.spinner.hide();
      this.infoList = x;
      console.log(this.infoList)
    }, err => {
      this.spinner.hide();
    })
  }

}