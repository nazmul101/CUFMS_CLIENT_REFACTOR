import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';
import { ToastrService } from 'ngx-toastr';
import {
  ParameterMainGLInputHelp,
  ParameterMainGLViewModel,
} from 'src/app/interfaces/parameter-maintenance-gl';
import { ParameterMainGLService } from 'src/app/services/parameter-maintenance-gl.service';

@Component({
  selector: 'app-parameter-maintenance-gl',
  templateUrl: './parameter-maintenance-gl.component.html',
  styleUrls: ['./parameter-maintenance-gl.component.css'],
})
export class ParameterMaintenanceGLComponent implements OnInit {
  module: string = '3';
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: ParameterMainGLInputHelp = new ParameterMainGLInputHelp();
  public detailsData: ParameterMainGLViewModel = new ParameterMainGLViewModel();

  parameterMaintenanceGLControlForm: FormGroup;

  constructor(
    private parameterMainGLService: ParameterMainGLService,
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.parameterMainGLService
      .getParameter()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
      });
    debugger;
    this.initializeForm();
  }
  private initializeForm() {
    // var data = this.detailsData;
    var data = this.inputHelpData;
    debugger;
    this.parameterMaintenanceGLControlForm = new FormGroup({
      ddlCollMaint: new FormControl(data.a2zcsparamdto.MemCollectorFlag, [
        Validators.required,
      ]),

      ddlGrpMaint: new FormControl(data.a2zcsparamdto.MemGroupFlag),
      ddlOldAccNo: new FormControl(data.a2zcsparamdto.OldAccNoFlag),
      ddlHOMemberApp: new FormControl(data.a2zcsparamdto.PrmMemApplication1),
      ddlBoothMemberApp: new FormControl(data.a2zcsparamdto.PrmMemApplication2),
      ddlHOLoanApp: new FormControl(data.a2zcsparamdto.PrmLoanApplication1),
      ddlBoothLoanApp: new FormControl(data.a2zcsparamdto.PrmLoanApplication2),
      ddlCorrAccType: new FormControl(data.a2zcsparamdto.PrmCorrAccType),
      ddlSMSFontType: new FormControl(data.a2zcsparamdto.PrmSMSFont),
      ddlCSAutoVchCtrl: new FormControl(data.a2zcsparamdto.PrmCSAutoVchCtrl),
      ddlGLAutoVchCtrl: new FormControl(data.a2zcsparamdto.PrmGLAutoVchCtrl),
      ddlInitializedCSAutoVchNo: new FormControl(
        data.a2zcsparamdto.PrmAutoVchInitializedCS
      ),
      ddlInitializedGLAutoVchNo: new FormControl(
        data.a2zcsparamdto.PrmAutoVchInitializedGL
      ),
    });
  }
}
