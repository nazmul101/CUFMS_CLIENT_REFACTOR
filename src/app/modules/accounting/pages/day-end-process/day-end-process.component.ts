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
  public dayEndProcessInputHelp = new IDayEndProcessInputHelp();

  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: DayEndProcessService,
    private spinner: NgxSpinnerService,
    private router: Router,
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
    });
  }

  private getInputHelp(): void {
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.dayEndProcessInputHelp = data;
        this.dayEndProcessForm.controls['ProcessDate'].setValue(
          data.ProcessDate
        );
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
      .subscribe((data) => {
        this.spinner.hide();
        if (data.Success) {
          alert(data.Message);
          location.reload()
          setTimeout(() => {
            this.router.navigate(['/sign-in']);
          }, 1000);
        } else {
          alert(data.Message);
        }

        setTimeout(() => {
          location.reload();
        }, 1000);
      });
  }
}
