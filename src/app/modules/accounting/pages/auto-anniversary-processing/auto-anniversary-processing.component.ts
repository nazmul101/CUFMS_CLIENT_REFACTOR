import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { AutoAnniversaryService } from 'src/app/services/auto-anniversary.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-auto-anniversary-processing',
  templateUrl: './auto-anniversary-processing.component.html',
  styleUrls: ['./auto-anniversary-processing.component.css'],
})
export class AutoAnniversaryProcessingComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  AutoAnniversaryProcessForm: FormGroup;
  accTypeList = [];
  accInfoList: any = {};
  constructor(
    private autoAnniversaryService: AutoAnniversaryService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getAccountTypeList();
  }

  private initializeForm() {
    this.AutoAnniversaryProcessForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.autoAnniversaryService
      .getAccountTypeForAutoAnniversary()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.accTypeList = data;
        this.spinner.hide();
      });
  };

  selectAccountTypeChangeHandler = (e) => {
    this.spinner.show();
    this.autoAnniversaryService
      .getAccountDetails(+e.target.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        this.accInfoList = x;
      });
  };

  Calculate() {
    this.spinner.show();
    this.autoAnniversaryService
      .Calculate(+this.accInfoList.AccType, +this.accInfoList.AccTypeCode)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
  Post() {
    let data = {};
    this.spinner.show();
    this.autoAnniversaryService
      .Post(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
  Reverse() {
    let data = {};
    this.spinner.show();
    this.autoAnniversaryService
      .Reverse(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
}
