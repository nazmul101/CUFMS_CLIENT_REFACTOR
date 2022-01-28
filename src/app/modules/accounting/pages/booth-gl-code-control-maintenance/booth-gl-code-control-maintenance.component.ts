import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-booth-gl-code-control-maintenance',
  templateUrl: './booth-gl-code-control-maintenance.component.html',
  styleUrls: ['./booth-gl-code-control-maintenance.component.css'],
})
export class BoothGlCodeControlMaintenanceComponent implements OnInit {
  boothGlCodeForm: FormGroup;
  dataList = [];
  selectedList = [];
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.GetAllInfo();
    this.GetSelectedItems();
  }

  private initializeForm() {
    this.boothGlCodeForm = new FormGroup({});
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
}
