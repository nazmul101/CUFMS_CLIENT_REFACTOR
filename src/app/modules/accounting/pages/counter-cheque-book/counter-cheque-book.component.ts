import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-counter-cheque-book',
  templateUrl: './counter-cheque-book.component.html',
  styleUrls: ['./counter-cheque-book.component.css'],
})
export class CounterChequeBookComponent implements OnInit {
  ChequeCounterForm: FormGroup;
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm() {
    this.ChequeCounterForm = new FormGroup({
      ChequePre: new FormControl(''),
      NoOfPage: new FormControl('0'),
      BeginNo: new FormControl('0'),
      EndNo: new FormControl('0'),
      IssueDate: new FormControl(''),
    });
  }
}
