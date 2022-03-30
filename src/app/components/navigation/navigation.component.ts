import { Component, OnInit } from '@angular/core';
import { UserInfo, MenuList } from '../../Models/Common.model';
import {IApplicationCommonModel} from '../../Models/Common.model';
import {ApplicationCommonService} from '../../services/application-common.service'

//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../actions/user.actions';
import * as UserSelectors from '../../selector/user.selectors';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css'],
})
export class NavigationComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  UserData: UserInfo;
  menuList : MenuList[];
  commonData : IApplicationCommonModel;
  constructor(
    private store: Store,
    private ApplicationCommonService: ApplicationCommonService
    ) {}

  ngOnInit(): void {
    this.store.dispatch(new UserActions.LoadCommonData());
    this.store.dispatch(new UserActions.LoadUsers());
    this.store.pipe(select(UserSelectors.getUserInfo)).subscribe((userInfo: UserInfo)=>{
      this.UserData = userInfo
    })
    this.store.pipe(select(UserSelectors.getCommonData)).subscribe((cData: IApplicationCommonModel)=>{
      this.commonData = cData;
    })
  }

}
