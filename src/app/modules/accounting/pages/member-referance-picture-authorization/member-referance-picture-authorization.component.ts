import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-member-referance-picture-authorization',
  templateUrl: './member-referance-picture-authorization.component.html',
  styleUrls: ['./member-referance-picture-authorization.component.css']
})
export class MemberReferancePictureAuthorizationComponent implements OnInit {
  MemberReferancePictureAuthorizationForm: FormGroup;
  memInfo = [];
  url: any;
  msg = '';

  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
    this.MemberReferancePictureAuthorizationForm = new FormGroup({
      MemNo: new FormControl(''),
    });

}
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
