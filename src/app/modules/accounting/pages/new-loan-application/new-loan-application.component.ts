import { openReturnScheduleModal } from './loan-return-schedule/open-return-schedule';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
  Component,
  OnInit,
  AfterViewChecked,
  ChangeDetectorRef,
  Directive,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import {
  LoanApplicationCreateModel,
  ShareGuarantorDetailsModel,
} from '../../models/loan-application.model';
import { NewLoanApplicationService } from '../../services/loan-application.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  Router,
} from '@angular/router';
import { getModuleNo } from 'src/app/selector/user.selectors';
import { select, Store } from '@ngrx/store';
import { ImageProcessingService } from 'src/app/services/image-processing.service';
@Component({
    selector: 'app-new-loan-application',
    templateUrl: './new-loan-application.component.html',
    styleUrls: ['./new-loan-application.component.css', '../_loan-maintenance.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NewLoanApplicationComponent implements OnInit, AfterViewChecked {
  module: string = '1';
  loanApplicationForm: UntypedFormGroup;
  totalGuaranty: number = 0;
  newLoanApplication: LoanApplicationCreateModel;
  showModal: boolean = false;
  totalNeed: number;
  imageUrl: string = '';
  private destroy$: Subject<void> = new Subject<void>();
  constructor(
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private applicationService: LoanApplicationService,
    private newLoanApplicationService: NewLoanApplicationService,
    private route: ActivatedRoute,
    private router: Router,
    private imageService: ImageProcessingService
  ) {}

  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  getResolvedUrl(route: ActivatedRouteSnapshot): string {
    let url = route.pathFromRoot
      .map((v) => v.url.map((segment) => segment.toString()).join('/'))
      .join('/');
    const queryParam = route.queryParamMap;
    if (queryParam.keys.length > 0) {
      url +=
        '?' +
        queryParam.keys
          .map((key) =>
            queryParam
              .getAll(key)
              .map((value) => key + '=' + value)
              .join('&')
          )
          .join('&');
    }
    return url;
  }
  getModuleName(urlData: any) {
    console.log(urlData);
    var result = '';
    for (var i = 1; i < urlData.length; i++) {
      if (urlData[i] == '/') return result;
      result += urlData[i];
    }
  }
  ngOnInit(): void {
    this.initializeForm();
    this.showModal = false;
    var urlData = this.getResolvedUrl(this.route.snapshot);
    urlData = this.getModuleName(urlData);
    console.log(urlData);
    if (urlData == 'booth') this.module = '3';
    else if (urlData == 'accounting') this.module = '1';
  }

  private initializeForm() {
    this.loanApplicationForm = this.fb.group({
      TotalGaurantyAmount: new UntypedFormControl(''),
      LoanModule: new UntypedFormControl(''),

      loanInfo: this.fb.group({
        ApplicationDate: new UntypedFormControl(''),
        AccAtyClass: new UntypedFormControl(''),
        MemType: new UntypedFormControl('0'),
        LoanAccountTypeCode: new UntypedFormControl('', [Validators.required]),
        LoanAccountType: new UntypedFormControl('0'),
        LoanAccCorrType: new UntypedFormControl(null), //as a hidden for correct account type get
        CorrAccountNo: new UntypedFormControl(''),
        CorrAccountTitle: new UntypedFormControl(''),
        IsAutoTrfCorrAccount: new UntypedFormControl(false),
        LoanMemberNo: new UntypedFormControl('', [Validators.required]),
        LoanMemberName: new UntypedFormControl('', [Validators.required]),
        LoanApplicationAmount: new UntypedFormControl('', [Validators.required]),
        LoanInterestRate: new UntypedFormControl(''),
        LoanCategoryCode: new UntypedFormControl('1'),
        LoanCategory: new UntypedFormControl('1'),
        LoanExpDate: new UntypedFormControl(''),
        LoanPurposeCode: new UntypedFormControl(''),
        LoanPurpose: new UntypedFormControl('0'),
        LoanInterestCalMethodCode: new UntypedFormControl('1'),
        LoanInterestCalMethod: new UntypedFormControl('1'),
        LoanSuretyMemNo: new UntypedFormControl(''),
        LoanSuretyMemName: new UntypedFormControl(''),
        AccPeriod: new UntypedFormControl(''),
        StepsOfLoan: new UntypedFormControl(''),
        LoanPerformance: new UntypedFormControl(''),
        TotalDepAmount: new UntypedFormControl(''),

        LoanNoInstallment: new UntypedFormControl(''),
        LoanInstallmentAmount: new UntypedFormControl(''),
        LoanLastInstallmentAmount: new UntypedFormControl(''),
        LoanFirstInstallmentdate: new UntypedFormControl(''),
        LoanGracePeriod: new UntypedFormControl(''),
        AccTypeMode: new UntypedFormControl(''),
        LoanSecondInstallmentdate: new UntypedFormControl(''),
        LoanSuretyMemType: new UntypedFormControl(''),
        DepositMode: new UntypedFormControl(''),
        LoanCalculationMethod: new UntypedFormControl(''),
        PrmLoanGuarantyAmtPerc: new UntypedFormControl(''),
        WeeklyDay: new UntypedFormControl('1'),
      }),
      shareGuarantorInfo: this.fb.group({
        DataShareList: [],
        TotalShareGuarantorAmount: new UntypedFormControl(''),
      }),
      depositGuarantorInfo: this.fb.group({
        DataDepositList: [],
        TotalDepositGuarantorAmount: new UntypedFormControl(''),
      }),
      propertyGuarantorInfo: this.fb.group({
        DataPropertyList: [],
        TotalPropertyGuarantorAmount: new UntypedFormControl(''),
      }),
    });
  }

  checkEverything() {
    if (this.loanApplicationForm.invalid) {
      alert('Please fill all the required field!');
      return;
    }
    if (Number(this.loanApplicationForm.value.TotalGaurantyAmount) == 0) {
      alert('Please add guarantor info!');
      return;
    }
    var gurantyAmtPerc = Number(
      this.loanApplicationForm.value.loanInfo.PrmLoanGuarantyAmtPerc
    );
    var loanAppAmount = Number(
      this.loanApplicationForm.value.loanInfo.LoanApplicationAmount
    );
    console.log(gurantyAmtPerc, '  ', loanAppAmount);
    if (!(gurantyAmtPerc != 0)) {
      this.onCreate();
    } else {
      var num4 = loanAppAmount + (loanAppAmount * gurantyAmtPerc) / 100;
      if (Number(this.totalGuaranty) < num4) {
        console.log('problem is here need to show modal and verify.');
        if (this.module == '3') this.totalNeed = gurantyAmtPerc;
        else this.totalNeed = num4;
        this.showModal = true;
      } else {
        this.onCreate();
      }
    }
  }

  modalYes() {
    this.showModal = false;
    this.onCreate();
  }

  modalNo() {
    this.showModal = false;
  }

  public onCreate(): void {
    this.loanApplicationForm.controls['LoanModule'].setValue(this.module);
    console.log('this is module', this.module);
    var fv = this.loanApplicationForm.value;
    console.log('this is fv value', fv);
    this.newLoanApplication = this.newLoanApplicationService.setNewLoanApplication(
      fv
    );
    console.log(this.newLoanApplication);
    if (confirm('Are you you want to submit information?')) {
      if (this.applicationService.HoLoadApplication == '1') {
        this.applicationService
          .Insert(this.newLoanApplication)
          .pipe(takeUntil(this.destroy$))
          .subscribe((data) => {
            if (data.Success) {
              // this.toaster.success(
              //   data.Message + data.LastApplicationNo,
              //   'Success'
              // );
              alert(data.Message + data.LastApplicationNo);
              this.ngOnInit();
              setTimeout(() => {
                location.reload();
              }, 1000);
            } else {
              alert(data.Message);
            }
          });
      } else if (this.applicationService.HoLoadApplication == '0') {
        this.applicationService
          .InsertHO(this.newLoanApplication)
          .pipe(takeUntil(this.destroy$))
          .subscribe((data) => {
            if (data.Success) {
              alert('New Generated Account No.:' + data.NewAccNo);
              // this.toaster.success(
              //   data.Message + data.LastApplicationNo,
              //   'Success'
              // );
              this.ngOnInit();
              setTimeout(() => {
                location.reload();
              }, 1000);
              // location.reload();
            } else {
              alert(data.Message);
            }
          });
      } else {
        alert('Something Went Wrong!');
      }
    }
  }

  parentFunction(data) {
    if (data.singleValue == 0) {
      var tot = 0;
      for (var i = 0; i < data.Data.length; i++) {
        tot += data.Data[0].ShareAmount;
      }
      this.totalGuaranty += Number(tot);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(
        this.totalGuaranty
      );
      this.loanApplicationForm.value.shareGuarantorInfo.DataShareList =
        data.Data;
      this.loanApplicationForm.value.TotalShareGuarantorAmount =
        data.Data.Length != undefined && data.Data.Length != 0
          ? data.Data[0].ShareAmount
          : 0;
    } else {
      this.totalGuaranty += Number(data.Data);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(
        this.totalGuaranty
      );
    }
  }

  onReturnSchedule() {
    let checkData = this.loanApplicationForm.value;
    if (checkData.loanInfo.LoanAccountTypeCode != '') {
      if (checkData.loanInfo.LoanAccountTypeCode == '670') {
        alert('Return Schedule is not possible on Credit Celling Loan Type.');
      } else {
        if (checkData.loanInfo.LoanApplicationAmount == '') {
          alert('Please Input Loan Application Amount');
        } else if (checkData.loanInfo.LoanNoInstallment == '') {
          alert('Please Input No of Insatallment.');
        } else if (checkData.loanInfo.LoanInterestRate == '') {
          alert('Please Input Interest Rate.');
        } else {
          localStorage.setItem(
            'returnScheduleData',
            JSON.stringify(this.loanApplicationForm.value.loanInfo)
          );
          openReturnScheduleModal(this.modalService);
        }
      }
    } else {
      alert('Please Select Loan A/C Type');
    }
  }

  ViewImage() {
    console.log(
      'This is memno',
      this.applicationService.memType,
      this.applicationService.memNo
    );
    this.spinner.show();
    this.imageService
      .GetMemberImages(
        this.applicationService.memNo,
        this.applicationService.memType
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.imageUrl = data.ImagePicture;
      });
  }
  hideImageModal() {
    this.imageUrl = '';
  }

  // ---- presentation only (Guarantee cover card); no effect on the form or the API calls ----
  /** amount the guarantors should cover: application amount + guaranty % (same formula as checkEverything) */
  get coverNeed(): number {
    const info = this.loanApplicationForm?.value?.loanInfo ?? {};
    const amt = Number(info.LoanApplicationAmount) || 0;
    const perc = Number(info.PrmLoanGuarantyAmtPerc) || 0;
    return amt + (amt * perc) / 100;
  }
  /** width (%) of one segment of the cover bar: share, lien, property */
  coverPct(share: number, lien: number, property: number, part: number): number {
    const v = [Number(share) || 0, Number(lien) || 0, Number(property) || 0];
    const base = Math.max(this.coverNeed, v[0] + v[1] + v[2], 1);
    return (v[part] / base) * 100;
  }
  fmt(v: any): string {
    const n = Number(v);
    return isNaN(n) ? String(v ?? '') : n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
}
