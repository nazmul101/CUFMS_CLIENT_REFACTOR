import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccountingComponent } from './Home/accounting.component';
import { ChartOfAccountReportComponent } from './chart-of-account-report/chart-of-account-report.component';

const routes: Routes = [
  { path: '', component: AccountingComponent },
  { path: 'chart-of-account-report', component: ChartOfAccountReportComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountingRoutingModule { }
export const routingComponents = [ChartOfAccountReportComponent];