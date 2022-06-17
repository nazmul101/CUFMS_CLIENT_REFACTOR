import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { IdDescription } from 'src/app/interfaces/id-description';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { SelectListFilter } from 'src/app/filters/select-list-filter';
import { takeUntil } from 'rxjs/operators';
import { ApplicationCommonService } from 'src/app/services/application-common.service';
import {
  TransferBalanceViewModel,
  TransferFromModel,
  TransferToModel,
} from '../../../models/special-account-balance-transfer.model';
import { SpecialBalanceTransferService } from '../../../services/special-balance-transfer.service';

@Component({
  selector: 'app-account-balance-transfer',
  templateUrl: './account-balance-transfer.component.html',
  styleUrls: ['./account-balance-transfer.component.css'],
})
export class AccountBalanceTransferComponent implements OnInit, OnDestroy {
  public accountTypeList: IdDescription[] = [];
  setupForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public fromMemberDetails: TransferFromModel = new TransferFromModel();
  public toMemberDetails: TransferToModel = new TransferToModel();
  public fromAccountTypeList: IdDescription[];
  public toAccountTypeList: IdDescription[];
  public balanceViewModel: TransferBalanceViewModel = new TransferBalanceViewModel();

  constructor(
    private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private commonService: ApplicationCommonService,
    private balanceTransferService: SpecialBalanceTransferService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.setupForm = this.fb.group({
      FromMemberNo: new FormControl('', [Validators.required]),
      FromAccountTypeCode: new FormControl('', [Validators.required]),
      FromAccountTypeId: new FormControl(''),
      ToMemberNo: new FormControl('', [Validators.required]),
      ToAccountTypeCode: new FormControl('', [Validators.required]),
      ToAccountTypeId: new FormControl(''),

      VoucherNo: new FormControl('', [Validators.required]),
      InterestAmount: new FormControl(''),
      PrincipleAmount: new FormControl(''),
      TransactionAmount: new FormControl('', [Validators.required]),
      FromDescription: new FormControl('', [Validators.required]),
      ToDescription: new FormControl('', [Validators.required]),
    });
  }

  //enter key events
  onEnterFromMemberNoHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`FromAccountTypeId`).focus();
  }
  onEnterVoucherNoHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`TransactionAmount`).focus();
  }
  onEnterTransactionAmountHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`FromDescription`).focus();
  }
  onEnterFromDescriptionHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`ToDescription`).focus();
  }

  onFromMemberChange(value: number): any {
    this.commonService
      .getMemberDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((sResponse) => {
        this.fromMemberDetails.Member = sResponse;
        this.fromAccountTypeList = sResponse.AccountTyeList;
      });
  }

  onFromTypeChange(value: number): any {
    this.spinner.show();
    var item = new SelectListFilter().getItem(this.fromAccountTypeList, value);
    this.setupForm.controls['FromAccountTypeCode'].setValue(
      item != null ? item.Id : value
    );
    var formValue = this.setupForm.value;
    this.fromMemberDetails.AccTypeId = formValue.FromAccountTypeId;
    this.balanceTransferService
      .GetFromMemberDetails({ data: this.fromMemberDetails })
      .pipe(takeUntil(this.destroy$))
      .subscribe((sResponse) => {
        this.fromMemberDetails = sResponse;
        this.spinner.hide();
      });
    document.getElementById(`ToMemberNo`).focus();
  }

  onToMemberChange(value: number): any {
    this.commonService
      .getMemberDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((sResponse) => {
        this.toMemberDetails.Member = sResponse;
        this.toAccountTypeList = sResponse.AccountTyeList;
      });
    document.getElementById(`ToAccountTypeId`).focus();
  }

  onToTypeChange(value: number): any {
    this.spinner.show();
    var item = new SelectListFilter().getItem(this.toAccountTypeList, value);
    this.setupForm.controls['ToAccountTypeCode'].setValue(
      item != null ? item.Id : value
    );
    var formValue = this.setupForm.value;
    this.toMemberDetails.AccTypeId = formValue.ToAccountTypeId;
    this.balanceTransferService
      .GetToMemberDetails(this.toMemberDetails)
      .pipe(takeUntil(this.destroy$))
      .subscribe((sResponse) => {
        this.toMemberDetails = sResponse;
        this.spinner.hide();
      });
    document.getElementById(`VoucherNo`).focus();
  }

  calculateTransAmount(intAmount: string, pAmount: string) {
    let total =
      (isNaN(parseInt(intAmount)) ? 0 : parseInt(intAmount)) +
      (isNaN(parseInt(pAmount)) ? 0 : parseInt(pAmount));
    this.setupForm.controls['TransactionAmount'].setValue(total);
  }

  onSubmit(): void {
    if (this.setupForm.invalid) {
      alert('Please enter required fields.');
      return;
    }
    this.spinner.show();
    var formValue = this.setupForm.value;
    this.balanceViewModel.TransferFrom = this.fromMemberDetails;
    this.balanceViewModel.TransferTo = this.toMemberDetails;
    this.balanceViewModel.TransferTo.VoucherNo = formValue.VoucherNo;
    this.balanceViewModel.TransferTo.TransactionAmount =
      formValue.TransactionAmount;
    this.balanceViewModel.TransferTo.FromDescription =
      formValue.FromDescription;
    this.balanceViewModel.TransferTo.ToDescription = formValue.ToDescription;

    this.balanceViewModel.TransferTo.InterestAmount = formValue.InterestAmount;
    this.balanceViewModel.TransferTo.PrincipleAmount =
      formValue.PrincipleAmount;

    this.balanceTransferService
      .Transfer(this.balanceViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((sResponse) => {
        if (sResponse.Success) {
          alert('Account Transfer Successfully Done');
        } else {
          alert(sResponse.Message);
        }
        this.spinner.hide();
        setTimeout(() => {
          location.reload();
        }, 1000);
      });
  }
}
