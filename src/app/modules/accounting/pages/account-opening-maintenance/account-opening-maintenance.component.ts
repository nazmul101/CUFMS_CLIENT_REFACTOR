import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { takeUntil } from 'rxjs/operators';
import { AccountOpenInputHelp, IAccountOpenCreate } from '../../models/account-open.model';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { SelectListFilter } from 'src/app/filters/select-list-filter';

@Component({
  selector: 'app-account-opening-maintenance',
  templateUrl: './account-opening-maintenance.component.html',
  styleUrls: ['./account-opening-maintenance.component.css']
})
export class AccountOpeningMaintenanceComponent implements OnInit,OnDestroy {
  accountOpenForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AccountOpenInputHelp = new AccountOpenInputHelp();

  constructor( private fb: FormBuilder,
    private toaster: ToastrService,
    private pService: AccountOpenService,
    private spinner: NgxSpinnerService) { }

    ngOnInit(): void {
      this.initializeForm();
      this.getInputHelp();
    }
  
    ngOnDestroy(): void {
      this.destroy$.next();
      this.destroy$.complete();
    }

    private initializeForm() {
      this.accountOpenForm = this.fb.group({
        AccountTypeCode: new FormControl(''),
        AccountTypeId: new FormControl('0')
      });
    }

    private getInputHelp(): void {
      this.spinner.show();
      this.pService
        .GetInputHelp()
        .pipe(takeUntil(this.destroy$))
        .subscribe((data) => {
          this.inputHelpData = data;
          this.spinner.hide();
        });
    }

    onAccountTypeChange(value: number): void {
      var item= new SelectListFilter().getItem(this.inputHelpData.AccountTypeList,value);
      this.accountOpenForm.controls['AccountTypeId'].setValue(item!=null?item.Id:0);
      this.accountOpenForm.controls['AccountTypeCode'].setValue(item!=null?item.Id.toString():'');
      var fValue=this.accountOpenForm.value as IAccountOpenCreate;
      this.pService.OnAccountTypeChange(fValue.AccountTypeId).pipe(takeUntil(this.destroy$)).subscribe(data => {
        this.spinner.hide();
        
        if(!data.Success){
          this.toaster.warning(data.Message);
          this.accountOpenForm.controls['AccountTypeId'].setValue(0);
          this.accountOpenForm.controls['AccountTypeCode'].setValue('');
        }
      });
    }

}
