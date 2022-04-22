import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import {
  AutoManualInputHelp,
  ManualInsertModel,
  MemberDetailsDataModel,
  ManualPostTranModel
} from '../../models/auto-manual-transaction.model';
import { takeUntil } from 'rxjs/operators';
import { AutoManualService } from 'src/app/services/auto-manual-transaction.service';
import { SelectListFilter } from 'src/app/filters/select-list-filter';

@Component({
  selector: 'app-auto-manual-transaction',
  templateUrl: './auto-manual-transaction.component.html',
  styleUrls: ['./auto-manual-transaction.component.css'],
})
export class AutoManualTransactionComponent implements OnInit {
  AutoManualTransferForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AutoManualInputHelp = new AutoManualInputHelp();
  public manualMemberData: ManualInsertModel = new ManualInsertModel();
  public MemberDetails: MemberDetailsDataModel = new MemberDetailsDataModel();
  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private pService: AutoManualService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.AutoManualTransferForm = this.fb.group({
      BranchId: new FormControl(''),
      BranchNo: new FormControl('0'),
      AccountTypeCode: new FormControl(''),
      AccountTypeId: new FormControl('0'),
      OpenDate: new FormControl(''),
      MemberNo: new FormControl(''),
      AmountTypeId: new FormControl('0'),
      OrderByOldAccNo: new FormControl(false),
      AccountNo: new FormControl(''),
      SelectedAccountNo: new FormControl('0'),
      TrnAmount: new FormControl(''),
      TransactionId: new FormControl(''),
      GLCode: new FormControl(''),
      DCCode: new FormControl(''),
      Deduct: new FormControl(''),
      VoucherNo: new FormControl(''),
      TrnDescription: new FormControl(''),
    });
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        this.AutoManualTransferForm.controls['BranchId'].setValue(
          this.inputHelpData.BranchNo
        );
        this.AutoManualTransferForm.controls['BranchNo'].setValue(
          this.inputHelpData.BranchNo
        );
        this.AutoManualTransferForm.controls['OpenDate'].setValue(
          this.inputHelpData.ProcessDate
        );
        this.AutoManualTransferForm.controls['AmountTypeId'].setValue(0);
        this.AutoManualTransferForm.controls['TransactionId'].setValue(1);
        this.AutoManualTransferForm.controls['Deduct'].setValue(0);
        this.spinner.hide();
      });
  }

  validate(flag: number) {
    if (flag == 1) {
      if (
        !this.AutoManualTransferForm.get('AccountTypeId').value ||
        !this.AutoManualTransferForm.get('AccountTypeCode').value
      ) {
        this.toaster.warning('Please select account type');
        return false;
      }
    }

    return true;
  }

  onAccountTypeChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.inputHelpData.AccountTypeList,
      value
    );
    this.AutoManualTransferForm.controls['AccountTypeId'].setValue(
      item != null ? item.Id : 0
    );
    this.AutoManualTransferForm.controls['AccountTypeCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
    this.spinner.show();
    this.pService
      .GetGlCode(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.AutoManualTransferForm.controls['GLCode'].setValue(data.Description);
        this.spinner.hide();
      });
  }

  onMemberChange(e: any) {
    if (!this.validate(1)) return;
    var data = new MemberDetailsDataModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.MemNo = e.target.value;
    this.spinner.show();
    this.pService
      .GetMemberDetails(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.toaster.warning(data.Message);
          this.AutoManualTransferForm.controls['MemberNo'].setValue('');
          return;
        }
        this.MemberDetails = data;
        if (this.MemberDetails.AccList.length == 1) {
          this.AutoManualTransferForm.controls['SelectedAccountNo'].setValue(
            this.MemberDetails.AccList[0].Description
          );
          this.AutoManualTransferForm.controls['AccountNo'].setValue(
            this.MemberDetails.AccList[0].Description
          );
        }
      });
  }

  convertDateToString(str) {
    var date = new Date(str),
      mnth = ('0' + (date.getMonth() + 1)).slice(-2),
      day = ('0' + date.getDate()).slice(-2);
    return [day, mnth, date.getFullYear()].join('/');
  }

  AddAllMember() {
    if (!this.validate(1)) return;
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.TransactionId = this.AutoManualTransferForm.get('TransactionId').value;
    data.Deduct = this.AutoManualTransferForm.get('Deduct').value;
    data.OpenDate =
      typeof this.AutoManualTransferForm.value.OpenDate == 'string'
        ? this.AutoManualTransferForm.value.OpenDate
        : this.convertDateToString(this.AutoManualTransferForm.value.OpenDate);
    data.AmountTypeId = this.AutoManualTransferForm.get('AmountTypeId').value;
    this.spinner.show();
    this.pService
      .AddAllMember(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  DeleteMemberAccount(AccNo: number) {
    var data = new ManualInsertModel();
    data.AccType = this.AutoManualTransferForm.get('AccountTypeId').value;
    data.AccNo = AccNo;
    this.spinner.show();
    this.pService
      .DeleteAccount(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.manualMemberData = data;
        this.spinner.hide();
      });
  }

  UpdateMemberList() {
    this.spinner.show();
    this.pService
      .UpdateAccount(this.manualMemberData.MemberList)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
      });
  }

  Post() {
    var data = new ManualPostTranModel();
    this.spinner.show();
    this.pService
      .Post(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.spinner.hide();
      });
  }
  Reverse() {
    var data = new ManualPostTranModel();
    this.spinner.show();
    this.pService
      .Reverse(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (!data.Success) {
          this.toaster.warning(data.Message);
          return;
        }
        this.spinner.hide();
      });
  }
}
