import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { DayEndProcessService } from 'src/app/services/day-end-process.service';
import { IDayEndProcessInputHelp } from '../../models/day-end-process.model';
import { Router } from '@angular/router';
import {
  ApiResponse,
  WrongAccountModel,
} from 'src/app/interfaces/api-response';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-day-end-process',
    templateUrl: './day-end-process.component.html',
    styleUrls: ['./day-end-process.component.css', '../_process.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class DayEndProcessComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  dayEndProcessForm: UntypedFormGroup;
  showdiv: boolean = false;
  url:string = '';
  public dayEndProcessInputHelp = new IDayEndProcessInputHelp();
  public showModal: boolean = false;
  public setModalinfo: boolean = false;
  public wrongAccountNo: WrongAccountModel[];
  @ViewChild('myModalContent') myModalContent: any;

  constructor(
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private pService: DayEndProcessService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.showModal = false;
    this.wrongAccountNo = [];
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.dayEndProcessForm = new UntypedFormGroup({
      ProcessDate: new UntypedFormControl('', [Validators.required]),
      EndOfDay: new UntypedFormControl('', [Validators.required]),
      BegYear: new UntypedFormControl(''),
      EndYear: new UntypedFormControl(''),
    });
  }
 
  private getInputHelp(): void {
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.dayEndProcessInputHelp = data;
        this.dayEndProcessForm.controls['ProcessDate'].setValue(
          data.ProcessDate
        );
        this.dayEndProcessForm.controls['BegYear'].setValue(data.BegYear);
        this.dayEndProcessForm.controls['EndYear'].setValue(data.EndYear);
      });
  }

  // modal condtion apply
  setModal() {
    this.setModalinfo = true;
    this.modalService.dismissAll(); // Close the modal
    this.executeRestOfCode(); // Execute rest of the code
  }


  // change to execute after done button clicked!
  onSubmit(): void {
    if (this.dayEndProcessForm.invalid) {
      window.alert('Please fill all the required fields!');
      return;
    }
    this.openModal();
    if (this.setModalinfo) {
      this.executeRestOfCode();

    }
  }
  
  executeRestOfCode() {
    this.spinner.show();
    
    var fValue = this.dayEndProcessForm.value;
    this.pService
      .Submit(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: ApiResponse) => {
        this.spinner.hide();
        if (data.Success) {
          alert(data.Message);
          this.pService.ClearSMSDetails().subscribe(data => {
            console.log('from dayend',data);
          });
          const fullUrl = localStorage.getItem('pageUrl');
          let abValue: string | null = null;
          if(fullUrl){
            try{
              const parsedUrl = new URL(fullUrl, window.location.origin);
              abValue = parsedUrl.searchParams.get('ab');
            }catch(e){
              console.error('url parsing error', e);
            }
          }
  
          if (abValue !== null) {
            this.router.navigate(['/sign-in'], { queryParams: { ab: abValue } });
          } else {
            this.router.navigate(['/sign-in']);
          }
  
        } else if (
          data.WrongAccount != null &&
          data.WrongAccount.length > 0
        ) {
          this.showModal = true;
          this.wrongAccountNo = data.WrongAccount;
        } else {
          alert(data.Message);
        }
      });
  }

  openModal() {
    this.modalService.open(this.myModalContent, { centered: false });
  }
  clickOk() {
    this.showModal = false;
    this.wrongAccountNo = [];
  }
  /** Calendar tile of the "today" card (presentation only): month / day of ProcessDate (dd/MM/yyyy). */
  get calDate(): { mon: string; day: string } {
    const v = String(this.dayEndProcessForm?.controls['ProcessDate']?.value ?? '');
    const m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-]\d{2,4}/.exec(v.trim());
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    if (!m || +m[2] < 1 || +m[2] > 12) return { mon: '', day: '' };
    return { mon: months[+m[2] - 1], day: m[1].padStart(2, '0') };
  }

  /** Users card caption (presentation only), e.g. "4 users · 1 logged in". */
  get userCountText(): string {
    const list = this.dayEndProcessInputHelp?.UserList ?? [];
    const on = list.filter((u: any) => u?.IdsLogInFlag == 1).length;
    return `${list.length} ${list.length === 1 ? 'user' : 'users'} · ${on} logged in`;
  }

  openInNewTab(route: string, event: MouseEvent): void {
    event.preventDefault(); // Prevent the default behavior of the click event
    window.open(this.router.serializeUrl(this.router.createUrlTree([route])), '_blank');
  }

}
