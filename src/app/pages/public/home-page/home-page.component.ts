import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HomePageService } from 'src/app/services/home-page.service';
import { Router } from '@angular/router'
import {UserModule} from "../../../Models/Common.model"
import { HouseKeepingService } from '../../../modules/house-keeping/house-keeping.service';
import { UserMenu, UserInfo } from '../../../modules/Models/commonModels';

//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../../actions/user.actions';
import * as UserSelectors from '../../../selector/user.selectors';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  dataList:UserModule[] = [];

  constructor(private router: Router, private homePageService: HomePageService, private spinner: NgxSpinnerService, private houseKeepingService :HouseKeepingService, private store: Store) { }
  ngOnInit(): void {
    this.getDataList();
  }

  getDataList = () => {
    this.spinner.show();
    this.homePageService.getDataList().pipe(first()).subscribe((x: UserModule[]) => {
      this.spinner.hide();
      this.dataList = x;
    }, err => {
      this.spinner.hide();
    })
  }

  getMenuListModule=(module)=>{
    this.spinner.show();
    this.houseKeepingService.getMenuList(module.ModuleNo).pipe(first()).subscribe((menu: UserMenu[]) => {
      this.spinner.hide();
      if(module.ModuleNo==1){
        this.router.navigate(['/accounting']);
      }else if(module.ModuleNo==2){
        this.router.navigate(['/booth']);
      }else if(module.ModuleNo==3){
        this.router.navigate(['/housekeeping']);
      }
      this.store.dispatch(new UserActions.LoadMenuListsSuccess({data : menu}))
    }, err => {
      this.spinner.hide();
    })
  }

}
