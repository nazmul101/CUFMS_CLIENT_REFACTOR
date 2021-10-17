import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-new-collector-maintenance',
  templateUrl: './new-collector-maintenance.component.html',
  styleUrls: ['./new-collector-maintenance.component.css']
})
export class NewCollectorMaintenanceComponent implements OnInit {
  CollectorCodeForm: FormGroup;
  constructor() { }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.CollectorCodeForm = new FormGroup({
      Division: new FormControl('0'),
      District: new FormControl('0'),
      UpZila: new FormControl('0'),
      Thana: new FormControl('0'),
      AddressL1: new FormControl(''),
      AddressL2: new FormControl(''),
      AddressL3: new FormControl(''),
      CollectorNo: new FormControl(''),
      desc: new FormControl('0'),
      NationalId: new FormControl(''),
      Telephone: new FormControl(''),
      MobileNo: new FormControl(''),
      Fax: new FormControl(''),
      Email: new FormControl(''),
    });
  }

}
