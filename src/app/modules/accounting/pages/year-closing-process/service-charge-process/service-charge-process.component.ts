import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { IdDescription } from 'src/app/interfaces/id-description';
import {
  CalculationStatusModel,
  InterestParamModel,
  ProcessPostModel,
} from '../../../models/year-closing-process.model';
import { YearClosingProcessService } from '../../../services/year-closing-process.service';

@Component({
  selector: 'app-service-charge-process',
  templateUrl: './service-charge-process.component.html',
  styleUrls: ['./service-charge-process.component.css'],
})
export class ServiceChargeProcessComponent implements OnInit, OnDestroy {
  public accountTypeList: IdDescription[] = [];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public interestDetailsData: InterestParamModel = new InterestParamModel();
  public calculationStatusList: CalculationStatusModel[] = [];

  constructor(
    private pService: YearClosingProcessService,
    private spinner: NgxSpinnerService,
    private fb: FormBuilder,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelpData();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      AccountTypeCode: new FormControl(''),
      AccountTypeId: new FormControl(''),
      VoucherNo: new FormControl(''),
    });
  }

  private getInputHelpData(): void {
    this.pService
      .GetServiceChargeAccountTypes()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.accountTypeList = data;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onTypeChange(value: number): any {
    var item = new SelectListFilter().getItem(this.accountTypeList, value);
    this.setupForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id : value
    );
    this.pService
      .GetServiceChargeInterestDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.interestDetailsData = res.Data;
        this.calculationStatusList = res.StatusData;
      });
  }

  onCalculation(): void {
    if (confirm('Are you sure?')) {
      this.spinner.show();
      var formValue = this.setupForm.value;
      this.pService
        .CalculateServiceChargeProcess(formValue.AccountTypeId)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (data) => {
            this.calculationStatusList = data;
            this.spinner.hide();
            alert('Calculation Done');
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  }

  onPost(): void {
    if (confirm('Are you sure?')) {
      var formValue = this.setupForm.value as ProcessPostModel;
      if (formValue.VoucherNo == '') {
        alert('Please enter voucher no.');
        return;
      }
      this.spinner.show();
      formValue.InterestParam = this.interestDetailsData;
      this.pService
        .PostServiceChargeProcess(formValue)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (res) => {
            this.calculationStatusList = res.Data;
            if (res.Success) {
              alert('Posting Done');
            } else {
              alert('Voucher Already Exists');
            }

            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  }

  onReversePost(): void {
    if (confirm('Are you sure?')) {
      var formValue = this.setupForm.value as ProcessPostModel;
      if (formValue.VoucherNo == '') {
        alert('Please enter voucher no.');
        return;
      }
      this.spinner.show();
      formValue.InterestParam = this.interestDetailsData;
      this.pService
        .ReverseServiceChargePosting(formValue)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (res) => {
            this.calculationStatusList = res.Data;
            if (res.Success) {
              alert('Reverse Done');
            } else {
              alert(res.Message);
            }

            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  }
  onView() {
    var fValue = this.setupForm.value;
    this.pService
      .UpdateServicePostFlag(fValue.AccountTypeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          //this.calculationStatusList = data;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  }
}
