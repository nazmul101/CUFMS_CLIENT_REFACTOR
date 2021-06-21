import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { HouseKeepingRoutingModule, routingComponents } from './house-keeping-routing.module';
import { ProfessionalCodeComponent } from './professional-code/professional-code.component';
import { NationalityCodeComponent } from './nationality-code/nationality-code.component';
import { AccountStatusComponent } from './account-status/account-status.component';
import { TransactionTypeComponent } from './transaction-type/transaction-type.component';



@NgModule({
  declarations: [
    routingComponents,
    ProfessionalCodeComponent,
    NationalityCodeComponent,
    AccountStatusComponent,
    TransactionTypeComponent,
  ],
  imports: [
    CommonModule,
    HouseKeepingRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class HouseKeepingModule { }
