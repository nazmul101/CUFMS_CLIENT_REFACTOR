import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

import { AuthGuard } from 'src/app/guard';
import { MenuOverviewComponent } from '../shared-components/menu-overview/menu-overview.component';
import { SharedComponentsModule } from '../shared-components/shared-components.module';
import { HrEmployeeProfileComponent } from './pages/hr-employee-profile/hr-employee-profile.component';
import { HrEmployeeSalaryComponent } from './pages/hr-employee-salary/hr-employee-salary.component';
import { HrEmployeesComponent } from './pages/hr-employees/hr-employees.component';
import { HrHomeComponent } from './pages/hr-home/hr-home.component';
import { HrMonthlySalaryComponent } from './pages/hr-monthly-salary/hr-monthly-salary.component';
import { HrSalaryResultComponent } from './pages/hr-salary-structure/hr-salary-result.component';
import { HrSalaryStructureComponent } from './pages/hr-salary-structure/hr-salary-structure.component';
import { HrSetupComponent } from './pages/hr-setup/hr-setup.component';

/**
 * Human Resource (module 4). Routes are the menu names of hrcufms.hr_menu (see menuRouteName). The API checks the
 * licence, the user's module and the user's screen on every request; a page that is refused says so.
 */
const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'hr-home' },
      { path: 'hr-home', component: HrHomeComponent },
      { path: 'employees', component: HrEmployeesComponent },
      { path: 'salary-structure', component: HrSalaryStructureComponent },
      { path: 'monthly-salary', component: HrMonthlySalaryComponent },
      { path: 'hr-setup', component: HrSetupComponent },
      { path: 'menu/:group', component: MenuOverviewComponent, data: { module: '4' } },
    ],
  },
];

@NgModule({
  declarations: [
    HrEmployeeProfileComponent,
    HrEmployeeSalaryComponent,
    HrEmployeesComponent,
    HrHomeComponent,
    HrMonthlySalaryComponent,
    HrSalaryResultComponent,
    HrSalaryStructureComponent,
    HrSetupComponent,
  ],
  imports: [BsDatepickerModule, CommonModule, FormsModule, SharedComponentsModule, RouterModule.forChild(routes)],
})
export class HumanResourceModule {}
