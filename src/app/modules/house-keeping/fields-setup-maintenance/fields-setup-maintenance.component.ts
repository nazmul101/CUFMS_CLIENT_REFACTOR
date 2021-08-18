import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { first, takeUntil } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { FieldsSetupCode } from '../../Models/HoseKeepingModel';
import { updateFieldsSetupDescriptionBody } from '../professional-code/viewmodel/IfieldsetupDescription';
import {
  FieldsSetupMainInputHelp,
  FieldsSetupMainViewModel,
} from 'src/app/interfaces/fields-setup-maintenance';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { FieldsSetupMainService } from 'src/app/services/fields-setup-maintenance.service';

@Component({
  selector: 'app-fields-setup-maintenance',
  templateUrl: './fields-setup-maintenance.component.html',
  styleUrls: ['./fields-setup-maintenance.component.css'],
})
export class FieldsSetupMaintenanceComponent implements OnInit {
  dataList: FieldsSetupCode[] = [];

  submitButtonText: string = 'Submit';
  submitButtonState: boolean = false;
  displayTabularData: boolean = false;
  selectedCode: any = null;

  FieldsSetupMaintenanceForm: FormGroup;

  FieldsSetupMaintenanceFormBody: updateFieldsSetupDescriptionBody;

  module: string = '3';
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: FieldsSetupMainInputHelp = new FieldsSetupMainInputHelp();
  public detailsData: FieldsSetupMainViewModel = new FieldsSetupMainViewModel();

  constructor(
    private fieldsSetupMainService: FieldsSetupMainService,
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.submitButtonState = true;

    this.fieldsSetupMainService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        debugger;
        console.log(this.inputHelpData);
      });

    this.getDataList();

    this.initializeForm();
  }

  private initializeForm() {
    this.submitButtonText = 'Submit';
    this.FieldsSetupMaintenanceForm = new FormGroup({
      Flag: new FormControl('', [Validators.required]),
      Code: new FormControl('', [Validators.required]),
      selectedOptionCode: new FormControl('0'),
      Description: new FormControl(''),
    });
  }

  // FieldsSetupCode Data
  getDataList = () => {
    debugger;
    this.spinner.show();
    this.houseKeepingService
      .getDataList('FieldsSetupMaintenance')
      .pipe(first())
      .subscribe(
        (x: FieldsSetupCode[]) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  public getTableReportData() {
    this.displayTabularData = true;
  }

  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.dataList.find(
        (x) => x.Code == this.FieldsSetupMaintenanceForm.get('Code').value
      );
      if (selectedCode) {
        this.FieldsSetupMaintenanceForm.patchValue({
          selectedOptionCode: selectedCode.Code,
          ProfessionDescription: selectedCode.Description,
        });
        this.selectedCode = selectedCode.Code;
        this.submitButtonText = 'Update';
      } else {
        this.FieldsSetupMaintenanceForm.patchValue({
          selectedOptionCode: 0,
          Code: '',
          Description: '',
        });
        this.submitButtonText = 'Submit';
      }
      console.log(selectedCode);
    }
  };

  // Code

  selectChangeHandler(event: any) {
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.dataList.find(
        (x) => x.Code == ChangeSelectedOption
      );
      this.FieldsSetupMaintenanceForm.patchValue({
        selectedOptionCode: selectedCode.Code,
        Description: selectedCode.Code == 0 ? '' : selectedCode.Description,
        Code: selectedCode.Code == 0 ? '' : selectedCode.Code,
      });
      this.selectedCode = selectedCode.Code;
      this.submitButtonText = selectedCode.Code == 0 ? 'Submit' : 'Update';
      console.log(selectedCode);
    }
  }

  saveOrUpdate = () => {
    this.spinner.show();
    var formValue = this.FieldsSetupMaintenanceForm.value;
    if (formValue.Code == '') formValue.Code = 0;
    this.houseKeepingService
      .insert('FieldsSetupMaintenance', formValue)
      .pipe(first())
      .subscribe(
        (x: FieldsSetupCode[]) => {
          this.getDataList();
          this.initializeForm();
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
}
