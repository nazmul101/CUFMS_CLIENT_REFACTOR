import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-member-transfer',
  templateUrl: './member-transfer.component.html',
  styleUrls: ['./member-transfer.component.css']
})
export class MemberTransferComponent implements OnInit {

  memberTransferForm: FormGroup;

  constructor() { }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(){
    this.memberTransferForm = new FormGroup({
      MemberNo: new FormControl(""),
    });
  }

}
