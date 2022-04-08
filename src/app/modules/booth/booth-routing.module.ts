import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditLoanApplicationComponent } from '../accounting/pages/edit-loan-application/edit-loan-application.component';
import { NewLoanApplicationComponent } from '../accounting/pages/new-loan-application/new-loan-application.component';
import { BoothComponent } from './Home/booth.component';

const routes: Routes = [
  { path: '', component: BoothComponent },
  { path: 'new-loan-application', component: NewLoanApplicationComponent },
  {
    path: 'edit-loan-application',
    component: EditLoanApplicationComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BoothRoutingModule { }
