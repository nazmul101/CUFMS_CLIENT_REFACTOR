import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccountingComponent } from './Home/accounting.component';
import { ChartOfAccountReportComponent } from './chart-of-account-report/chart-of-account-report.component';
import { NewMemberApplicationComponent } from './new-member-application/new-member-application.component';

const routes: Routes = [
  { path: '', component: AccountingComponent },
  { path: 'chart-of-account-report', component: ChartOfAccountReportComponent },
  { path: 'new-member-application', component: NewMemberApplicationComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountingRoutingModule { }
export const routingComponents = [ChartOfAccountReportComponent];