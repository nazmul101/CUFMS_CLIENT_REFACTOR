import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-member-card-authorization',
  templateUrl: './member-card-authorization.component.html',
  styleUrls: ['./member-card-authorization.component.css'],
})
export class MemberCardAuthorizationComponent implements OnInit {
  MemberCardAuthorizationForm: FormGroup;
  memInfo = [];
  url: any;
  msg = '';

  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
    this.MemberCardAuthorizationForm = new FormGroup({
      MemNo: new FormControl(''),
    });
  }

  // Get Member Info
  GetMemInformation = () => {
    this.spinner.show();
    this.accountingService
      .GetMemInformation(this.MemberCardAuthorizationForm.value.MemNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          console.log('This is response of x', x);
          this.memInfo = x;
          console.log('This is response of meminfo', this.memInfo);
          if (x[0].Message != null) {
            alert(x[0].Message);
            this.MemberCardAuthorizationForm.controls['MemNo'].setValue('');
          }
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  selectFile(event: any) {
    if (!event.target.files[0] || event.target.files[0].length == 0) {
      this.msg = 'You must select an image';
      alert(this.msg)
      return;
    }
    var mimeType = event.target.files[0].type;
    if (mimeType.match(/image\/*/) == null) {
      this.msg = 'Only images are supported';
      alert(this.msg)
      return;
    }
    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
    reader.onload = (_event) => {
      this.msg = '';
      this.url = reader.result;
    };
  }
}
