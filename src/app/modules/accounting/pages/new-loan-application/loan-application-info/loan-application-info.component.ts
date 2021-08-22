import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { LoanApplicationInputHelp } from '../../../models/loan-application.model';
import { LoanApplicationEventService } from '../../../services/loan-application-event-service';

@Component({
  selector: 'app-loan-application-info',
  templateUrl: './loan-application-info.component.html',
  styleUrls: ['./loan-application-info.component.css']
})
export class LoanApplicationInfoComponent implements OnInit , OnDestroy {
  @Input() formGroupName: string;
  public inputHelpData:LoanApplicationInputHelp=new LoanApplicationInputHelp();
  loanInfoForm: FormGroup;
  private loanAppEventService: LoanApplicationEventService;
  private destroy$: Subject<void> = new Subject<void>();
  
  constructor(private rootFormGroup: FormGroupDirective,
    private applicationService: LoanApplicationService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService) { 
  }

  ngOnInit(): void {
    this.loanInfoForm = this.rootFormGroup.control.get(this.formGroupName) as FormGroup;
    this.setDefaultOptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setDefaultOptions():void{
    this.spinner.show();
    this.applicationService.getInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.loanInfoForm.controls['ApplicationDate'].setValue(data.ApplicationDate);
      this.loanAppEventService=new LoanApplicationEventService(this.loanInfoForm,this.inputHelpData);
      this.spinner.hide();
    });
  }

  public onAccountTypeChange(value:number):void{
    this.loanAppEventService.setAccountType(value);
  }

  public onLoanPurposeChange(value:number):void{
    this.loanAppEventService.setLoanPurpose(value);
  }

  public onLoanCalMethodChange(value:number):void{
    this.loanAppEventService.setLoanCalMethod(value);
  }


}
