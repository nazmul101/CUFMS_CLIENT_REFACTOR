import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HouseKeepingRoutingModule, routingComponents } from './house-keeping-routing.module';



@NgModule({
  declarations: [
    routingComponents
  ],
  imports: [
    CommonModule,
    HouseKeepingRoutingModule
  ]
})
export class HouseKeepingModule { }
