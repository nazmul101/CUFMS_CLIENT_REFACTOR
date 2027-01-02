import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AuthGuard } from 'src/app/guard';
import { MenuOverviewComponent } from '../shared-components/menu-overview/menu-overview.component';
import { SharedComponentsModule } from '../shared-components/shared-components.module';
import { HrHomeComponent } from './pages/hr-home/hr-home.component';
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
      { path: 'hr-setup', component: HrSetupComponent },
      { path: 'menu/:group', component: MenuOverviewComponent, data: { module: '4' } },
    ],
  },
];

@NgModule({
  declarations: [HrHomeComponent, HrSetupComponent],
  imports: [CommonModule, FormsModule, SharedComponentsModule, RouterModule.forChild(routes)],
})
export class HumanResourceModule {}
