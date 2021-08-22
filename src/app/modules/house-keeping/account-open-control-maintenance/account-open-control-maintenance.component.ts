import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-account-open-control-maintenance',
  templateUrl: './account-open-control-maintenance.component.html',
  styleUrls: ['./account-open-control-maintenance.component.css']
})
export class AccountOpenControlMaintenanceComponent implements OnInit {
  module: string = "3"
  AccountOpenControlForm: FormGroup;
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(){
    this.AccountOpenControlForm = new FormGroup({
      AccClass: new FormControl("", ),
      selectedOptionCode: new FormControl("0"),
    });
  }

}
