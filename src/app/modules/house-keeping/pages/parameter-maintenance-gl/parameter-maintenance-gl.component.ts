import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  ParameterMainGLInputHelp,
  ParameterMainGLViewModel,
} from 'src/app/interfaces/parameter-maintenance-gl';
import { ParameterMainGLService } from 'src/app/services/parameter-maintenance-gl.service';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
    selector: 'app-parameter-maintenance-gl',
    templateUrl: './parameter-maintenance-gl.component.html',
    styleUrls: ['./parameter-maintenance-gl.component.css', '../_hk-param.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ParameterMaintenanceGLComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: ParameterMainGLInputHelp =
    new ParameterMainGLInputHelp();
  public detailsData: ParameterMainGLViewModel = new ParameterMainGLViewModel();
  

  parameterMaintenanceGLControlForm: UntypedFormGroup;

  constructor(
    private parameterMainGLService: ParameterMainGLService,
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.parameterMainGLService
      .getParameter()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log('All Logg Data', data);
        this.inputHelpData = data;

        this.parameterMaintenanceGLControlForm.patchValue(
          this.inputHelpData.cufmscsparamdto
        );
      });
  }
  private initializeForm() {
    this.parameterMaintenanceGLControlForm = new UntypedFormGroup({
      MemCollectorFlag: new UntypedFormControl('0'),
      MemGroupFlag: new UntypedFormControl('0'),
      OldAccNoFlag: new UntypedFormControl('0'),
      ManualAccNo: new UntypedFormControl('0'),
      PrmMemApplication1: new UntypedFormControl('0'),
      PrmMemApplication2: new UntypedFormControl('0'),
      PrmLoanApplication1: new UntypedFormControl('0'),
      PrmLoanApplication2: new UntypedFormControl('0'),
      PrmCorrAccType: new UntypedFormControl('112'),
      PrmSMSFont: new UntypedFormControl('0'),
      PrmCSAutoVchCtrl: new UntypedFormControl('0'),
      PrmGLAutoVchCtrl: new UntypedFormControl('0'),
      PrmAutoVchInitializedCS: new UntypedFormControl('0'),
      PrmAutoVchInitializedGL: new UntypedFormControl('0'),
    });
  }

  public onUpdate() {
    console.log('YesValue==>', this.parameterMaintenanceGLControlForm.value);
    if (confirm('Are you sure you want to Update information?')) {
      this.spinner.show();
      var fValue = this.parameterMaintenanceGLControlForm.value;
      this.parameterMainGLService
        .update(fValue)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (res) => {
            if (res.Success) {
              this.spinner.hide();
              alert('Information Updated !');
            }
          },
          (err) => {
            this.spinner.hide();
            this.toaster.error('Something Went Wrong !', 'Error');
          }
        );
    }
  }
  public onGetIndexChangeDetails() {
    this.spinner.show();
    var fValue = this.parameterMaintenanceGLControlForm.value;
    debugger;
    this.parameterMainGLService
      .GetIndexChangeDetails(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.detailsData = data;
        debugger;
        this.parameterMaintenanceGLControlForm.patchValue({
          PrmCSAutoVchCtrl: this.detailsData.PrmCSAutoVchCtrl,
        });
        this.spinner.hide();
      });
  }
}
