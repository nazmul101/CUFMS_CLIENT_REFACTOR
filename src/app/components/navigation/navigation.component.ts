import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UserInfo, MenuList, IApplicationCommonModel } from '../../Models/Common.model';
import { Router } from '@angular/router';
//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../actions/user.actions';
import * as UserSelectors from '../../selector/user.selectors';
import { Subject } from 'rxjs';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
    selector: 'app-navigation',
    templateUrl: './navigation.component.html',
    styleUrls: ['./navigation.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NavigationComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  UserData: UserInfo;
  menuList : MenuList[];
  commonData : IApplicationCommonModel;
  constructor(
    private store: Store,
    private authenticationService:AuthenticationService,
    private router: Router
    ) {}

  ngOnInit(): void {
    this.store.dispatch(new UserActions.LoadCommonData());
    this.store.dispatch(new UserActions.LoadUsers());
    this.store.pipe(select(UserSelectors.getUserInfo)).subscribe((userInfo: UserInfo)=>{
      this.UserData = userInfo
    })
    this.store.pipe(select(UserSelectors.getCommonData)).subscribe((cData: IApplicationCommonModel)=>{
      console.log("CoomonData->>",cData)
      this.commonData = cData;
    })
  }

  removeBackendToken():void{
    const url = localStorage.getItem("pageUrl");
    
    const addingUrl = url.substring(url.indexOf("?") + 1);
    const params = addingUrl
    .split('&')
    .map(param => param.split('='))
    .reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as { [key: string]: string });


    this.router.navigate(['/sign-in'], { queryParams: params });
  
    this.authenticationService.RemoveBackendToken().subscribe((x: any)=>{});
    
  }

}
