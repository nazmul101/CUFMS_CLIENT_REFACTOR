import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-account-type-maintenance',
  templateUrl: './account-type-maintenance.component.html',
  styleUrls: ['./account-type-maintenance.component.css']
})
export class AccountTypeMaintenanceComponent implements OnInit {
  module:string = "3"
  constructor() { }

  ngOnInit(): void {
  }

}
