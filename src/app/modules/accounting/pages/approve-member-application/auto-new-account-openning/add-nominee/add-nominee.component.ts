import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { GenerateNewAccountModel, IVillageDetails, MemberApplicationInputHelp, NomineeDataModel } from 'src/app/modules/accounting/models/member-application.model';
import { ApproveMemberApplicationService } from 'src/app/modules/accounting/services/approve-member-application.service';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { MemberApplicationService } from 'src/app/services/member-application.service';

@Component({
  selector: 'app-add-nominee',
  templateUrl: './add-nominee.component.html',
  styleUrls: ['./add-nominee.component.css']
})
export class AddNomineeComponent implements OnInit {
  public inputHelpData: MemberApplicationInputHelp =
  new MemberApplicationInputHelp();
  
  nomineeList = [];
  accTypeNonMemberInfo: GenerateNewAccountModel[] = [];
  newAccTypeMemberInfo: GenerateNewAccountModel[] = [];
  getMemInfo: any;
  newAccType: any;
  nomineeForm: FormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public nomineeVillage: IVillageDetails;
  updateButtonState: boolean = false;
  submitButtonState: boolean = true;


  constructor(
    private route: ActivatedRoute,
    private approveMemberApplicationService: ApproveMemberApplicationService,
    private accountOpenService: AccountOpenService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private applicationService: MemberApplicationService,
    private toastr: ToastrService,
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private toaster: ToastrService,

  ) {
    this.nomineeVillage = { VillageCode: 0 };
   }

  ngOnInit(): void {
    this.initializeForm();
    this.applicationService
    .getInputHelp()
    .pipe(takeUntil(this.destroy$))
    .subscribe((data) => {
      this.inputHelpData = data;
      console.log('this is value of line 63', data);
    });
 
  }
  private initializeForm() {
    (this.nomineeForm = new FormGroup({
      NomineeName: new FormControl(''),
      PreAddressLine1: new FormControl(''),
      PreVillage: new FormControl('0'),
      PreVillageCode: new FormControl(''),
      PreTelephone: new FormControl(''),
      PreMobile: new FormControl(''),
      PreEmail: new FormControl(''),
      SharePer: new FormControl(''),
      Relation: new FormControl(''),
    }))
  }

  onPreVillage(value: number): any {
    this.applicationService
      .GetVillageDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.nomineeVillage = res;
        console.log('This is line number 248', this.nomineeVillage);
        this.nomineeForm.controls['PreVillageCode'].setValue(
          this.nomineeVillage.VillageCode
        );
        this.nomineeForm.controls['PreVillage'].setValue(
          this.nomineeVillage.VillageCode
        );
      });
  }

  saveNominee = () => {
    if(this.accountOpenService.checkTemp){
      this.saveNomineeTemp();
    }
    console.log("This is nominee");
    var n = new NomineeDataModel();
    n.AccNo = this.approveMemberApplicationService.nomineeAccNo;
    n.NomineeName = this.nomineeForm.value.NomineeName;
    n.PreAddressLine1 = this.nomineeForm.value.PreAddressLine1;
    n.PreVillage = this.nomineeForm.value.PreVillage;
    n.PreVillageCode = this.nomineeForm.value.PreVillageCode;
    n.PreTelephone = this.nomineeForm.value.PreTelephone;
    n.PreMobile = this.nomineeForm.value.PreMobile;
    n.PreEmail = this.nomineeForm.value.PreEmail;
    n.SharePer = this.nomineeForm.value.SharePer;
    n.Relation = this.nomineeForm.value.Relation;
    this.submitButtonState = false;
    this.updateButtonState = true;
    this.spinner.show();
    this.approveMemberApplicationService
      .nomineeAdd(n)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.initializeForm();
          this.nomineeVillage = { VillageCode: 0 };
          this.getNomineeList();
          this.spinner.hide();
          this.toastr.success('Nominee Information Saved !', 'Success');
        },
        (err) => {
          this.spinner.hide();
          this.toastr.error('Something Went Wrong !', 'Error');
        }
      );
  };

    // Get Nominee List
    getNomineeList = () => {
      this.spinner.show();
      this.approveMemberApplicationService
        .getNomineeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.nomineeList = x;
            console.log('NomineeList', this.nomineeList);
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };

      // patch value
  patchNomineeValue = () => {
    console.log('Value Patch working');
    this.onPreVillage(this.nomineeList[0].PreVillageCode);
    this.nomineeForm.controls['NomineeName'].setValue(
      this.nomineeList[0].NomineeName
    );
    this.nomineeForm.controls['PreAddressLine1'].setValue(
      this.nomineeList[0].PreAddressLine1
    );
    this.nomineeForm.controls['PreTelephone'].setValue(
      this.nomineeList[0].PreTelephone
    );
    this.nomineeForm.controls['PreMobile'].setValue(
      this.nomineeList[0].PreMobile
    );
    this.nomineeForm.controls['PreEmail'].setValue(
      this.nomineeList[0].PreEmail
    );
    this.nomineeForm.controls['Relation'].setValue(
      this.nomineeList[0].Relation
    );
    this.nomineeForm.controls['SharePer'].setValue(
      this.nomineeList[0].SharePer
    );
    this.nomineeForm.controls['PreVillage'].setValue(
      this.nomineeList[0].PreVillageCode
    );
  };

  


  updateNomineeee = () => {
    if (confirm('Are you sure you want Update nominee information??')) {
      console.log('Updated');
      var n = new NomineeDataModel();
      n.AccNo = this.approveMemberApplicationService.nomineeAccNo;
      n.NomineeName = this.nomineeForm.value.NomineeName;
      n.PreAddressLine1 = this.nomineeForm.value.PreAddressLine1;
      n.PreVillage = this.nomineeForm.value.PreVillage;
      n.PreVillageCode = this.nomineeForm.value.PreVillageCode;
      n.PreTelephone = this.nomineeForm.value.PreTelephone;
      n.PreMobile = this.nomineeForm.value.PreMobile;
      n.PreEmail = this.nomineeForm.value.PreEmail;
      n.SharePer = this.nomineeForm.value.SharePer;
      n.Relation = this.nomineeForm.value.Relation;
      this.submitButtonState = false;
      this.updateButtonState = true;
      this.spinner.show();
      this.approveMemberApplicationService
        .updateNomineeInfo(n)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.initializeForm();

            this.nomineeVillage = { VillageCode: 0 };
            this.getNomineeList();
            this.spinner.hide();
            this.toastr.success('Nominee Information Updated !', 'Success');
          },
          (err) => {
            this.spinner.hide();
            this.toastr.error('Something Went Wrong !', 'Error');
          }
        );
    }
  };

  saveNomineeTemp = () => {
   console.log("this is temp nominee");
    var n = new NomineeDataModel();
    n.AccNo = this.accountOpenService.AccNo;
    n.MemNo = this.accountOpenService.MemNo;
    n.AccType = this.accountOpenService.AccType;
    n.MemType = this.accountOpenService.MemType;
    n.NomineeName = this.nomineeForm.value.NomineeName;
    n.PreAddressLine1 = this.nomineeForm.value.PreAddressLine1;
    n.PreVillage = this.nomineeForm.value.PreVillage;
    n.PreVillageCode = this.nomineeForm.value.PreVillageCode;
    n.PreTelephone = this.nomineeForm.value.PreTelephone;
    n.PreMobile = this.nomineeForm.value.PreMobile;
    n.PreEmail = this.nomineeForm.value.PreEmail;
    n.SharePer = this.nomineeForm.value.SharePer;
    n.Relation = this.nomineeForm.value.Relation;
    this.submitButtonState = false;
    this.updateButtonState = true;
    this.spinner.show();
    this.approveMemberApplicationService
      .nomineeAddTemp(n)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.initializeForm();
          this.nomineeVillage = { VillageCode: 0 };
         // this.getNomineeList();
          this.spinner.hide();
          this.toastr.success('Nominee Information Saved !', 'Success');
        },
        (err) => {
          this.spinner.hide();
          this.toastr.error('Something Went Wrong !', 'Error');
        }
      );
  };
  keyPress(event: any) {
    const pattern = /[0-9\, ]/;
    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  validation(){
    debugger
    if(this.nomineeForm.controls.PreMobile.value.length<11){
      this.toaster.error('Invalid Mobile Number !', 'Error');
      this.nomineeForm.controls['PreMobile'].setValue('')
    }
  }
  deleteNomineeee(){
    alert('On progress! Nominee Deleted!');
  }
  addressPatch(){
    alert('Address will be patch after clicking this button!');
  }
    
}
