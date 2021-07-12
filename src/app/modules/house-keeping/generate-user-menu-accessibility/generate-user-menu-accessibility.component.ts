import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-generate-user-menu-accessibility',
  templateUrl: './generate-user-menu-accessibility.component.html',
  styleUrls: ['./generate-user-menu-accessibility.component.css'],
})
export class GenerateUserMenuAccessibilityComponent implements OnInit {
  MenuAccessibilityControlForm: FormGroup;

  module: string = '3';
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.MenuAccessibilityControlForm = new FormGroup({
      IDNumber: new FormControl('', [Validators.required]),
      selectedUser: new FormControl('0'),
      selectedModule: new FormControl('0'),
    });
  }
}
