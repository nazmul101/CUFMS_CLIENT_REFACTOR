import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedComponentsModule } from '../shared-components/shared-components.module'

import { AccountingRoutingModule } from './accounting-routing.module';
import { AccountingComponent } from './Home/accounting.component';
import { ChartOfAccountReportComponent } from './chart-of-account-report/chart-of-account-report.component';
import { NewMemberApplicationComponent } from './pages/new-member-application/new-member-application.component';
import { EditMemberApplicationComponent } from './pages/edit-member-application/edit-member-application.component';


@NgModule({
  declarations: [
    AccountingComponent,
    ChartOfAccountReportComponent,
    NewMemberApplicationComponent,
    EditMemberApplicationComponent
  ],
  imports: [
    CommonModule,
    AccountingRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedComponentsModule
  ]
})
export class AccountingModule { }
