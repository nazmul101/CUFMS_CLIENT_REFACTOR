import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HomePageService } from 'src/app/services/home-page.service';

import {UserModule} from "../../../Models/Common.model"
import { HouseKeepingService } from '../../../modules/house-keeping/house-keeping.service';
import { UserMenu, UserInfo } from '../../../modules/Models/commonModels';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  dataList:UserModule[] = [];

  constructor(private homePageService: HomePageService, private spinner: NgxSpinnerService, private houseKeepingService :HouseKeepingService) { }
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

  getMenuListModule=(moduleId)=>{
    this.spinner.show();
    this.houseKeepingService.getMenuList(moduleId).pipe(first()).subscribe((menu: UserMenu[]) => {
      console.log('menu -->', menu)
      // this.menuList = menu;
    }, err => {
      console.log(err);
    })
  }

}
