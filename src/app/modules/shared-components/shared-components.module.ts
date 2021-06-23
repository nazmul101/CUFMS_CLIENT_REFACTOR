import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MainWrapperComponent } from '../shared-components/main-wrapper/main-wrapper.component';
import { NavigationComponent } from '../shared-components/navigation/navigation.component'
import { FooterComponent } from '../shared-components/footer/footer.component';



@NgModule({
  declarations: [
    MainWrapperComponent,
    NavigationComponent,
    FooterComponent
  ],
  imports: [
    CommonModule
  ],
  exports:[
    MainWrapperComponent,
    NavigationComponent,
    FooterComponent
  ]
})
export class SharedComponentsModule { }
