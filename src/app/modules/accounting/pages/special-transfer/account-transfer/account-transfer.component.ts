import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil, switchMap } from 'rxjs/operators';
import {
  MemInfoAccountList,
  AccountTransferViewModel,
} from 'src/app/modules/accounting/models/special-account-transfer.model';
import { SpecialAccountTransferService } from '../../../services/special-account-transfer.service';
import { Subject, throwError } from 'rxjs';
import {
  CashDepositInputHelp,
  CashDepositViewModel,
  ICashDepositAccountDetails,
  ICashDepositTransactionModel,
  OldMemberViewModel,
} from '../../../models/cash-deposit.model';
import { CashDepositService } from 'src/app/services/cash-deposit.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
  AccNoDetails,
} from 'src/app/Models/loanreceived-report.model';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';

@Component({
  selector: 'app-account-transfer',
  templateUrl: './account-transfer.component.html',
  styleUrls: ['./account-transfer.component.css'],
})
export class AccountTransferComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  AccountTransferForm: FormGroup;
  public MemAndAccTypeInfo: MemInfoAccountList = new MemInfoAccountList();
  public TransferViewModel: AccountTransferViewModel = new AccountTransferViewModel();
  public inputHelpData: CashDepositInputHelp = new CashDepositInputHelp();
  public inputHelpData2: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();

  constructor(
    private SpecialAccountTransferService: SpecialAccountTransferService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private pService: CashDepositService,
    private loanReceivedReportService: LoanReceivedReportService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
    this.getInputHelp2();
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log('AlllData:', data);

        this.inputHelpData = data;

        this.spinner.hide();
      });
  }

  private getInputHelp2(): void {
    this.spinner.show();
    this.loanReceivedReportService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData2 = data;
        console.log(this.inputHelpData);

        this.spinner.hide();
      });
  }

  private initializeForm() {
    this.AccountTransferForm = new FormGroup({
      MemNo: new FormControl('', [Validators.required]),
      AccountType: new FormControl(''),
      SelectedAccountType: new FormControl('0'),
      AccountNo: new FormControl(''),
      LedgerBalance: new FormControl(''),
      TrnMemNo: new FormControl('', [Validators.required]),
      OldAccountNo: new FormControl(''),
    });
  }

  // enter key events
  onEnterMemNoHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`AccountType`).focus();
  }
  onEnterAccountTypeHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`TrnMemberNo`).focus();
  }
  onEnterOldAccHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if (!this.AccountTransferForm.controls['OldAccountNo'].value) {
      document.getElementById(`MemNo`).focus();
      return;
    } else {
      document.getElementById(`TrnMemNo`).focus();
    }
  }

  // onOldAccNoChange(): void {
  //   var data = {
  //     OldMemNo: +this.AccountTransferForm.controls['OldAccountNo'].value,
  //     AccType: +this.AccountTransferForm.controls['AccountType'].value,
  //   };
  //   var fValue = data as OldMemberViewModel;
  //   this.spinner.show();
  //   this.pService
  //     .GetDetailsByOldMemberNo(data as OldMemberViewModel)
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data) => {
  //       this.spinner.hide();
  //       if (!data.Success) {
  //         this.AccountTransferForm.controls['OldAccountNo'].setValue('');
  //         document.getElementById(`OldAccountNo`).focus();
  //         alert(data.Message);
  //         return;
  //       }
  //       this.AccountTransferForm.controls['MemberNo'].setValue(data.MemNo);
  //       this.spinner.show();
  //       this.SpecialAccountTransferService.GetMemberAndAccTypeInfo(data.MemNo)
  //         .pipe(takeUntil(this.destroy$))
  //         .subscribe((data) => {
  //           this.spinner.hide();
  //           if (!data.Success) {
  //             this.AccountTransferForm.controls['MemNo'].setValue('');
  //             this.MemAndAccTypeInfo = null;
  //             alert(data.Message);
  //             return;
  //           }
  //           this.MemAndAccTypeInfo = data;
  //         });
  //     });
  // }

  onOldAccNoChange(): void {
    const data = {
      OldMemNo: +this.AccountTransferForm.controls['OldAccountNo'].value,
      AccType: +this.AccountTransferForm.controls['AccountType'].value,
    };

    this.spinner.show();

    this.pService
      .GetDetailsByOldMemberNo(data as OldMemberViewModel)
      .pipe(
        takeUntil(this.destroy$),
        switchMap((firstApiResponse) => {
          this.spinner.hide();

          if (!firstApiResponse.Success) {
            // Handle first API failure
            this.AccountTransferForm.controls['OldAccountNo'].setValue('');
            document.getElementById(`OldAccountNo`).focus();
            alert(firstApiResponse.Message);
            return throwError('First API call failed');
          } else {
            this.AccountTransferForm.controls['MemNo'].setValue(
              firstApiResponse.MemNo
            );
          }

          return this.SpecialAccountTransferService.GetMemberAndAccTypeInfo(
            firstApiResponse.MemNo
          ).pipe(
            takeUntil(this.destroy$),
            switchMap((secondApiResponse) => {
              if (!secondApiResponse.Success) {
                // Handle second API failure
                this.AccountTransferForm.controls['MemNo'].setValue('');
                this.MemAndAccTypeInfo = null;
                alert(secondApiResponse.Message);
                return throwError('Second API call failed');
              }
              this.MemAndAccTypeInfo = secondApiResponse;
              this.TransferViewModel.MemNo = this.MemAndAccTypeInfo.MemNo;
              this.TransferViewModel.MemType = this.MemAndAccTypeInfo.MemType;
              this.TransferViewModel.AccType = this.AccountTransferForm.controls[
                'AccountType'
              ].value;
              // Make the third API call based on the result of the second call
              return this.SpecialAccountTransferService.GetAccTypeInfo(
                this.TransferViewModel
              ).pipe(takeUntil(this.destroy$));
            })
          );
        })
      )
      .subscribe(
        (thirdApiResponse) => {
          // Handle third API response
          this.spinner.hide();

          if (!thirdApiResponse.Success) {
            // Handle third API failure
            alert(thirdApiResponse.Message);
            return;
          }

          // Process the third API response
          this.TransferViewModel = thirdApiResponse;
          this.AccountTransferForm.controls['AccountType'].setValue(
            this.TransferViewModel.AccType
          );
          this.AccountTransferForm.controls['SelectedAccountType'].setValue(
            this.TransferViewModel.AccType
          );
          if (this.TransferViewModel.AccList.length === 1) {
            this.AccountTransferForm.controls['AccountNo'].setValue(
              this.TransferViewModel.AccList[0]
            );
            this.AccountTransferForm.controls['LedgerBalance'].setValue(
              this.TransferViewModel.AccBalance
            );
          } else {
            this.AccountTransferForm.controls['AccountNo'].setValue(0);
          }
        },
        (error) => {
          // Handle any errors during the API calls
          this.spinner.hide();
          console.error('Error:', error);
        }
      );
    document.getElementById(`TrnMemberNo`).focus();
  }

  changeMemberNoHandler = (e) => {
    this.spinner.show();
    this.SpecialAccountTransferService.GetMemberAndAccTypeInfo(+e.target.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          this.AccountTransferForm.controls['MemNo'].setValue('');
          this.MemAndAccTypeInfo = null;
          alert(data.Message);
          return;
        }
        this.MemAndAccTypeInfo = data;
      });
  };

  AccountTypeChangeHandler = (e) => {
    this.TransferViewModel.MemNo = this.MemAndAccTypeInfo.MemNo;
    this.TransferViewModel.MemType = this.MemAndAccTypeInfo.MemType;
    this.TransferViewModel.AccType = +e.target.value;
    this.spinner.show();
    this.SpecialAccountTransferService.GetAccTypeInfo(this.TransferViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          // this.AccountTransferForm.controls['AccountType'].setValue('');
          // this.AccountTransferForm.controls['SelectedAccountType'].setValue('');
          // this.TransferViewModel = null;
          // alert(data.Message);
          this.AccountTransferForm.controls['AccountType'].setValue(
            +e.target.value
          );

          return;
        }
        this.TransferViewModel = data;
        this.AccountTransferForm.controls['AccountType'].setValue(
          this.TransferViewModel.AccType
        );
        this.AccountTransferForm.controls['SelectedAccountType'].setValue(
          this.TransferViewModel.AccType
        );
        if (this.TransferViewModel.AccList.length === 1) {
          this.AccountTransferForm.controls['AccountNo'].setValue(
            this.TransferViewModel.AccList[0]
          );
          this.AccountTransferForm.controls['LedgerBalance'].setValue(
            this.TransferViewModel.AccBalance
          );
        } else {
          this.AccountTransferForm.controls['AccountNo'].setValue(0);
        }
      });
    document.getElementById(`TrnMemberNo`).focus();
  };

  AccountNoChangeHandler = (e) => {
    this.TransferViewModel.AccNo = +e.target.value;
    this.spinner.show();
    this.SpecialAccountTransferService.GetAccNoInfo(this.TransferViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          return;
        }
        this.TransferViewModel.AccBalance = data.AccBalance;
        this.AccountTransferForm.controls['LedgerBalance'].setValue(
          data.AccBalance
        );
      });
  };

  TrnMemChangeHandler = (e) => {
    this.TransferViewModel.TrnMemNo = +e.target.value;
    this.spinner.show();
    this.SpecialAccountTransferService.GetTrnMemDetails(this.TransferViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          this.AccountTransferForm.controls['TrnMemNo'].setValue('');
          return;
        }
        this.TransferViewModel = data;
      });
  };

  Transfer() {
    if (this.AccountTransferForm.invalid) {
      alert('Fillup the Require Field');
      return;
    }
    this.spinner.show();
    this.TransferViewModel.MemNo = this.AccountTransferForm.value.MemNo;
    this.SpecialAccountTransferService.Transfer(this.TransferViewModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          return;
        }
        alert(data.Message);
        setTimeout(() => {
          location.reload();
        }, 1000);
      });
  }
}
