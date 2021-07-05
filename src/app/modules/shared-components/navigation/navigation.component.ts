import { Component, OnInit, Input } from '@angular/core';
import { HouseKeepingModuleMenu, AccountingModuleMenu } from '../Data/MenuList'
import { first } from 'rxjs/operators';

import { HouseKeepingService } from '../../house-keeping/house-keeping.service';
import { UserMenu } from '../../Models/commonModels';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {

  dataList:any;
  @Input() module = '';
  moduleList: any = [
    {
      id: "1",
      name: "accounting"
    },
    {
      id: "6",
      name: "booth"
    },
    {
      id: "3",
      name: "housekeeping"
    }
  ]
  menuList: UserMenu[] = []

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
    this.setMenuList();
    this.getUserInfo();
  }

  setMenuList = () => {
    this.houseKeepingService.getMenuList(+this.module).pipe(first()).subscribe((menu: UserMenu[]) => {
      this.menuList = menu;
    }, err => {
      console.log(err);
    })
    this.menuList = [];
  }

  getMenuListParentById = (id) => {
    let list = this.menuList;
    return list.filter((x) => x.MenuParentNo == id)
  }
  getMenuListParentByIdGetLength = (id) => {
    let list = this.menuList;
    let returnData = list.filter((x) => x.MenuParentNo == id);
    return returnData.length;
  }
  createRouteName = (nameString) => {
    let moduleName = this.moduleList.find((x) => x.id == this.module);
    let routeName = moduleName.name
    if (nameString) {
      let routeString = nameString.replace(/\s+/g, '-').toLowerCase();
      let newrouteString = routeString.toString().replace("user's","user")
      return `/${moduleName.name}/` + newrouteString;
    } else {
      return "";
    }
  }
  getUserInfo = () => {
    this.houseKeepingService.getUserInfo('GetUserDetails').pipe(first()).subscribe((x: any) => {
      this.dataList = x;
      console.log(this.dataList);
    }, err => {
      console.log(err)
    })
  }

}

