import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AccountTypeDisplayModel, AccountTypeInputHelp, AccountTypeViewModel } from 'src/app/interfaces/account-type';
import { AccountTypeService } from 'src/app/services/account-type.service';

@Component({
  selector: 'app-account-type-maintenance',
  templateUrl: './account-type-maintenance.component.html',
  styleUrls: ['./account-type-maintenance.component.css']
})
export class AccountTypeMaintenanceComponent implements OnInit, OnDestroy {
  module:string = "3";
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: AccountTypeInputHelp=new AccountTypeInputHelp();
  public dataList: AccountTypeDisplayModel[]=[];
  public detailsData: AccountTypeViewModel=new AccountTypeViewModel();
  accountTypeForm: FormGroup;

  constructor(private accountTypeService:AccountTypeService) {

   }

  ngOnInit(): void {
    this.initializeForm();
    this.accountTypeService.getInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData=data;
  });
  }

  private initializeForm(){
    this.accountTypeForm = new FormGroup({
      AccTypeCode: new FormControl("", [Validators.required]),
      AccTypeDescription: new FormControl("")
    });
  }

  public loadAllData(){
    this.accountTypeService.getViewDisplayList().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.dataList=data;
  });
  }

  public getDetails(){
    var fValue=this.accountTypeForm.value;
    this.accountTypeService.GetDetails(fValue.AccTypeCode).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.detailsData=data;
  });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
}

}
