import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { DayEndProcessService } from 'src/app/services/day-end-process.service';
import { IDayEndProcessInputHelp } from '../../models/day-end-process.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-day-end-process',
  templateUrl: './day-end-process.component.html',
  styleUrls: ['./day-end-process.component.css'],
})
export class DayEndProcessComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  dayEndProcessForm: FormGroup;
  showdiv: boolean = false;
  public dayEndProcessInputHelp = new IDayEndProcessInputHelp();

  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: DayEndProcessService,
    private spinner: NgxSpinnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.dayEndProcessForm = new FormGroup({
      ProcessDate: new FormControl('', [Validators.required]),
      EndOfDay: new FormControl('', [Validators.required]),
      BegYear: new FormControl(''),
      EndYear: new FormControl(''),
    });
  }

  private getInputHelp(): void {
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.dayEndProcessInputHelp = data;
        this.showdiv = data?.isYearClose;
        this.dayEndProcessForm.controls['ProcessDate'].setValue(
          data.ProcessDate
        );
        this.dayEndProcessForm.controls['BegYear'].setValue(data.BegYear);
        this.dayEndProcessForm.controls['EndYear'].setValue(data.EndYear);
      });
  }

  onSubmit(): void {
    if (this.dayEndProcessForm.invalid) {
      alert('Please fill all the required field!');
      return;
    }
    this.spinner.show();

    var fValue = this.dayEndProcessForm.value;
    this.pService
      .Submit(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any) => {
        this.spinner.hide();
        if (data.Success) {
          if (data.isYearClose) {
            this.showdiv = true;
            alert('Today is June 30, You can close the year');
            return;
          } else {
            alert(data.Message);
            this.router.navigate(['/sign-in']);
          }
        } else {
          alert(data.Message);
        }
      });
  }

  YearEnd(): void {
    if (!this.dayEndProcessForm.value.EndYear) {
      alert('Your Year End Date Not Found!');
      return;
    }
    if (confirm('Are You Sure Want To End Year?')) {
      this.spinner.show();
      var fValue = this.dayEndProcessForm.value.EndYear;
      this.pService
        .YearEnd(fValue)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          this.spinner.hide();
          if (data.Success) {
            alert(data.Message);
          } else {
            alert(data.Message);
          }
        });
    }
  }
}
