import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BoothRoutingModule } from './booth-routing.module';
import { BoothComponent } from './Home/booth.component';
import { SharedComponentsModule } from '../shared-components/shared-components.module';


@NgModule({
  declarations: [
    BoothComponent
  ],
  imports: [
    CommonModule,
    BoothRoutingModule,
    SharedComponentsModule
  ]
})
export class BoothModule { }
