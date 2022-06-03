import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { BackupProcessService } from '../../services/backup-process.service';

@Component({
  selector: 'app-back-up-process',
  templateUrl: './back-up-process.component.html',
  styleUrls: ['./back-up-process.component.css'],
})
export class BackUpProcessComponent implements OnInit {
  BackUpProcessForm: FormGroup;
  toAddress: string;
  constructor(
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
    private backupProcess: BackupProcessService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm() {
    this.BackUpProcessForm = new FormGroup({
      radioButton: new FormControl('0'),
      ToAddress: new FormControl(''),
      FromAddress: new FormControl(''),
    });
    this.inputLoadData();
  }
  inputLoadData() {
    this.spinner.show();
    this.backupProcess
      .getBackupProcessPageLoad()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          console.log(x);
          this.BackUpProcessForm.controls['ToAddress'].setValue(x.ToText);
          this.toAddress = x.ToText;
          this.BackUpProcessForm.controls['radioButton'].setValue(
            x.RadioButtonValue
          );
        },
        (err) => {
          this.spinner.hide();
        }
      );
  }

  radioBtnChange() {
    console.log(this.BackUpProcessForm.value.radioButton);
    if (this.BackUpProcessForm.value.radioButton == 1) {
      var address = this.toAddress + 'Sun\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else if (this.BackUpProcessForm.value.radioButton == 2) {
      var address = this.toAddress + 'Mon\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else if (this.BackUpProcessForm.value.radioButton == 3) {
      var address = this.toAddress + 'Tue\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else if (this.BackUpProcessForm.value.radioButton == 4) {
      var address = this.toAddress + 'Wed\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else if (this.BackUpProcessForm.value.radioButton == 5) {
      var address = this.toAddress + 'Thu\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else if (this.BackUpProcessForm.value.radioButton == 6) {
      var address = this.toAddress + 'Fri\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    } else {
      var address = this.toAddress + 'Sat\\';
      this.BackUpProcessForm.controls['ToAddress'].setValue(address);
    }
  }

  backupBtnClick() {
    if (this.BackUpProcessForm.value.radioButton == '0') {
      this.toastr.warning('Please select the day.!');
      return;
    }
    this.spinner.show();
    this.backupProcess
      .setBackupProcess(this.BackUpProcessForm.value.ToAddress)
      .pipe(first())
      .subscribe((x: any) => {
        this.spinner.hide();
        if (x == 1) {
          alert('Database Backup Sucessfully Done');
          this.initializeForm();
        } else {
          alert('Something went wrong!');
        }
      });
  }

  exitPage() {
    this.router.navigate(['accounting/']);
  }
}
