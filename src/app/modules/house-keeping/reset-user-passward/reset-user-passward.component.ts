import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-reset-user-passward',
  templateUrl: './reset-user-passward.component.html',
  styleUrls: ['./reset-user-passward.component.css'],
})
export class ResetUserPasswardComponent implements OnInit {
  ResetPasswordControlForm: FormGroup;
  module: string = '3';
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.ResetPasswordControlForm = new FormGroup({
      IDNumber: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
    });
  }
}
