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

  constructor( private houseKeepingService : HouseKeepingService) { }

  ngOnInit(): void {
    this.setMenuList();
  }

  setMenuList=()=>{
    this.houseKeepingService.getMenuList().pipe(first()).subscribe((menu: any) => {
      let moduleId = +this.module;
      let menuList = menu.filter((x)=> x.ModuleNo == moduleId);
     console.log(menuList);
    }, err => {
      console.log(err);
    })
    this.menuList = [];
  }

}

