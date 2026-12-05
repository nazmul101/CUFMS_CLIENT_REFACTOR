import { Component, OnInit, ChangeDetectionStrategy, ElementRef, HostListener } from '@angular/core';
import { UserInfo, MenuList, IApplicationCommonModel } from '../../Models/Common.model';
import { Router } from '@angular/router';
//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../actions/user.actions';
import * as UserSelectors from '../../selector/user.selectors';
import { Subject } from 'rxjs';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { ShellStateService } from 'src/app/services/shell-state.service';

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
  userMenuOpen = false;
  constructor(
    private store: Store,
    private authenticationService:AuthenticationService,
    private router: Router,
    private shell: ShellStateService,
    private elementRef: ElementRef<HTMLElement>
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
    this.shell.clearMenuCache();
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

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const userBox = this.elementRef.nativeElement.querySelector('.cu-user');
    if (this.userMenuOpen && userBox && !userBox.contains(event.target as Node)) {
      this.userMenuOpen = false;
    }
  }

  initials(name: any): string {
    const parts = String(name ?? '').trim().split(/\s+/).filter((p) => p.length > 0);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
}
