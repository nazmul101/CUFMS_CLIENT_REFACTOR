import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Store } from '@ngrx/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Observable, shareReplay } from 'rxjs';
import { first } from 'rxjs/operators';

import * as UserActions from '../actions/user.actions';
import { IProcessStartDateModel, UserModule } from '../Models/Common.model';
import { UserMenu } from '../modules/Models/commonModels';
import { HouseKeepingService } from '../modules/house-keeping/house-keeping.service';
import { menuRouteName } from '../modules/shared-components/navigation/menu-route';
import { DayStartProcessComponent } from '../pages/public/day-start-process/day-start-process.component';
import { DayStartProcessService } from './day-start-process.service';
import { HomePageService } from './home-page.service';

/**
 * Opens a module the way the home page always did: day-start check (process start popup when
 * needed), the module's menu, then the module home or a given screen of that module.
 * Shared by the home page module cards and the header module switcher.
 */
@Injectable({ providedIn: 'root' })
export class ModuleSwitchService {
  private modules$: Observable<UserModule[]> | null = null;

  constructor(
    private router: Router,
    private store: Store,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private modalService: NgbModal,
    private dayStartService: DayStartProcessService,
    private houseKeepingService: HouseKeepingService,
    private homePageService: HomePageService
  ) {}

  /** Modules this user may open (SystemControl/Module/GetUserModules), fetched once per page load. */
  userModules(): Observable<UserModule[]> {
    if (!this.modules$) {
      this.modules$ = this.homePageService.getDataList().pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }
    return this.modules$;
  }

  open(module: UserModule | any, target?: string): void {
    this.spinner.show();
    this.dayStartService.CheckProcessStartDate(module.ModuleNo).pipe(first()).subscribe(
      (data) => {
        if (data.Success) {
          this.loadMenuAndGo(module, target);
        } else if (!data.Success && !data.OpenPopup) {
          this.toaster.error(data.Message);
          this.spinner.hide();
        } else if (!data.Success && data.OpenPopup) {
          this.spinner.hide();
          this.openProcessStartPopup(data, module, target);
        } else {
          this.loadMenuAndGo(module, target);
        }
      },
      () => this.spinner.hide()
    );
  }

  private openProcessStartPopup(data: IProcessStartDateModel, module: any, target?: string): void {
    const modalRef = this.modalService.open(DayStartProcessComponent, { size: 'lg', backdrop: 'static', keyboard: false });
    (<DayStartProcessComponent>modalRef.componentInstance).itemOb = data;
    modalRef.result
      .then((result) => {
        if (result) {
          this.loadMenuAndGo(module, target);
        }
      })
      .catch((result) => {
        console.log(result);
      });
  }

  private loadMenuAndGo(module: any, target?: string): void {
    this.houseKeepingService.getMenuList(module.ModuleNo).pipe(first()).subscribe(
      (menu: UserMenu[]) => {
        this.spinner.hide();
        // a screen opens only when it is in this user's menu, else the module home
        if (target && !menu?.some((m) => menuRouteName(module.ModuleNo, m.MenuName) === target)) {
          target = undefined;
        }
        if (target) {
          this.router.navigate([target]);
        } else if (module.ModuleNo == 1) {
          this.router.navigate(['/accounting']);
        } else if (module.ModuleNo == 3) {
          this.router.navigate(['/booth']);
        } else if (module.ModuleNo == 2) {
          this.router.navigate(['/housekeeping']);
        } else if (module.ModuleNo == 4) {
          this.router.navigate(['/hr']);
        }
        this.store.dispatch(new UserActions.LoadMenuListsSuccess({ data: menu }));
        this.store.dispatch(new UserActions.LoadModuleNo({ data: module.ModuleNo }));
      },
      () => this.spinner.hide()
    );
  }
}
