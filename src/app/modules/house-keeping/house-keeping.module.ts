import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HouseKeepingRoutingModule, routingComponents } from './house-keeping-routing.module';
import { ProfessionalCodeComponent } from './professional-code/professional-code.component';



@NgModule({
  declarations: [
    routingComponents,
    ProfessionalCodeComponent
  ],
  imports: [
    CommonModule,
    HouseKeepingRoutingModule
  ]
})
export class HouseKeepingModule { }
