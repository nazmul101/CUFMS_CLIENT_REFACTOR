import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { IAdjustmentAccountDetails, AdjustmentAccountViewModel } from '../../../models/adjustment-transaction.model';

@Component({
    selector: 'app-adjustment-account-details',
    templateUrl: './adjustment-account-details.component.html',
    styleUrls: ['./adjustment-account-details.component.css', '../../_cs-transaction.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AdjustmentAccountDetailsComponent implements OnInit {
  @Input() aData: IAdjustmentAccountDetails;
  @Input() vData: AdjustmentAccountViewModel; 
  constructor() { }

  ngOnInit(): void {
  }

}
