import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccountingComponent } from './Home/accounting.component';
import { ChartOfAccountReportComponent } from './chart-of-account-report/chart-of-account-report.component';
import { NewMemberApplicationComponent } from './pages/new-member-application/new-member-application.component';
import { EditMemberApplicationComponent } from './pages/edit-member-application/edit-member-application.component';
import { AccountOpeningMaintenanceComponent } from './pages/account-opening-maintenance/account-opening-maintenance.component';
import { NewLoanApplicationComponent } from './pages/new-loan-application/new-loan-application.component';

const routes: Routes = [
  { path: '', component: AccountingComponent },
  { path: 'chart-of-account-report', component: ChartOfAccountReportComponent },
  { path: 'new-member-application', component: NewMemberApplicationComponent },
  { path: 'edit-member-application', component: EditMemberApplicationComponent },
  { path: 'account-opening-maintenance', component: AccountOpeningMaintenanceComponent },
  { path: 'new-loan-application', component: NewLoanApplicationComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountingRoutingModule { }
export const routingComponents = [ChartOfAccountReportComponent];