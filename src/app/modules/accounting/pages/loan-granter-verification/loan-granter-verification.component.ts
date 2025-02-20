import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { LoanApplicationInputHelp } from '../../models/loan-application.model';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-loan-granter-verification',
  templateUrl: './loan-granter-verification.component.html',
  styleUrls: ['./loan-granter-verification.component.css'],
})
export class LoanGranterVerificationComponent implements OnInit {
  // Define the form group
  loanGuarantorForm: FormGroup;
  isGrantorFound: boolean = false;

  public inputHelpData: LoanApplicationInputHelp = new LoanApplicationInputHelp();

  // Inject the FormBuilder service
  constructor(
    private fb: FormBuilder,
    private pService: AccountOpenService,
    private spinner: NgxSpinnerService,
    private applicationService: LoanApplicationService
  ) {}

  ngOnInit(): void {
    this.setDefaultOptions();

    // Initialize the form group with form controls
    this.loanGuarantorForm = this.fb.group({
      MemberNo: ['', [Validators.required, Validators.pattern(/^[0-9]*$/)]], // MemberNo is required and must be a number
      MemberName: [{ value: '', disabled: true }], // MemberName is disabled
      LoanTypeCode: ['', [Validators.required, Validators.pattern(/^[0-9]*$/)]], // LoanTypeCode is required and must be a number
      LoanTypeName: ['0', Validators.required], // LoanTypeName is required and defaults to '0'
    });
  }

  private setDefaultOptions(): void {
    this.spinner.show();
    this.applicationService.GetInputHelp().subscribe((data) => {
      this.inputHelpData = data;
      console.log('input help', data);
      this.applicationService.HoLoadApplication = data.HOLoan;
      this.applicationService.HOLoanABooth = data.HOLoanBooth;
      this.spinner.hide();
    });
  }

  // Method to handle form submission
  onSubmit() {
    if (this.loanGuarantorForm.valid) {
      console.log('Form Submitted', this.loanGuarantorForm.value);
    } else {
      console.log('Form is invalid');
    }
  }

  // Handle MemberNo change event
  onMemberChange(value: number): void {
      this.spinner.show();
      var fValue = this.loanGuarantorForm.value;
      this.pService
        .GetDetailsByMember(
          fValue.MemberNo,
          null,
          null,
          null
        )
        .pipe()
        .subscribe((data) => {
          this.spinner.hide();
          this.loanGuarantorForm.controls['MemberName'].setValue(data.MemberName);
          console.log('from member',data);
          if (!data.Success) {
            alert(data.Message);
          }
          setTimeout(() => {
            document.getElementById(`AccountTypeCode`).focus();
          }, 100);
        });
    }

  // Handle LoanTypeName dropdown change event
  onLoanTypeNameChange(event: Event): void {
    
    const selectedId = (event.target as HTMLSelectElement).value; // Get the selected Id
    
    const selectedItem = this.inputHelpData.AccountTypeList.find(
      (item) => item.Id === +selectedId
    );

    if (selectedItem) {
      // Update the LoanTypeCode input field with the selected Id
      this.loanGuarantorForm.controls['LoanTypeCode'].setValue(selectedItem.Id);
      this.isGrantorFound = true;
      
    } else {
      // Reset the LoanTypeCode field if no valid selection is made
      this.loanGuarantorForm.controls['LoanTypeCode'].setValue('');

    }
  }
}