import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-account-opening-maintenance',
  templateUrl: './account-opening-maintenance.component.html',
  styleUrls: ['./account-opening-maintenance.component.css']
})
export class AccountOpeningMaintenanceComponent implements OnInit {
  module:string = "1";
  constructor() { }

  ngOnInit(): void {
  }

}
