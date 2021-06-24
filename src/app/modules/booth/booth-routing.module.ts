import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BoothComponent } from './Home/booth.component';

const routes: Routes = [{ path: '', component: BoothComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BoothRoutingModule { }
