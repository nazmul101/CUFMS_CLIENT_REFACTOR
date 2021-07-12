import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-initialize-user-id',
  templateUrl: './initialize-user-id.component.html',
  styleUrls: ['./initialize-user-id.component.css']
})
export class InitializeUserIdComponent implements OnInit {

  UserInitializeControlForm: FormGroup;
  module:string = "3"
  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }


  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(){
    
    this.UserInitializeControlForm = new FormGroup({
      IDNumber: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl("0"),
    });
  }

}
