import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-edit-user-id',
  templateUrl: './edit-user-id.component.html',
  styleUrls: ['./edit-user-id.component.css']
})
export class EditUserIdComponent implements OnInit {
  EditUserForm: FormGroup;
  dataList =[];
  module: string = "3"
  spinner: any;
  houseKeepingService: any;
  constructor() { }

  ngOnInit(): void {
    this.initializeForm();
    
  }

  private initializeForm() {
    this.EditUserForm = new FormGroup({
      IdsNo: new FormControl("", [Validators.required]),
      IdsLevel: new FormControl("10", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
      IdsName: new FormControl(""),
      GLCashCode: new FormControl("", [Validators.required]),
      SODflag: new FormControl(""),
      CSVPrintflag: new FormControl(""),
      GLVPrintflag: new FormControl(""),
      AutoVchflag: new FormControl(""),
      SMSflag: new FormControl(""),
      LIdsTrfDebit: new FormControl(""),
      LIdsTrfCredit: new FormControl(""),
      LIdsCashCredit: new FormControl("", [Validators.required]),
      LIdsCashDebit: new FormControl("", [Validators.required]),
      TransferCredit: new FormControl("", [Validators.required]),
      TransferDebit: new FormControl("", [Validators.required])
    });
  }
  GetUserInformation = () => {
    this.spinner.show();
    this.houseKeepingService.GetUserInformationbyId('').pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.dataList = x;
      console.log(this.dataList)
    }, err => {
      this.spinner.hide();
    })
  }

  keyPress(event: any) {
    const pattern = /[0-9\+\-\, ]/;

    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }
}
