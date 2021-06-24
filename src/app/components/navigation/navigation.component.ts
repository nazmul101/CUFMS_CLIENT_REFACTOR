import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from 'src/app/modules/house-keeping/house-keeping.service';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {
  dataList:any;

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
    this.getUserInfo();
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
