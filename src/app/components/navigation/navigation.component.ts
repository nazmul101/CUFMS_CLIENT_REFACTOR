import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from 'src/app/modules/house-keeping/house-keeping.service';
import { UserInfo } from '../../Models/Common.model';

//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../actions/user.actions';
import * as UserSelectors from '../../selector/user.selectors';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css'],
})
export class NavigationComponent implements OnInit {
  UserData: UserInfo;

  constructor(private houseKeepingService: HouseKeepingService, private store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(new UserActions.LoadUsers());
    this.store.pipe(select(UserSelectors.getUserInfo)).subscribe((userInfo: UserInfo)=>{
      this.UserData = userInfo
    })
  }
}
