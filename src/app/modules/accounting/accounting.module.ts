import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedComponentsModule } from '../shared-components/shared-components.module'

import { AccountingRoutingModule } from './accounting-routing.module';
import { AccountingComponent } from './Home/accounting.component';


@NgModule({
  declarations: [
    AccountingComponent,

  ],
  imports: [
    CommonModule,
    AccountingRoutingModule,
    SharedComponentsModule
  ]
})
export class AccountingModule { }
