import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-parameter-maintenance-gl',
  templateUrl: './parameter-maintenance-gl.component.html',
  styleUrls: ['./parameter-maintenance-gl.component.css'],
})
export class ParameterMaintenanceGLComponent implements OnInit {
  parameterMaintenanceGLControlForm: FormGroup;

  module: string = '3';
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {}
}
