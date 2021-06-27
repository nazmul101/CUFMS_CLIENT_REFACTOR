import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-transaction-pay-type',
  templateUrl: './transaction-pay-type.component.html',
  styleUrls: ['./transaction-pay-type.component.css']
})

export class TransactionPayTypeComponent implements OnInit {
  
  TransactionPayTypeForm: FormGroup;

  module:string = "3"
  constructor() { }

  ngOnInit(): void {
  }

}
