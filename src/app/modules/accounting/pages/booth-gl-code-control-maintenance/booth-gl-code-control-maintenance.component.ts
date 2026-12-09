import { select } from '@ngrx/store';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-booth-gl-code-control-maintenance',
    templateUrl: './booth-gl-code-control-maintenance.component.html',
    styleUrls: ['../_loan-maintenance.css', '../_cs-transaction.css', '../_gl-maintenance.css', './booth-gl-code-control-maintenance.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BoothGlCodeControlMaintenanceComponent implements OnInit {
  boothGlCodeForm: UntypedFormGroup;
  dataList = [];
  selectedList = [];
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.GetAllInfo();
    this.GetSelectedItems();
  }

  private initializeForm() {
    this.boothGlCodeForm = new UntypedFormGroup({});
  }

  changeCheck(num: any) {
    if (this.dataList[num].selected == true) {
      this.dataList[num].selected = false;
    } else {
      this.dataList[num].selected = true;
    }
    console.log(this.dataList);
  }

  //Get All Data
  GetAllInfo = () => {
    this.spinner.show();
    this.accountingService
      .GetAllData()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.dataList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Get Selected Items
  GetSelectedItems = () => {
    this.spinner.show();
    this.accountingService
      .GetSelectedItems()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.selectedList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Submit Data

  SubmitData = () => {
    this.spinner.show();
    var data = this.dataList;
    this.accountingService
      .Submit(data)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.toaster.success('Data Updated Successfully.', 'Success');
          this.ngOnInit();
        },
        (err) => {
          this.spinner.hide();
          this.toaster.error('Something Went Wrong', 'Error');
        }
      );
  };
}
