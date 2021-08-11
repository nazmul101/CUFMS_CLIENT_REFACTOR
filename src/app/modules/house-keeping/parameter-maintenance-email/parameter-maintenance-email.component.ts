import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service';
import { ToastrService } from 'ngx-toastr';
import { ParameterMainGLedgerInputHelp } from 'src/app/interfaces/parameter-maintenance-gledger';
import { ParameterMainGLedgerService } from 'src/app/services/parameter-maintenance-gledger.service';

@Component({
  selector: 'app-parameter-maintenance-email',
  templateUrl: './parameter-maintenance-email.component.html',
  styleUrls: ['./parameter-maintenance-email.component.css'],
})
export class ParameterMaintenanceEmailComponent implements OnInit {
  module: string = '3';
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: ParameterMainGLedgerInputHelp = new ParameterMainGLedgerInputHelp();
  parameterMaintenanceEmailControlForm1: FormGroup;
  parameterMaintenanceEmailControlForm2: FormGroup;
  constructor(
    private parameterMainGLedgerService: ParameterMainGLedgerService,
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {}
}
