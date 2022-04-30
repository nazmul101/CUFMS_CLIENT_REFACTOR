import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CashDepositComponent } from '../accounting/pages/cash-deposit/cash-deposit.component';
import { DailyReverseCsTransactionComponent } from '../accounting/pages/daily-reverse-cs-transaction/daily-reverse-cs-transaction.component';
import { DailyReverseGlTransactionComponent } from '../accounting/pages/daily-reverse-gl-transaction/daily-reverse-gl-transaction.component';
import { EditLoanApplicationComponent } from '../accounting/pages/edit-loan-application/edit-loan-application.component';
import { GeneralJournalTransactionComponent } from '../accounting/pages/general-journal-transaction/general-journal-transaction.component';
import { NewLoanApplicationComponent } from '../accounting/pages/new-loan-application/new-loan-application.component';
import { PaymentTransactionWithdrawalComponent } from '../accounting/pages/payment-transaction-withdrawal/payment-transaction-withdrawal.component';
import { CsVoucherWiseTransactionReportComponent } from '../accounting/pages/reports/cs-voucher-wise-transaction-report/cs-voucher-wise-transaction-report.component';
import { BoothComponent } from './Home/booth.component';
import { BoothCsVoucherWiseTransactionReportComponent } from '../accounting/pages/reports/booth-cs-voucher-wise-transaction-report/booth-cs-voucher-wise-transaction-report.component';

const routes: Routes = [
  { path: '', component: BoothComponent },
  { path: 'new-loan-application', component: NewLoanApplicationComponent },
  {
    path: 'edit-loan-application',
    component: EditLoanApplicationComponent,
  },
  {
    path: 'daily-reverse-cs-transaction',
    component: DailyReverseCsTransactionComponent,
  },
  {
    path: 'general-journal-transactions',
    component: GeneralJournalTransactionComponent,
  },
  {
    path: 'daily-reverse-gl-transactions',
    component: DailyReverseGlTransactionComponent,
  },
  { path: 'deposit', component: CashDepositComponent },
  { path: 'withdrawal', component: PaymentTransactionWithdrawalComponent },
  {
    path: 'cs-voucher-wise-transaction-list',
    component: BoothCsVoucherWiseTransactionReportComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BoothRoutingModule {}
