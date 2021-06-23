import { Component, OnInit, Input } from '@angular/core';
import { HouseKeepingModuleMenu, AccountingModuleMenu } from '../Data/MenuList'
import { first } from 'rxjs/operators';

import { HouseKeepingService } from '../../house-keeping/house-keeping.service'

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {
  @Input() module = '';
  menuList: any = []

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
    this.setMenuList();
  }

  setMenuList = () => {
    this.houseKeepingService.getMenuList(+this.module).pipe(first()).subscribe((menu: any) => {
      this.menuList = menu;
      console.log(menu);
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
    console.log(returnData.length);
    return returnData.length;
  }
  createRouteName = (nameString) => {
    if (nameString) {
      return nameString.replace(/\s+/g, '-').toLowerCase();
    } else {
      return "";
    }
  }
}

