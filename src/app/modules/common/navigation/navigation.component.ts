import { Component, OnInit, Input } from '@angular/core';
import { HouseKeepingModuleMenu, AccountingModuleMenu } from '../Data/MenuList'

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {
  @Input() module = '';
  menuList: any = []

  constructor() { }

  ngOnInit(): void {
    this.setMenuList();
  }

  setMenuList=()=>{
    if(this.module=="housekeeping"){
      this.menuList = HouseKeepingModuleMenu;
    }else if(this.module=="accounting"){
      this.menuList = AccountingModuleMenu;
    }
  }

}
