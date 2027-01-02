import { Component, OnInit, OnDestroy, AfterViewChecked, Input, ChangeDetectionStrategy, ElementRef, HostListener, ViewChild } from '@angular/core';
import { first, takeUntil, filter } from 'rxjs/operators';

import { HouseKeepingService } from '../../house-keeping/house-keeping.service';
import { ApplicationCommonService } from '../../../services/application-common.service';
import { UserMenu, UserInfo } from '../../Models/commonModels';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../../actions/user.actions';
import * as UserSelectors from '../../../selector/user.selectors';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { Subject } from 'rxjs';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { ShellStateService } from 'src/app/services/shell-state.service';
import { RecentScreensService } from 'src/app/services/recent-screens.service';
import { MENU_MODULES, menuRouteName, overviewRoute } from './menu-route';
import { ModuleSwitchService } from 'src/app/services/module-switch.service';
import { UserModule } from 'src/app/Models/Common.model';
import { FavouritesService } from 'src/app/services/favourites.service';
import { ToastrService } from 'ngx-toastr';

/** One entry of the header search (Ctrl K): a menu item that opens a screen. */
interface MenuSearchHit {
  name: string;
  path: string;
  route: string;
}

/**
 * App shell for the module pages: header (logo, menu search, process date, branch, user /
 * Logout) and the dark left menu.
 *
 * The menu is the same data as before: SystemControl/Menu/GetUserMenuList?module=<module>,
 * the same parent/child filter (getMenuListParentById, keeps the API order), the same three
 * levels and the same routes (createRouteName, unchanged). Only the presentation changed:
 * the old horizontal top bar became a left sidebar.
 */
@Component({
    selector: 'app-navigation',
    templateUrl: './navigation.component.html',
    styleUrls: ['./navigation.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NavigationComponent implements OnInit, OnDestroy, AfterViewChecked {
  private destroy$: Subject<void> = new Subject<void>();
  commonData: IApplicationCommonModel;
  dataList: UserInfo;
  today: any;
  @Input() module = '';
  moduleList: any = MENU_MODULES;
  menuList: UserMenu[] = [];

  // ---- shell UI state (presentation only) ----
  /** MenuNo of the expanded level-1 / level-2 groups. */
  openMenus = new Set<any>();
  /** MenuNo of the current page's item and its parents. */
  activeMenus = new Set<any>();
  userMenuOpen = false;
  /** Header module switcher: the user's modules (same API as the home page cards). */
  modules: UserModule[] = [];
  moduleMenuOpen = false;
  /** Favourite screens of this module (menu numbers, in order) and the menu items they point to. */
  favouriteNos: number[] = [];
  favouriteItems: UserMenu[] = [];
  searchText = '';
  searchOpen = false;
  searchIndex = 0;
  searchHits: MenuSearchHit[] = [];
  private scrollRestored = false;
  @ViewChild('searchInput') searchInput: ElementRef<HTMLInputElement>;
  @ViewChild('sidebar') sidebar: ElementRef<HTMLElement>;

  constructor(
    private houseKeepingService: HouseKeepingService,
    private applicationCommonService: ApplicationCommonService,
    private authenticationService: AuthenticationService,
    private router: Router,
    private store: Store,
    public shell: ShellStateService,
    private recentScreens: RecentScreensService,
    private elementRef: ElementRef<HTMLElement>,
    private moduleSwitch: ModuleSwitchService,
    private favouritesService: FavouritesService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.store
      .pipe(select(UserSelectors.getCommonData))
      .subscribe((cData: IApplicationCommonModel) => {
        if (cData) {
          this.commonData = cData;
        } else {
          this.setCommonData();
        }
      });

    this.store
      .pipe(select(UserSelectors.getUserInfo))
      .subscribe((userInfo: UserInfo) => {
        if (userInfo) {
          this.dataList = userInfo;
        } else {
          this.getUserInfo();
        }
      });
    this.store
      .pipe(select(UserSelectors.getMenuList))
      .subscribe((menuList: UserMenu[]) => {
        if (menuList.length > 0) {
          console.log("MenueList===>",menuList);
          this.menuList = menuList;
          this.openActiveBranch();
          this.refreshFavouriteItems();
        } else {
          this.setMenuList();
        }
      });
    this.store.dispatch(new UserActions.LoadMenuLists({ data: this.module }));

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe(() => this.openActiveBranch());

    this.moduleSwitch
      .userModules()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (list) => (this.modules = list ?? []),
        () => (this.modules = [])
      );

    if (this.module) {
      this.favouritesService
        .favourites(this.module)
        .pipe(takeUntil(this.destroy$))
        .subscribe((nos) => {
          this.favouriteNos = nos;
          this.refreshFavouriteItems();
        });
    }
  }

  // ------------------------------------------------------------------
  // Favourites (up to 7 screens per module, saved in the database)
  // ------------------------------------------------------------------

  isFavourite(menu: UserMenu): boolean {
    return this.favouriteNos.includes(Number(menu.MenuNo));
  }

  toggleFavourite(menu: UserMenu, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const save = this.favouritesService.toggle(this.module, Number(menu.MenuNo));
    if (!save) {
      this.toastr.warning(`You can keep up to ${FavouritesService.MAX} favourites in a module. Remove one first.`);
      return;
    }
    save.pipe(first()).subscribe({
      error: () => this.toastr.error('The favourite could not be saved.'),
    });
  }

  /** Favourites that are screens of the current menu (a screen taken away from the user drops out). */
  private refreshFavouriteItems(): void {
    const byNo = new Map<number, UserMenu>();
    for (const m of this.menuList) byNo.set(Number(m.MenuNo), m);
    this.favouriteItems = this.favouriteNos
      .map((no) => byNo.get(no))
      .filter((m): m is UserMenu => !!m && this.getMenuListParentByIdGetLength(m.MenuNo) === 0);
  }

  /** Name of the module on screen, from the user's module list (falls back to the fixed names). */
  get currentModuleName(): string {
    const m = this.modules.find((x) => x.ModuleNo == (this.module as any));
    if (m) return String(m.ModuleName);
    return this.module == '2' ? 'House Keeping' : this.module == '3' ? 'Booth' : this.module == '4' ? 'Human Resource' : 'Accounts Service';
  }

  toggleModuleMenu(): void {
    this.moduleMenuOpen = !this.moduleMenuOpen;
    if (this.moduleMenuOpen) this.userMenuOpen = false;
  }

  /** Same steps as a module card on the home page (day-start check, menu, module home). */
  switchModule(m: UserModule): void {
    this.moduleMenuOpen = false;
    if (m.ModuleNo == (this.module as any)) return;
    this.shell.carriedOpenMenus = null;
    this.moduleSwitch.open(m);
  }

  ngAfterViewChecked(): void {
    // Each page builds a new menu; put the menu back where the user had scrolled it.
    if (!this.scrollRestored && this.sidebar && this.menuList.length > 0) {
      this.scrollRestored = true;
      this.sidebar.nativeElement.scrollTop = this.shell.sidebarScrollTop;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeBackendToken(): void {
    this.shell.clearMenuCache();
    this.favouritesService.clear();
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
    this.authenticationService.RemoveBackendToken().subscribe((x: any) => {});
  }

  setMenuList = () => {
    this.houseKeepingService
      .getMenuList(+this.module)
      .pipe(first())
      .subscribe(
        (menu: UserMenu[]) => {
          new UserActions.LoadMenuListsSuccess({ data: menu });
          this.menuList = menu;
          this.shell.cacheMenu(this.module, menu);
          this.openActiveBranch();
          this.refreshFavouriteItems();
          //console.log('from menu',this.menuList);

        },
        (err) => {
          console.log(err);
        }
      );
    // Show the last menu of this module (same login) until the request above answers.
    this.menuList = this.shell.cachedMenu<UserMenu>(this.module);
    this.openActiveBranch();
    this.refreshFavouriteItems();
  };

  getMenuListParentById = (id) => {
    let list = this.menuList;
    return list.filter((x) => x.MenuParentNo == id);
  };
  getMenuListParentByIdGetLength = (id) => {
    let list = this.menuList;
    let returnData = list.filter((x) => x.MenuParentNo == id);
    return returnData.length;
  };
  createRouteName = (nameString) => menuRouteName(this.module, nameString);
  getUserInfo = () => {
    this.houseKeepingService
      .getUserInfo('GetUserDetails')
      .pipe(first())
      .subscribe(
        (x: UserInfo) => {
          this.dataList = x;
          this.store.dispatch(new UserActions.LoadUsers());
        },
        (err) => {
          console.log(err);
        }
      );
  };
  setCommonData = () => {
    this.applicationCommonService
      .getApplicationCommonData()
      .pipe(first())
      .subscribe(
        (x: IApplicationCommonModel) => {
          this.commonData = x;
          this.store.dispatch(new UserActions.LoadCommonData());
        },
        (err) => {
          console.log(err);
        }
      );
  };

  // ------------------------------------------------------------------
  // Sidebar (presentation only)
  // ------------------------------------------------------------------

  hasChildren(menu: UserMenu): boolean {
    return this.getMenuListParentByIdGetLength(menu.MenuNo) > 0;
  }

  isOpen(menu: UserMenu): boolean {
    return this.openMenus.has(menu.MenuNo);
  }

  /**
   * Level-1 group: the click opens / closes the group as before and also opens the group's
   * overview page with all its screens (Special Function: its own page; others: menu overview).
   */
  onTopGroupClick(menu: UserMenu): void {
    const opening = !this.openMenus.has(menu.MenuNo) || this.shell.collapsed();
    const route = overviewRoute(this.module, menu.MenuName);
    const onOverview = !!route && route === this.currentPath();
    // An open group whose overview is not on screen: show the overview and keep the group open.
    // Only a click while its overview is already showing closes the group.
    if (opening || onOverview || !route) this.toggleMenu(menu);
    if (!opening && (onOverview || !route)) return; // closing a group stays on the current page
    if (route && !onOverview) {
      this.shell.carriedOpenMenus = [...this.openMenus];
      this.router.navigateByUrl(route);
    }
  }

  /** A menu item with sub-items opens / closes its group; items without sub-items are links. */
  toggleMenu(menu: UserMenu): void {
    if (this.shell.collapsed()) {
      // Clicking an icon of the narrow rail opens the full menu at that group.
      this.shell.setCollapsed(false);
      this.openMenus.add(menu.MenuNo);
      return;
    }
    if (this.openMenus.has(menu.MenuNo)) {
      this.openMenus.delete(menu.MenuNo);
    } else {
      this.openMenus.add(menu.MenuNo);
    }
  }

  /** True when the current page is this item or one of its sub-items. */
  isActiveBranch(menu: UserMenu): boolean {
    return this.activeMenus.has(menu.MenuNo);
  }

  onSidebarScroll(event: Event): void {
    this.shell.sidebarScrollTop = (event.target as HTMLElement).scrollTop;
  }

  /** Icon for a level-1 group (design: Sidebar.dc.html); unknown names get a generic icon. */
  iconFor(name: any): string {
    const key = String(name ?? '').trim().toLowerCase();
    if (key === 'hr home' || key === 'staff') return 'person';
    if (key === 'payroll') return 'cash';
    if (key.includes('report')) return 'reports';
    if (key.includes('maintenance')) return 'person';
    if (key.includes('transaction')) return 'cash';
    if (key.includes('accounting')) return 'ledger';
    if (key.includes('special')) return 'star';
    if (key.includes('database')) return 'database';
    if (key.includes('process') || key.includes('control') || key.includes('setup')) return 'gear';
    return 'folder';
  }

  initials(name: any): string {
    const parts = String(name ?? '').trim().split(/\s+/).filter((p) => p.length > 0);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  private currentPath(): string {
    return decodeURIComponent(this.router.url.split(/[?#;]/)[0]);
  }

  /** Mark the items that lead to the current page and expand their groups. */
  private openActiveBranch(): void {
    const current = this.currentPath();
    const byNo = new Map<any, UserMenu>();
    for (const m of this.menuList) byNo.set(m.MenuNo, m);
    const active = new Set<any>();
    for (const m of this.menuList) {
      // a level-1 group is also active on its overview page
      const isOverview = !m.MenuParentNo && overviewRoute(this.module, m.MenuName) === current;
      if (this.createRouteName(m.MenuName) === current || isOverview) {
        if (this.getMenuListParentByIdGetLength(m.MenuNo) === 0) this.recentScreens.record(String(m.MenuName), current);
        let item: UserMenu | undefined = m;
        let depth = 0;
        while (item && depth++ < 10) {
          active.add(item.MenuNo);
          item = item.MenuParentNo ? byNo.get(item.MenuParentNo) : undefined;
        }
      }
    }
    this.activeMenus = active;
    if (this.shell.carriedOpenMenus) {
      for (const no of this.shell.carriedOpenMenus) this.openMenus.add(no);
      this.shell.carriedOpenMenus = null;
    }
    for (const no of active) {
      if (this.getMenuListParentByIdGetLength(no) > 0) this.openMenus.add(no);
    }
  }

  // ------------------------------------------------------------------
  // Header search (Ctrl K): filters the same menu items and opens their route.
  // ------------------------------------------------------------------

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
      this.searchInput?.nativeElement.select();
      this.updateSearch();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node;
    const host = this.elementRef.nativeElement;
    const userBox = host.querySelector('.cu-user');
    if (this.userMenuOpen && userBox && !userBox.contains(target)) {
      this.userMenuOpen = false;
    }
    const moduleBox = host.querySelector('.cu-modsw');
    if (this.moduleMenuOpen && moduleBox && !moduleBox.contains(target)) {
      this.moduleMenuOpen = false;
    }
    const searchBox = host.querySelector('.cu-search');
    if (this.searchOpen && searchBox && !searchBox.contains(target)) {
      this.searchOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  updateSearch(): void {
    const q = this.searchText.trim().toLowerCase();
    this.searchIndex = 0;
    if (!q) {
      this.searchHits = [];
      this.searchOpen = false;
      return;
    }
    const hits: MenuSearchHit[] = [];
    for (const top of this.getMenuListParentById(0)) {
      this.collectHits(top, [], q, hits);
    }
    this.searchHits = hits.slice(0, 12);
    this.searchOpen = true;
  }

  private collectHits(menu: UserMenu, trail: string[], q: string, hits: MenuSearchHit[]): void {
    const name = String(menu.MenuName ?? '');
    const children = this.getMenuListParentById(menu.MenuNo);
    if (children.length === 0) {
      if (name.toLowerCase().includes(q)) {
        hits.push({ name, path: trail.join(' › '), route: this.createRouteName(menu.MenuName) });
      }
      return;
    }
    for (const child of children) {
      this.collectHits(child, [...trail, name], q, hits);
    }
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.searchHits.length) this.searchIndex = (this.searchIndex + 1) % this.searchHits.length;
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.searchHits.length) this.searchIndex = (this.searchIndex - 1 + this.searchHits.length) % this.searchHits.length;
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const hit = this.searchHits[this.searchIndex];
      if (hit) this.openHit(hit);
    } else if (event.key === 'Escape') {
      this.searchText = '';
      this.searchHits = [];
      this.searchOpen = false;
      this.searchInput?.nativeElement.blur();
    }
  }

  openHit(hit: MenuSearchHit): void {
    this.searchText = '';
    this.searchHits = [];
    this.searchOpen = false;
    this.searchInput?.nativeElement.blur();
    this.router.navigate([hit.route]);
  }
}
