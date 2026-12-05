import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  Router,
} from '@angular/router';
import { select, Store } from '@ngrx/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom, Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { IApplicationCommonModel } from 'src/app/Models/Common.model';
import { getCommonData } from 'src/app/selector/user.selectors';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { OpenMemberInformationService } from 'src/app/services/open-member-information.service';
import {
  IVillageDetails,
  MemberApplicationInputHelp,
  MemberApplicationModel,
  OldMemberInfo,
} from '../../models/member-application.model';
import { AccountingService } from '../../services/accounting.service';
import { ApproveMemberApplicationService } from '../../services/approve-member-application.service';
import { CreateMemberDdlService } from '../../services/create-member-control-events';
import { MemberImageKind, MemberImagesService } from 'src/app/services/member-images.service';

/** A photo / signature / card chosen in the new image panel, uploaded after a successful Submit. */
interface PendingImage {
  file: File;
  url: string;
}

@Component({
    selector: 'app-open-member-informations',
    templateUrl: './open-member-informations.component.html',
    styleUrls: ['./open-member-informations.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class OpenMemberInformationsComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData: MemberApplicationInputHelp =
    new MemberApplicationInputHelp();
  public detailsData: MemberApplicationModel = new MemberApplicationModel();
  memberApplicationForm: UntypedFormGroup;
  public presentVillage: IVillageDetails;
  public permanentVillage: IVillageDetails;
  public OldMemberInfo: OldMemberInfo;
  public memberName1: string;
  public memberName2: string;
  toogle: boolean = false;
  module: string = '1';
  LastMemNo: string = '';
  mem: boolean = false;
  nonmem: boolean = false;
  intial: boolean = true;
  CommonData: IApplicationCommonModel;
  tabularData: boolean = false;
  relationInfo = [];
  memInfoList = [];
  allInfo = [];
  ManualFlag:boolean;
  /** Visible tab (replaces the old Bootstrap data-toggle tabs; same 5 tabs, same panes). */
  activeTab: 'present' | 'permanent' | 'other' | 'bangla' | 'relation' = 'present';

  // ---- new (Phase 3): photo / signature / card panel
  readonly imageSlots: { kind: MemberImageKind; title: string; prompt: string }[] = [
    { kind: 'photo', title: 'Photo', prompt: 'Drop photo or click to choose' },
    { kind: 'signature', title: 'Signature', prompt: 'Drop signature image' },
    { kind: 'card', title: 'Member card', prompt: 'Drop card image (front)' },
  ];
  images: { [K in MemberImageKind]?: PendingImage } = {};
  imageErrors: { [K in MemberImageKind]?: string } = {};
  dragOver: MemberImageKind | null = null;
  static readonly maxImageBytes = 10 * 1024 * 1024; // API request limit (docs/api/member-images.md)

  constructor(
    private memberImagesService: MemberImagesService,
    private accountingService: AccountingService,
    private applicationService: MemberApplicationService,
    private openMemberInformationService: OpenMemberInformationService,
    public datepipe: DatePipe,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private store: Store,
    private route: ActivatedRoute,
    private router: Router,
    private approveMemberApplicationService: ApproveMemberApplicationService
  ) {
    this.presentVillage = { VillageCode: 0 };
    this.permanentVillage = { VillageCode: 0 };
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
  ngOnInit(): void {
    this.tabularData = false;
    this.initializeForm();
    this.spinner.show();
    this.applicationService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log("HelllpData--->",data)
        this.memberApplicationForm.controls['ApplicationDate'].setValue(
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
    console.log(urlData);
    if (urlData == 'booth') this.module = '3';
    else if (urlData == 'accounting') this.module = '1';
    this.getRelationInformation();
  }
  getModuleName(urlData: any) {
    console.log(urlData);
    var result = '';
    for (var i = 1; i < urlData.length; i++) {
      if (urlData[i] == '/') return result;
      result += urlData[i];
    }
  }

  private initializeForm() {
    this.memberApplicationForm = new UntypedFormGroup({
      ApplicationDate: new UntypedFormControl(''),
      MemType: new UntypedFormControl('0'),
      MemTypeCode: new UntypedFormControl(''),
      MemberName: new UntypedFormControl('', [Validators.required]),
      MemberNameBang: new UntypedFormControl(''),
      FatherName: new UntypedFormControl('', [Validators.required]),
      MotherName: new UntypedFormControl('', [Validators.required]),
      SpouseName: new UntypedFormControl(''),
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
      RelationMemberNo: new UntypedFormControl(''),
      MemRelationType: new UntypedFormControl('0'),
    });
    this.memberApplicationForm.controls['ApplicationDate'].setValue(
      this.inputHelpData.ApplicationDate
    );
    this.intial = true;
  }

  ngOnDestroy(): void {
    this.clearAllImages();
    this.destroy$.next();
    this.destroy$.complete();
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
      });
    document.getElementById(`PreMobile`).focus();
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
      document.getElementById(`MemIntroMemNo2`).focus();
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
      document.getElementById(`NationalIdNo`).focus();
  }
  getLastMemNO(value: any): any {
    this.openMemberInformationService
      .getMemNo(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res != null) {
          this.LastMemNo = res.toString();
        } else {
          this.LastMemNo = '';
        }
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

  onMemberTypeChange(value: number): any {
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setMemberType(value);
    if (value == 1) {
      this.mem = true;
      this.nonmem = false;
      this.intial = false;
    } else if (value == 2) {
      this.nonmem = true;
      this.mem = false;
      this.intial = false;
    }
    this.getLastMemNO(value);
    if(this.memberApplicationForm.controls['MemTypeCode'].value=='')
    {
      document.getElementById(`MemTypeCode`).focus();
      return

    }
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
    document.getElementById(`PlaceofBirth`).focus();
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
    value = this.datepipe.transform(value, 'dd/MM/yyyy');
    new CreateMemberDdlService(
      this.memberApplicationForm,
      this.inputHelpData
    ).setAge(value);
    document.getElementById(`GenderCode`).focus();
  }
  onPOBChange() {
    document.getElementById(`MemIntroMemNo`).focus();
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

  onCreate(): void {
    if (this.memberApplicationForm.invalid) {
      alert('Please fill all the required field!');
      return;
    }
    this.spinner.show();
    var fValue = this.memberApplicationForm.value;
    fValue.MemberNo = +this.LastMemNo + 1;
    fValue.RelaMemNo = this.memberApplicationForm.value.RelationMemberNo;
    console.log('---', this.memInfoList);
    fValue.RelaMemType =
      this.memInfoList.length == 0 ? 0 : this.memInfoList[0].MemType;

      if(fValue.MemTypeCode==1 && fValue.Age<18)
      {
        alert("For Member Age Cannot Be Less Than 18");
        this.spinner.hide();
        document.getElementById(`dateFormat`).focus();
        return;

      }
      // else if(fValue.MemTypeCode==2 && fValue.Age>18)
      // {
      //   alert("For Non Member Age Cannot Be Greater Than 18");
      //   this.spinner.hide();
      //   document.getElementById(`dateFormat`).focus();
      //   return;
      // }
    fValue.MemRelationType = this.memberApplicationForm.value.MemRelationType;
    let selectedCode = this.relationInfo.find(
      (x) => x.Id == this.memberApplicationForm.value.MemRelationType
    );
    console.log('this is selected code', selectedCode);
    if (selectedCode != null) {
      fValue.MemRelDesc = selectedCode.Description;
    } else {
      fValue.MemRelDesc = '';
    }
    console.log('this is fvalue', fValue);
    this.openMemberInformationService
      .Insert(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res) => {
          this.spinner.hide();
          console.log('AllResponse Data:::--->>', res);
          // new (Phase 3): upload the chosen images for the member just created; starts before the
          // (blocking) alert so the requests run while it is open
          const uploads = this.uploadPendingImages(+(fValue.MemType || fValue.MemTypeCode), fValue.MemberNo);
          alert('Generated New Member No ' + fValue.MemberNo);
          this.openMemberInformationService.MemNo = fValue.MemberNo;
          this.openMemberInformationService.MemType = fValue.MemTypeCode;
          this.approveMemberApplicationService.NewMemNo = fValue.MemberNo;
          this.approveMemberApplicationService.MemType = fValue.MemTypeCode;
          this.initializeForm();
          uploads.then(() => {
            setTimeout(() => {
              this.router.navigate([
                'accounting/open-member-information-auto-acc',
              ]);
            }, 1000);
          });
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
      return;
    }
  }
  dateChecker(e) {
    this.toogle = true;
    if (e.target.value == 5) {
      var value = new Date(this.memberApplicationForm.value.PassportIssueDate);
      var pickedMonth = (new Date(value).getMonth() + 1).toString();
      var pickedDate = new Date(value).getDate().toString();
      var pickedYear = new Date(value).getFullYear() + 5;
      if (pickedMonth.length == 1) {
        pickedMonth = '0' + pickedMonth;
      }
      if (pickedDate.length == 1) {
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
      document.getElementById(`PassportIssuePlace`).focus();
      return;
    } else if (e.target.value == 10) {
      var value = new Date(this.memberApplicationForm.value.PassportIssueDate);
      var pickedMonth = (new Date(value).getMonth() + 1).toString();
      var pickedDate = new Date(value).getDate().toString();
      var pickedYear = new Date(value).getFullYear() + 10;
      if (pickedMonth.length == 1) {
        pickedMonth = '0' + pickedMonth;
      }
      if (pickedDate.length == 1) {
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
      document.getElementById(`PassportIssuePlace`).focus();
      return;
    }
  }
  // Datevalidation() {
  //   var value = new Date(this.memberApplicationForm.value.PassportExpiryDate);
  //   var pickedYear = new Date(value).getFullYear();
  //   var EpickedMonth = new Date(value).getMonth();
  //   var EpickedDate = new Date(value).getDate();
  //   if (pickedYear > this.expLimit) {
  //     alert('Passport Expired Year Limit Exists');
  //     this.memberApplicationForm.value.PassportExpiryDate = 0;
  //     return;
  //   } else if (pickedYear > this.expLimit && EpickedMonth > this.pickedMonth) {
  //     alert('Passport Expired Year Limit Exists');
  //     return;
  //   } else if (
  //     pickedYear > this.expLimit &&
  //     EpickedMonth > this.pickedMonth &&
  //     EpickedDate > this.pickedDate
  //   ) {
  //     alert('Passport Expired Year Limit Exists');
  //     return;
  //   }
  // }

  // Enter Key Event

  onEnterMemNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if(this.memberApplicationForm.controls['MemberName'].value=='')
    {
      document.getElementById(`MemberName`).focus();
      return

    }
    document.getElementById(`FatherName`).focus();
  }

  onEnterFNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if(this.memberApplicationForm.controls['FatherName'].value=='')
    {
      document.getElementById(`FatherName`).focus();
      return

    }
    document.getElementById(`MotherName`).focus();
  }

  onEnterMNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if(this.memberApplicationForm.controls['MotherName'].value=='')
    {
      document.getElementById(`MotherName`).focus();
      return

    }
    document.getElementById(`SpouseName`).focus();
  }

  onEnterSNameHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    // if(this.memberApplicationForm.controls['SpouseName'].value=='')
    //  {
    //    document.getElementById(`SpouseName`).focus();
    //    return

    //  }
    document.getElementById(`dateFormat`).focus();
  }
  onEnterGenderHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`ReligionCode`).focus();
  }
  onEnterReligionHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if(this.memberApplicationForm.controls['ReligionCode'].value=='')
    {
      document.getElementById(`ReligionCode`).focus();
      return

    }
    document.getElementById(`MaritalStatusCode`).focus();
  }
  onEnterMaritalHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    if(this.memberApplicationForm.controls['MaritalStatusCode'].value=='')
    {
      document.getElementById(`MaritalStatusCode`).focus();
      return

    }
    document.getElementById(`PlaceofBirth`).focus();
  }

  onEnterDOBHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;

    if(this.memberApplicationForm.controls['DateOfBirth'].value=='')
    {
      document.getElementById(`dateFormat`).focus();
      return

    }
    document.getElementById(`GenderCode`).focus();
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
    if(this.memberApplicationForm.controls['PreMobile'].value=='')
    {
      document.getElementById(`PreMobile`).focus();
      return

    }
    document.getElementById(`PreEmail`).focus();
  }
  emailHandler(e:KeyboardEvent)
  {
    if (e.keyCode != 13) return;
    document.getElementById(`submitBtn`).focus();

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
    document.getElementById(`PreAddressLine1`).focus();
  }
  addLine(e:KeyboardEvent)
  {
    if (e.keyCode != 13) return;
    document.getElementById(`PreMobile`).focus();
  }
  onEnterPassHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`dateFormatP`).focus();
  }
  onEnterPassIssPHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`TIN`).focus();
  }
  onEnterTINHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`dateFormatLT`).focus();
  }


  introduceMem1(e:KeyboardEvent)
  {
    if (e.keyCode != 13) return;
    document.getElementById(`MemIntroMemNo2`).focus();

  }
  introduceMem2(e:KeyboardEvent)
  {
    if (e.keyCode != 13) return;
    document.getElementById(`NationalIdNo`).focus();

  }

  onEnterEmpHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`EmployerAddress`).focus();
  }

  onEnterEmpAddHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`Occupation`).focus();
  }
  onTaxDateChange() {
    document.getElementById(`MemBloodGroup`).focus();
  }

  onBloodGroupChange(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`dateFormatDOA`).focus();
  }
  onBloodChange() {
    document.getElementById(`dateFormatDOA`).focus();
  }
  onAnniversaryDateChange() {
    document.getElementById(`EmployerName`).focus();
  }
  onNationalityChange() {
    document.getElementById(`MemEduQualification`).focus();
  }
  OnOccupation() {
    document.getElementById(`Nationality`).focus();
  }

  // Get Member Info
  getMemInformation = () => {
    var fValue = this.memberApplicationForm.value;
    fValue.MemberNo = +this.LastMemNo + 1;
    // if (
    //   this.memberApplicationForm.value.MemberNo ==
    //   this.memberApplicationForm.value.RelationMemberNo
    // ) {
    //   alert('Member Relation No and Member No Cannot be Same');
    //   this.memberApplicationForm.controls['RelationMemberNo'].setValue('');
    //   return;
    // }
    this.spinner.show();
    this.accountingService
      .GetMemInformation(this.memberApplicationForm.value.RelationMemberNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          console.log('This is response of x', x);
          this.memInfoList = x;
          this.getRelationInformation();
          if (x[0].Message != null) {
            alert(x[0].Message);
            this.memberApplicationForm.controls['RelationMemberNo'].setValue(
              ''
            );
          }
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  getRelationInformation = () => {
    this.spinner.show();
    this.accountingService
      .getRelationInfo(this.memberApplicationForm.value.RelationMemberNo)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.relationInfo = x;
          console.log('This is relation information', this.relationInfo);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  getAllInformation = () => {
    var fValue = this.memberApplicationForm.value;
    fValue.MemberNo = +this.LastMemNo + 1;
    this.spinner.show();
    this.accountingService
      .getAllInformation(this.memberApplicationForm.value.MemberNo)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.allInfo = x;
          console.log('This is relation information', this.allInfo);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  viewTable() {
    this.tabularData = true;
  }

  // ---- new (Phase 3): photo / signature / card panel

  onImageChosen(event: Event, kind: MemberImageKind): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    input.value = ''; // choosing the same file again fires change again
    if (file) this.setImage(kind, file);
  }

  onImageDragOver(event: DragEvent, kind: MemberImageKind): void {
    event.preventDefault();
    this.dragOver = kind;
  }

  onImageDrop(event: DragEvent, kind: MemberImageKind): void {
    event.preventDefault();
    this.dragOver = null;
    const file = event.dataTransfer?.files && event.dataTransfer.files[0];
    if (file) this.setImage(kind, file);
  }

  /** Preview only; nothing is sent until Submit succeeds. The server checks and resizes again. */
  setImage(kind: MemberImageKind, file: File): void {
    this.imageErrors[kind] = undefined;
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      this.imageErrors[kind] = 'Only JPEG or PNG images.';
      return;
    }
    if (file.size > OpenMemberInformationsComponent.maxImageBytes) {
      this.imageErrors[kind] = 'The file is larger than 10 MB.';
      return;
    }
    this.clearImage(kind);
    this.images[kind] = { file, url: URL.createObjectURL(file) };
  }

  clearImage(kind: MemberImageKind): void {
    const img = this.images[kind];
    if (img) URL.revokeObjectURL(img.url);
    this.images[kind] = undefined;
  }

  private clearAllImages(): void {
    this.imageSlots.forEach((s) => this.clearImage(s.kind));
    this.imageErrors = {};
  }

  /** Uploads the chosen images one after the other; resolves when all are done (errors are reported, not thrown). */
  private async uploadPendingImages(memType: number, memNo: number): Promise<void> {
    const pending = this.imageSlots.filter((s) => this.images[s.kind]).map((s) => ({ slot: s, img: this.images[s.kind] }));
    if (!pending.length || !memType || !memNo) {
      this.clearAllImages();
      return;
    }
    this.spinner.show();
    const failed: string[] = [];
    for (const p of pending) {
      try {
        await firstValueFrom(this.memberImagesService.uploadImage(memType, memNo, p.slot.kind, p.img.file, p.img.file.name));
      } catch {
        failed.push(p.slot.title);
      }
    }
    this.spinner.hide();
    this.clearAllImages();
    if (failed.length) {
      this.toaster.error(`Member ${memNo} saved, but ${failed.join(', ')} could not be uploaded.`, 'Error');
    }
  }
}
