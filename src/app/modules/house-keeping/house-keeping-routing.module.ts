import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HouseKeepingComponent } from './Home/house-keeping.component';

const routes: Routes = [{ path: '', component: HouseKeepingComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HouseKeepingRoutingModule { }

export const routingComponents = [HouseKeepingComponent];
