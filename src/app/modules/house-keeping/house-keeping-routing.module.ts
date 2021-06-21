import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HouseKeepingComponent } from './Home/house-keeping.component';
import {ProfessionalCodeComponent} from "./professional-code/professional-code.component"
import { NationalityCodeComponent } from './nationality-code/nationality-code.component';

//components
import { MainWrapperComponent } from '../common/main-wrapper/main-wrapper.component';
import { NavigationComponent } from '../common/navigation/navigation.component'
import { FooterComponent } from '../common/footer/footer.component';
import { AccountStatusComponent } from './account-status/account-status.component';


const routes: Routes = [
  { path: '', component: HouseKeepingComponent },
  { path: 'professional-code', component: ProfessionalCodeComponent },
  { path: 'nationality-code', component: NationalityCodeComponent },
  { path: 'account-status', component: AccountStatusComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HouseKeepingRoutingModule { }

export const routingComponents = [HouseKeepingComponent, MainWrapperComponent, NavigationComponent, FooterComponent,ProfessionalCodeComponent,NationalityCodeComponent,AccountStatusComponent];
