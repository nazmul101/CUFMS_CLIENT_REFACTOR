import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import {
  IVillageDetails,
  MemberApplicationInputHelp,
  MemberApplicationModel,
} from 'src/app/modules/accounting/models/member-application.model';
import { CreateMemberDdlService } from '../../services/create-member-control-events';
import { EditMemberApplicationService } from '../../services/edit-member-application-service';
import { DatePipe } from '@angular/common';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { Store, select } from '@ngrx/store';
import { getCommonData } from 'src/app/selector/user.selectors';
import { ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';
@Component({
    selector: 'app-edit-member-application',
    templateUrl: './edit-member-application.component.html',
    styleUrls: ['./edit-member-application.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EditMemberApplicationComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: MemberApplicationInputHelp =
    new MemberApplicationInputHelp();
  public detailsData: MemberApplicationModel = new MemberApplicationModel();
  memberApplicationForm: UntypedFormGroup;
  public presentVillage: IVillageDetails;
  public permanentVillage: IVillageDetails;
  public memberName1: string;
  public memberName2: string;
  toogle: boolean = false;
  module:string = "1";
  CommonData: IApplicationCommonModel;
  constructor(
    private applicationService: MemberApplicationService,
    public datepipe: DatePipe,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private store: Store,
    private route: ActivatedRoute
  ) {
    this.presentVillage = { VillageCode: 0 };
    this.permanentVillage = { VillageCode: 0 };
  }

  getResolvedUrl(route: ActivatedRouteSnapshot): string {
    let url = route.pathFromRoot.map((v) => v.url.map((segment) => segment.toString()).join('/')).join('/');
    const queryParam = route.queryParamMap;
    if (queryParam.keys.length > 0) {
      url += '?' + queryParam.keys.map(key => queryParam.getAll(key).map(value => key + '=' + value).join('&')).join('&');
    }
    return url;
  }
  getModuleName(urlData:any){
    console.log(urlData)
    var result = '';
    for(var i=1;i<urlData.length;i++){
      if(urlData[i]=='/') return result;
      result+=urlData[i];
    }
  }
  ngOnInit(): void {
    this.initializeForm();
    this.spinner.show();
    this.applicationService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        this.memberApplicationForm.controls['MemApplicationDate'].setValue(
          data.ApplicationDate
        );
        this.spinner.hide();
      });
    this.store
      .pipe(select(getCommonData))
      .subscribe((cd: IApplicationCommonModel) => {
        this.CommonData = cd;
      });
    if (this.CommonData?.MemCollectorFlag) {
      this.memberApplicationForm
        .get('MemColCode')
        .setValidators(Validators.required);
    } else {
      this.memberApplicationForm.get('MemColCode').clearValidators();
    }
    if (this.CommonData?.MemGroupFlag) {
      this.memberApplicationForm
        .get('MemRegNo')
        .setValidators(Validators.required);
    } else {
      this.memberApplicationForm.get('MemRegNo').clearValidators();
    }
    var urlData = this.getResolvedUrl(this.route.snapshot);
    urlData = this.getModuleName(urlData);
    console.log(urlData)
    if(urlData=='booth') this.module = '3'
    else if(urlData=='accounting') this.module = '1';
  }

  private initializeForm() {
    this.memberApplicationForm = new UntypedFormGroup({
      ApplicationNo: new UntypedFormControl(''),
      MemApplicationDate: new UntypedFormControl(''),
      MemType: new UntypedFormControl('0'),
      MemTypeCode: new UntypedFormControl(''),
      MemberName: new UntypedFormControl('', [Validators.required]),
      MemberNameBang: new UntypedFormControl(''),
      FatherName: new UntypedFormControl('', [Validators.required]),
      MotherName: new UntypedFormControl('', [Validators.required]),
      SpouseName: new UntypedFormControl('', [Validators.required]),
      DateOfBirth: new UntypedFormControl(''),
      Age: new UntypedFormControl(null),
      MemColCode: new UntypedFormControl('0'),
      MemColNo: new UntypedFormControl(''),
      MemRegNo: new UntypedFormControl('0'),
      MemRegNoCode: new UntypedFormControl(''),
      Gender: new UntypedFormControl('0', [Validators.required]),
      GenderCode: new UntypedFormControl(''),
      Religion: new UntypedFormControl('0', [Validators.required]),
      ReligionCode: new UntypedFormControl(''),
      MaritalStatus: new UntypedFormControl('0', [Validators.required]),
      MaritalStatusCode: new UntypedFormControl(''),
      PlaceofBirth: new UntypedFormControl('0'),
      MemIntroMemNo: new UntypedFormControl(''),
      MemIntroMemNo2: new UntypedFormControl(''),
      PreAddressLine1: new UntypedFormControl(''),
      PreVillage: new UntypedFormControl('0'),
      PreVillageCode: new UntypedFormControl(''),
      PreTelephone: new UntypedFormControl(''),
      PreMobile: new UntypedFormControl('', [Validators.required]),
      PreEmail: new UntypedFormControl(null),
      PerAddressLine1: new UntypedFormControl(''),
      PerVillage: new UntypedFormControl('0'),
      PerVillageCode: new UntypedFormControl(''),
      NationalIdNo: new UntypedFormControl(''),
      PassportNo: new UntypedFormControl(''),
      PassportIssuePlace: new UntypedFormControl(''),
      TIN: new UntypedFormControl(''),
      MemBloodGroup: new UntypedFormControl('0'),
      IDIssueDt: new UntypedFormControl(''),
      PassportIssueDate: new UntypedFormControl(''),
      PassportExpiryDate: new UntypedFormControl(''),
      LastTaxPayDate: new UntypedFormControl(''),
      MemAnniversaryDate: new UntypedFormControl(''),
      EmployerName: new UntypedFormControl(''),
      EmployerAddress: new UntypedFormControl(''),
      Occupation: new UntypedFormControl('0'),
      Nationality: new UntypedFormControl('0'),
      MemEduQualification: new UntypedFormControl(''),
      MemFNameBang: new UntypedFormControl(''),
      MemMNameBang: new UntypedFormControl(''),
      MemSpouseNameBang: new UntypedFormControl(''),
    });
  }
  FillParmanentAddress(): void {
    if (!this.memberApplicationForm.controls['PreVillageCode'].value) {
      this.toaster.warning('Please fill Present Address First!');
      return;
    }
    this.permanentVillage = this.presentVillage;
    this.memberApplicationForm.controls['PerVillageCode'].setValue(
      this.presentVillage.VillageCode
    );
    this.memberApplicationForm.controls['PerVillage'].setValue(
      this.presentVillage.VillageCode
    );
    this.memberApplicationForm.controls['PerAddressLine1'].setValue(
      this.memberApplicationForm.controls['PreAddressLine1'].value ?? ''
    );
  }

  onApplicationNoChange(): void {
    this.applicationService
      .GetApplicationDetails(this.memberApplicationForm.value.ApplicationNo)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res.MemApplicationNo == null) {
          alert('Invalid Application No.');
          this.memberApplicationForm.controls['ApplicationNo'].setValue('');
        } else if (res.Msg != null) {
          alert(res.Msg);
          location.reload();
          return;
        } else {
          new EditMemberApplicationService(
            this.memberApplicationForm,
            this.inputHelpData
          ).setApplicationDetails(res);
          console.log('This is response', res);
          this.memberApplicationForm.controls['MemColNo'].setValue(res.MemColCode==0 ? "" : res.MemColCode);
          let dat = this.memberApplicationForm.value.DateOfBirth;
          this.onBirthDateChange(this.memberApplicationForm.value.DateOfBirth);
          this.onPreVillage(res.PreVillage);
          this.onPerVillage(res.PerVillage);
          this.getOldMemberInfo1(res.MemIntroMemNo);
          this.getOldMemberInfo2(res.MemIntroMemNo2);
        }
      });
  }

  onPreVillage(value: number): any {
    this.applicationService
      .GetVillageDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.presentVillage = res;
        this.memberApplicationForm.controls['PreVillageCode'].setValue(
          this.presentVillage.VillageCode
        );
        this.memberApplicationForm.controls['PreVillage'].setValue(
          this.presentVillage.VillageCode
        );
        document.getElementById(`PreTelephone`).focus();
      });
  }

  onPerVillage(value: number): any {
    this.applicationService
      .GetVillageDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.permanentVillage = res;
        this.memberApplicationForm.controls['PerVillageCode'].setValue(
          this.permanentVillage.VillageCode
        );
        this.memberApplicationForm.controls['PerVillage'].setValue(
          this.permanentVillage.VillageCode
        );
      });
  }

  getOldMemberInfo1(value: number): any {
    this.applicationService
      .GetOldMemberInfo(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res.MemberName != null) {
          this.memberName1 = res.MemberName;
        } else {
          this.memberApplicationForm.controls['MemIntroMemNo'].setValue('');
          this.memberName1 = '';
        }
      });
  }

  getOldMemberInfo2(value: number): any {
    this.applicationService
      .GetOldMemberInfo(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res.MemberName != null) {
          this.memberName2 = res.MemberName;
        } else {
          this.memberApplicationForm.controls['MemIntroMemNo2'].patchValue('');
          this.memberName2 = '';
        }
      });
  }

  onMemberTypeChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setMemberType(value);
    document.getElementById(`MemberName`).focus();
  }

  onGenderChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setGender(value);
    document.getElementById(`ReligionCode`).focus();
  }

  onReligionChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setReligion(value);
    document.getElementById(`MaritalStatusCode`).focus();
  }

  onMaritalStatusChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setMaritalStatus(value);
    document.getElementById(`dateFormat`).focus();
  }

  onGroupChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setMemberGroup(value);
    document.getElementById(`PreAddressLine1`).focus();
  }
  onCollectorChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setCollector(value);
  }
  onBirthDateChange(value: string) {
    if (value.toString().length > 10)
      value = this.datepipe.transform(value, 'dd/MM/yyyy');
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setAge(value);
    document.getElementById(`PlaceofBirth`).focus();
  }


  public convertDateToString(str) {
    var date = new Date(str),
      mnth = ('0' + (date.getMonth() + 1)).slice(-2),
      day = ('0' + date.getDate()).slice(-2);
    return [day, mnth, date.getFullYear()].join('/');
  }

  onCreate(): void {
    if (this.memberApplicationForm.invalid) {
      alert('Please fill all the required field!');
      return;
    }

    this.spinner.show();
    var fValue = this.memberApplicationForm.value;

    if(typeof fValue.DateOfBirth != 'string') fValue.DateOfBirth = this.convertDateToString(fValue.DateOfBirth);
    if(typeof fValue.IDIssueDt != 'string') fValue.IDIssueDt = this.convertDateToString(fValue.IDIssueDt);
    if(typeof fValue.PassportIssueDate != 'string') fValue.PassportIssueDate = this.convertDateToString(fValue.PassportIssueDate);
    if(typeof fValue.PassportExpiryDate != 'string') fValue.PassportExpiryDate = this.convertDateToString(fValue.PassportExpiryDate);
    if(typeof fValue.LastTaxPayDate != 'string') fValue.LastTaxPayDate = this.convertDateToString(fValue.LastTaxPayDate);
    if(typeof fValue.MemAnniversaryDate != 'string') fValue.MemAnniversaryDate = this.convertDateToString(fValue.MemAnniversaryDate);

    this.applicationService
      .Update(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res) => {
          if (res.Success) {
            this.spinner.hide();
            alert('Application Information Updated');
            location.reload();
          }
        },
        (err) => {
          this.spinner.hide();
          this.toaster.error('Something Went Wrong !', 'Error');
        }
      );
  }
  // Keypress event that only accept number not string

  keyPress(event: any) {
    const pattern = /[0-9\, ]/;

    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  validation() {
    if (this.memberApplicationForm.controls.PreMobile.value.length < 11) {
      alert('Invalid Mobile Number !');
      this.memberApplicationForm.controls['PreMobile'].setValue('');
    }
  }

  // Enter Key Event

  onPOBChange() {
    document.getElementById(`MemRegNoCode`).focus();
  }
  onEnterMemNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`FatherName`).focus();
  }

  onEnterFNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MotherName`).focus();
  }

  onEnterMNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`SpouseName`).focus();
  }

  onEnterSNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`GenderCode`).focus();
  }
  onEnterGenderHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`ReligionCode`).focus();
  }
  onEnterReligionHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MaritalStatusCode`).focus();
  }
  onEnterMaritalHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`dateFormat`).focus();
  }
  onEnterDOBHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PlaceofBirth`).focus();
  }

  onEnterGHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PreAddressLine1`).focus();
  }

  onEnterPreAddressLinelHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PreVillageCode`).focus();
  }

  onEnterPreTelephoneHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PreMobile`).focus();
  }

  onEnterPreMobileHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PreEmail`).focus();
  }
  onEnterPerAddressLine1Handler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PerVillageCode`).focus();
  }
  onEnterMemberNameBangHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MemFNameBang`).focus();
  }
  onEnterMemFNameBangHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MemMNameBang`).focus();
  }
  onEnterMemMNameBangHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MemSpouseNameBang`).focus();
  }
  onEnterIDNoHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PassportNo`).focus();
  }
  onEnterPassHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`PassportIssuePlace`).focus();
  }
  onEnterPassIssPHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`TIN`).focus();
  }
  onEnterTINHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`MemBloodGroup`).focus();
  }

  onEnterEmpHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`EmployerAddress`).focus();
  }

  onEnterEmpAddHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`Occupation`).focus();
  }

  onAnniversaryDateChange() {
    document.getElementById(`EmployerName`).focus();
  }
  onNationalityChange() {
    document.getElementById(`MemEduQualification`).focus();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  dateChecker(e) {
    this.toogle = true;
    if (e.target.value == 5) {
      var value = new Date(this.memberApplicationForm.value.PassportIssueDate);
      var pickedMonth = (new Date(value).getMonth() + 1).toString();
      var pickedDate = (new Date(value).getDate()).toString();
      var pickedYear = new Date(value).getFullYear() + 5;
      if (pickedMonth.length == 1) {
        pickedMonth = '0' + pickedMonth;
      }
      if(pickedDate.length ==1){
        pickedDate = '0' + pickedDate;
      }
      var expLimit = (
        pickedDate +
        '/' +
        pickedMonth +
        '/' +
        pickedYear
      ).toString();
      this.memberApplicationForm.controls['PassportExpiryDate'].setValue(
        expLimit
      );
      this.toogle = false;
      return;
    } else if (e.target.value == 10) {
      var value = new Date(this.memberApplicationForm.value.PassportIssueDate);
      var pickedMonth = (new Date(value).getMonth() + 1).toString();
      var pickedDate = (new Date(value).getDate()).toString();
      var pickedYear = new Date(value).getFullYear() + 10;
      if (pickedMonth.length == 1) {
        pickedMonth = '0' + pickedMonth;
      }
      if(pickedDate.length ==1){
        pickedDate = '0' + pickedDate;
      }
      var expLimit = (
        pickedDate +
        '/' +
        pickedMonth +
        '/' +
        pickedYear
      ).toString();
      this.memberApplicationForm.controls['PassportExpiryDate'].setValue(
        expLimit
      );
      this.toogle = false;
      return;
    }
  }
}
