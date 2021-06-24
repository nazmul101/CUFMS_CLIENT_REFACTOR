import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedComponentsModule } from '../shared-components/shared-components.module'

import { AccountingRoutingModule } from './accounting-routing.module';
import { AccountingComponent } from './Home/accounting.component';
import { ChartOfAccountReportComponent } from './chart-of-account-report/chart-of-account-report.component';


@NgModule({
  declarations: [
    AccountingComponent,
    ChartOfAccountReportComponent
  ],
  imports: [
    CommonModule,
    AccountingRoutingModule,
    SharedComponentsModule
  ]
})
export class AccountingModule { }
