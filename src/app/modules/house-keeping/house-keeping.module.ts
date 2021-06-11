import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HouseKeepingRoutingModule, routingComponents } from './house-keeping-routing.module';
import { ProfessionalCodeComponent } from './professional-code/professional-code.component';



@NgModule({
  declarations: [
    routingComponents,
    ProfessionalCodeComponent,
  ],
  imports: [
    CommonModule,
    HouseKeepingRoutingModule,
    FormsModule,
  ]
})
export class HouseKeepingModule { }
