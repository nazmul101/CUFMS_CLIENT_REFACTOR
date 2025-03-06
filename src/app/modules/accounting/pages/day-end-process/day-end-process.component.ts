import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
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
  styleUrls: ['./day-end-process.component.css'],
})
export class DayEndProcessComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  dayEndProcessForm: FormGroup;
  showdiv: boolean = false;
  url:string = '';
  public dayEndProcessInputHelp = new IDayEndProcessInputHelp();
  public showModal: boolean = false;
  public setModalinfo: boolean = false;
  public wrongAccountNo: WrongAccountModel[];
  @ViewChild('myModalContent') myModalContent: any;

  constructor(
    private fb: FormBuilder,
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
    this.dayEndProcessForm = new FormGroup({
      ProcessDate: new FormControl('', [Validators.required]),
      EndOfDay: new FormControl('', [Validators.required]),
      BegYear: new FormControl(''),
      EndYear: new FormControl(''),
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
  
  // Execute rest of the submit button code
  // executeRestOfCode() {
  //   this.spinner.show();
  //   var fValue = this.dayEndProcessForm.value;
  //   this.pService
  //     .Submit(fValue)
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data: ApiResponse) => {
  //       this.spinner.hide();
  //       if (data.Success) {
  //         alert(data.Message);
  //         console.log('from navigate',this.url);
          
  //         this.router.navigate(['/sign-in']);
  //         //this.router.navigate(['/sign-in']);
  //       } else if (
  //         data.WrongAccount != null &&
  //         data.WrongAccount.length > 0
  //       ) {
  //         this.showModal = true;
  //         this.wrongAccountNo = data.WrongAccount;
  //       } else {
  //         alert(data.Message);
  //       }
  //     });
  // }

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
  openInNewTab(route: string, event: MouseEvent): void {
    event.preventDefault(); // Prevent the default behavior of the click event
    window.open(this.router.serializeUrl(this.router.createUrlTree([route])), '_blank');
  }

}
