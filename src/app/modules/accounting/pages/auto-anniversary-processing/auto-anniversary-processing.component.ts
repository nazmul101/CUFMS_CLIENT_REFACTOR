import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-auto-anniversary-processing',
  templateUrl: './auto-anniversary-processing.component.html',
  styleUrls: ['./auto-anniversary-processing.component.css']
})
export class AutoAnniversaryProcessingComponent implements OnInit {
  AutoAnniversaryProcessForm: FormGroup;
  accTypeList = [];
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm()
    this.getAccountTypeList()
  }

  private initializeForm() {
    this.AutoAnniversaryProcessForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoAnniversary().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  selectAccountTypeChangeHandler = (e) => {

  }

}
