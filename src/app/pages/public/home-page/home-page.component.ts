import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { HomePageService } from 'src/app/services/home-page.service';
import { Router } from '@angular/router'
import {IProcessStartDateModel, UserModule} from "../../../Models/Common.model"
import { HouseKeepingService } from '../../../modules/house-keeping/house-keeping.service';
import { UserMenu, UserInfo } from '../../../modules/Models/commonModels';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

//ngrx
import { Store, select } from '@ngrx/store';
import * as UserActions from '../../../actions/user.actions';
import * as UserSelectors from '../../../selector/user.selectors';
import { Subject } from 'rxjs';
import { DayStartProcessComponent } from '../day-start-process/day-start-process.component';
import { DayStartProcessService } from 'src/app/services/day-start-process.service';
import { IApplicationCommonModel } from '../../../Models/Common.model';
import { RecentScreen, RecentScreensService } from '../../../services/recent-screens.service';

/** A quick action: opens an existing screen of the Accounts Service module (routes from the menu). */
export interface QuickAction {
  name: string;
  bn: string;
  route: string;
  icon: 'cash' | 'person' | 'ledger' | 'reports' | 'gear';
}

/** Module numbers used by the existing module pages (same mapping as getMenuListModule). */
const MODULE_BY_PREFIX: { [prefix: string]: number } = { accounting: 1, housekeeping: 2, booth: 3 };

@Component({
    selector: 'app-home-page',
    templateUrl: './home-page.component.html',
    styleUrls: ['./home-page.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HomePageComponent implements OnInit,OnDestroy {
  dataList:UserModule[] = [];
  userInfo: UserInfo;
  commonData: IApplicationCommonModel;
  terminalNo = '';
  recent: RecentScreen[] = [];
  greeting = '';
  todayBangla = '';

  readonly quickActions: QuickAction[] = [
    { name: 'Cash Deposit', bn: 'নগদ জমা', route: '/accounting/cash-deposit', icon: 'cash' },
    { name: 'Withdrawal', bn: 'উত্তোলন', route: '/accounting/withdrawal', icon: 'cash' },
    { name: 'Open Member', bn: 'নতুন সদস্য', route: '/accounting/open-member-information', icon: 'person' },
    { name: 'Loan Disbursement', bn: 'ঋণ বিতরণ', route: '/accounting/loan-disbursement', icon: 'ledger' },
    { name: 'General Journal', bn: 'জার্নাল', route: '/accounting/general-journal-transactions', icon: 'ledger' },
    { name: 'Member Statement', bn: 'সদস্য বিবরণী', route: '/accounting/member-statement', icon: 'reports' },
    { name: 'Cash Book Report', bn: 'ক্যাশ বুক', route: '/accounting/cash-book-report', icon: 'reports' },
    { name: 'Day End Process', bn: 'দিন সমাপ্তি', route: '/accounting/day-end-process', icon: 'gear' },
  ];
  /** Before-day-end list: links to the existing screens only (no data is read for it). */
  readonly dayEndChecklist = [
    { title: 'Daily cash book report', text: 'Make sure your cash in hand is correct', route: '/accounting/cash-book-report' },
    { title: 'Final account report', text: 'Asset, liability, income and expense totals are correct', route: '/accounting/final-accounts-reports' },
    { title: 'All other users logged out', text: 'Day end needs single-user mode', route: '/accounting/day-end-process' },
  ];
  private destroy$: Subject<void> = new Subject<void>();

  constructor(private router: Router,
    private homePageService: HomePageService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private houseKeepingService :HouseKeepingService,
    private dayStartService: DayStartProcessService,
    private modalService: NgbModal,
    private store: Store,
    private recentScreens: RecentScreensService) {

     }
  ngOnInit(): void {
    this.getDataList();
    this.recent = this.recentScreens.list();
    this.store.pipe(select(UserSelectors.getUserInfo), takeUntil(this.destroy$)).subscribe((u: UserInfo) => (this.userInfo = u));
    this.store.pipe(select(UserSelectors.getCommonData), takeUntil(this.destroy$)).subscribe((c: IApplicationCommonModel) => (this.commonData = c));
    const url = localStorage.getItem('pageUrl') ?? '';
    this.terminalNo = new URLSearchParams(url.substring(url.indexOf('?') + 1)).get('ab') ?? '';
    const now = new Date();
    const hr = now.getHours();
    this.greeting = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    try {
      this.todayBangla = 'আজ ' + new Intl.DateTimeFormat('bn-BD', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    } catch {
      this.todayBangla = '';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getDataList = () => {
    this.spinner.show();
    this.homePageService.getDataList().pipe(first()).subscribe((x: UserModule[]) => {
      this.spinner.hide();
      this.dataList = x;
    }, err => {
      this.spinner.hide();
    })

    this.homePageService.getUserStatus().pipe(first()).subscribe((x: UserInfo) => {
      if(x.ResetPassword){
        this.router.navigate(['change-password']);
      }
    })
  
  }

  /** Same day-start check and navigation as a module card; 'target' (optional) is the screen to open instead of the module home. */
  checkProcessStartDate(module, target?: string){
    this.spinner.show();
    this.dayStartService.CheckProcessStartDate(module.ModuleNo).pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if(data.Success){
        this.getMenuListModule(module, target);
      }
      else if(!data.Success && !data.OpenPopup){
        this.toaster.error(data.Message);
        this.spinner.hide();
      }
      else if(!data.Success && data.OpenPopup){
        //open process start popup
        this.spinner.hide();
        this.openProcessStartPopup(data,module,target);
      }
      else{
        this.getMenuListModule(module, target);
      }

     
    });
  }

openProcessStartPopup(data:IProcessStartDateModel,module:any,target?: string){
  const modalRef = this.modalService.open(DayStartProcessComponent,
    { size: 'lg', backdrop: 'static', keyboard: false });
    (<DayStartProcessComponent>modalRef.componentInstance).itemOb = data;
    modalRef.result.then((result) =>{
      if(result){
        this.getMenuListModule(module, target);
      }
    }).catch((result) =>{
      console.log(result);
    });
}

  getMenuListModule=(module, target?: string)=>{
    this.houseKeepingService.getMenuList(module.ModuleNo).pipe(first()).subscribe((menu: UserMenu[]) => {
      this.spinner.hide();
      if(target){
        this.router.navigate([target]);
      }else if(module.ModuleNo==1){
        this.router.navigate(['/accounting']);
      }else if(module.ModuleNo==3){
        this.router.navigate(['/booth']);
      }else if(module.ModuleNo==2){
        this.router.navigate(['/housekeeping']);
      }
      this.store.dispatch(new UserActions.LoadMenuListsSuccess({data : menu}))
      this.store.dispatch(new UserActions.LoadModuleNo({data : module.ModuleNo}))
    }, err => {
      this.spinner.hide();
    })
  }

  /** Opens a screen through the module's normal entry (day-start check, menu load) and then goes straight to the screen. */
  openScreen(route: string): void {
    const moduleNo = MODULE_BY_PREFIX[route.split('/')[1]];
    const module = this.dataList.find((m) => m.ModuleNo == moduleNo);
    if (!module) return; // the user has no access to that module
    this.checkProcessStartDate(module, route);
  }

  hasModule(no: number): boolean {
    return this.dataList.some((m) => m.ModuleNo == no);
  }

  formatTime(ms: number): string {
    const d = new Date(ms);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  initialModuleIcon(no: any): string {
    return no == 1 ? 'cash' : no == 3 ? 'person' : 'star';
  }
}
