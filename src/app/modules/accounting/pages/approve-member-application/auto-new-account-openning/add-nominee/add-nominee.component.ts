import { Component, OnInit, ChangeDetectionStrategy, ElementRef, QueryList, ViewChildren } from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, Observable, of, Subject } from 'rxjs';
import { catchError, first, map, switchMap, takeUntil } from 'rxjs/operators';
import {
  GenerateNewAccountModel,
  IVillageDetails,
  MemberApplicationInputHelp,
  NomineeDataModel,
} from 'src/app/modules/accounting/models/member-application.model';
import { ApproveMemberApplicationService } from 'src/app/modules/accounting/services/approve-member-application.service';
import { AccountOpenService } from 'src/app/services/account-open.service';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import {
  AccountMemberImagesService,
  MemberDocType,
  NomineeRef,
} from 'src/app/modules/accounting/services/account-member-images.service';

/** Nominee NID image chosen in the pop-up (REFACTOR Phase 4.2, new item), or the one already stored. */
interface NidSlot {
  file: Blob | null;
  fileName: string;
  preview: string | null;
  docId: number | null;
}
type NidDocType = Extract<MemberDocType, 'nid_front' | 'nid_back'>;
type PendingNid = { docType: NidDocType; file: Blob; fileName: string };
const NID_TYPES: NidDocType[] = ['nid_front', 'nid_back'];
const emptyNid = (): NidSlot => ({ file: null, fileName: '', preview: null, docId: null });

@Component({
    selector: 'app-add-nominee',
    templateUrl: './add-nominee.component.html',
    styleUrls: ['./add-nominee.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AddNomineeComponent implements OnInit {
  public inputHelpData: MemberApplicationInputHelp =
    new MemberApplicationInputHelp();

  nomineeList = [];
  nomineeIMGString: string;
  accTypeNonMemberInfo: GenerateNewAccountModel[] = [];
  newAccTypeMemberInfo: GenerateNewAccountModel[] = [];
  selectedNominee: any;
  getMemInfo: any;
  newAccType: any;
  nomineeForm: UntypedFormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public nomineeVillage: IVillageDetails;
  updateButtonState: boolean = false;
  submitButtonState: boolean = true;
  memNo: any;
  patchAdd: any;
  check: any;
  sumOfPercentage:any;
  url: any;
  msg = '';
  fileToUpload:any;
  fileHere: boolean = false;
  /** NID front / back images (stored in imagecufms.member_document, not in accnom). */
  nid: Record<NidDocType, NidSlot> = { nid_front: emptyNid(), nid_back: emptyNid() };
  @ViewChildren('nidInput') private nidInputs?: QueryList<ElementRef<HTMLInputElement>>;
  readonly nidSides: { type: NidDocType; label: string }[] = [
    { type: 'nid_front', label: 'NID image (front):' },
    { type: 'nid_back', label: 'NID image (back):' },
  ];
  private nidAfterSave: { pending: PendingNid[]; name: string } | null = null;
  private nidAfterUpdate: { pending: PendingNid[]; id: number } | null = null;

  constructor(
    private route: ActivatedRoute,
    private approveMemberApplicationService: ApproveMemberApplicationService,
    private accountOpenService: AccountOpenService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private applicationService: MemberApplicationService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    public activeModal: NgbActiveModal,
    private toaster: ToastrService,
    private memberImages: AccountMemberImagesService
  ) {
    this.nomineeVillage = { VillageCode: 0 };
  }

  ngOnInit(): void {
    this.initializeForm();
    // var NewMemNo = this.approveMemberApplicationService.NewMemNo;
    this.applicationService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
       // console.log('this is value of line 63==>', data);
      });
    this.memNo = this.approveMemberApplicationService.NewMemNo;
    this.check = this.accountOpenService.checkTemp;
   // console.log('this is check', this.check);
    // console.log(
    //   'This is member no',
    //   this.approveMemberApplicationService.NewMemNo
    // );
    // console.log(
    //   'This is acc tye',
    //   this.approveMemberApplicationService.AccType
    // );
    this.selectedNominee = null;
  }

  ngOnDestroy(): void {
    //Called once, before the instance is destroyed.
    //Add 'implements OnDestroy' to the class.
    this.selectedNominee = null;
    this.resetNid();
  }

  private initializeForm() {
    this.resetNid();
    this.nomineeForm = new UntypedFormGroup({
      Id: new UntypedFormControl(''),
      NomineeName: new UntypedFormControl(''),
      NomineeNID: new UntypedFormControl(''),
      NomineeImg: new UntypedFormControl(''),
      PreAddressLine1: new UntypedFormControl(''),
      PreVillage: new UntypedFormControl('0', [Validators.required]),
      PreVillageCode: new UntypedFormControl(''),
      PreTelephone: new UntypedFormControl(''),
      PreMobile: new UntypedFormControl(''),
      PreEmail: new UntypedFormControl(''),
      SharePer: new UntypedFormControl('', [Validators.required]),
      Relation: new UntypedFormControl('', [Validators.required]),
    });
    if( this.accountOpenService.checkTemp )
      this.getNomineeListTemp();
    else
      this.getNomineeList();
  }

  onPreVillage(value: number): any {
    this.applicationService
      .GetVillageDetails(value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.nomineeVillage = res;
       // console.log('This is line number 248', this.nomineeVillage);
        this.nomineeForm.controls['PreVillageCode'].setValue(
          this.nomineeVillage.VillageCode
        );
        this.nomineeForm.controls['PreVillage'].setValue(
          this.nomineeVillage.VillageCode
        );
      });
  }

  // to save image in database convert into base64
  selectFile(event: any) {
    if (!event.target.files.length) {
      this.msg = 'You must select an image';
      alert(this.msg);
      return;
    }
  
    const file = event.target.files[0];
    const mimeType = file.type;
  
    if (!mimeType.match(/image\/*/)) {
      this.msg = 'Only images are supported';
      alert(this.msg);
      return;
    }
  
    console.log('Original image size:', file.size / 1024 / 1024, 'MB');
  
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;
  
    img.onload = () => {
      URL.revokeObjectURL(objectUrl); // Clean up memory
  
      const maxWidth = 600;
      const maxHeight = 600;
      let { width, height } = img;
  
      // Maintain aspect ratio
      if (width > maxWidth || height > maxHeight) {
        const aspectRatio = width / height;
        if (width > height) {
          width = maxWidth;
          height = maxWidth / aspectRatio;
        } else {
          height = maxHeight;
          width = maxHeight * aspectRatio;
        }
      }
  
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);
  
      // Convert canvas to Base64 and update the preview
      this.url = canvas.toDataURL(mimeType, 0.8); // Compression quality 80%
     // console.log(this.url);
      
      canvas.toBlob((blob) => {
        if (blob) {
          console.log('Resized image size:', blob.size / 1024 / 1024, 'MB');
          this.fileToUpload = new File([blob], file.name, { type: mimeType });
          this.fileHere = true;
        }
      }, mimeType, 0.8);
    };
  }
  
  
  
  // Updated saveNominee() to use the already stored Base64 image
  saveNominee() {
    if (this.nomineeForm.invalid) {
      alert('You Must Fill Required Fields!');
      return;
    }
  
    const nomineeData: any = {
      AccNo: this.accountOpenService.AccNo,
      MemNo: this.accountOpenService.MemNo,
      AccType: this.accountOpenService.AccType,
      MemType: this.accountOpenService.MemType,
      NomineeName: this.nomineeForm.value.NomineeName,
      NomineeNID: this.nomineeForm.value.NomineeNID,
      NomineeImg: this.url ? this.url.split(',')[1] : null, // Use stored Base64 directly
      PreAddressLine1: this.nomineeForm.value.PreAddressLine1,
      PreVillage: this.nomineeForm.value.PreVillage,
      PreVillageCode: this.nomineeForm.value.PreVillageCode,
      PreTelephone: this.nomineeForm.value.PreTelephone,
      PreMobile: this.nomineeForm.value.PreMobile,
      PreEmail: this.nomineeForm.value.PreEmail,
      SharePer: this.nomineeForm.value.SharePer,
      Relation: this.nomineeForm.value.Relation
    };
  
    this.nidAfterSave = { pending: this.takePendingNid(), name: nomineeData.NomineeName };
    this.sendNomineeData(nomineeData);
  }
  
  
  sendNomineeData(nomineeData: any) {
    this.spinner.show();
    this.approveMemberApplicationService
      .nomineeAdd(nomineeData)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.initializeForm();
          this.nomineeVillage = { VillageCode: 0 };
          this.getNomineeList();
          this.spinner.hide();
          alert('Nominee Information Saved!');
          this.finishNidAfterSave();
        },
        (err) => {
          this.spinner.hide();
          this.toastr.error('Something Went Wrong!', 'Error');
        }
      );
  }
  
  

  
  
  // Get Nominee List
  getNomineeList = () => {
    if (this.accountOpenService.checkTemp) {
      this.getNomineeListTemp();
      return;
    } else {
      let data = {
        MemNo: this.accountOpenService.MemNo,
        AccType: this.accountOpenService.AccType,
        AccNo: this.accountOpenService.AccNo
      };
     // console.log('this is data', data);
      this.spinner.show();
      this.approveMemberApplicationService
        .getNomineeInfo(data)
        .pipe(first())
        .subscribe(
          (x: any) => {
            //console.log('from nominee list',x);
            
            this.spinner.hide();
            this.nomineeList = x;
           // console.log('NomineeList222',x.item.SharePer);
           // console.log('NomineeList', this.nomineeList);
            
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  };

  getNomineeListTemp = () => {
    let data = {
      MemNo: this.accountOpenService.MemNo,
      AccType: this.accountOpenService.AccType,
      AccNo: this.accountOpenService.AccNo
    };
    this.spinner.show();
    this.approveMemberApplicationService
      .getNomineeInfoTemp(data)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.nomineeList = x;
          //console.log('NomineeListTamp', this.nomineeList);
          //console.log('NomineeList222', this.nomineeList[0].SharePer);
          let listLength=this.nomineeList.length;
           this.sumOfPercentage=0;
          for(let i=0;i<listLength;i++)
          {
            this.sumOfPercentage+=this.nomineeList[i].SharePer;
          }
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // patch value
  patchNomineeValue = (item) => {
    let selectedValue = this.nomineeList.find((x) => x.Id == item.Id);
    this.nomineeIMGString = selectedValue.NomineeImg;
    this.selectedNominee = selectedValue;
    this.onPreVillage(selectedValue.PreVillageCode);
  
    //console.log('Base64 String:', this.nomineeIMGString);
  
    // Ensure proper Base64 format
    if (this.nomineeIMGString) {
      this.url = `data:image/png;base64,${this.nomineeIMGString}`;
    } else {
      this.url = ''; // Fallback if no image
    }
  
    this.nomineeForm.controls['Id'].setValue(selectedValue.Id);
    this.nomineeForm.controls['NomineeName'].setValue(selectedValue.NomineeName);
    this.nomineeForm.controls['NomineeNID'].setValue(selectedValue.NomineeNID);
    this.nomineeForm.controls['PreAddressLine1'].setValue(selectedValue.PreAddressLine1);
    this.nomineeForm.controls['PreTelephone'].setValue(selectedValue.PreTelephone);
    this.nomineeForm.controls['PreMobile'].setValue(selectedValue.PreMobile);
    this.nomineeForm.controls['PreEmail'].setValue(selectedValue.PreEmail);
    this.nomineeForm.controls['Relation'].setValue(selectedValue.Relation);
    this.nomineeForm.controls['SharePer'].setValue(selectedValue.SharePer);
    this.nomineeForm.controls['PreVillage'].setValue(selectedValue.PreVillageCode);
    
    this.updateButtonState = true;
    this.submitButtonState = false;
    this.loadNid(selectedValue.Id);
  };
  

  // update nominee info

  updateNomineeee = () => {
    this.selectedNominee = null;
    if (this.accountOpenService.checkTemp) {
      this.updateNomineeeeTemp();
      return;
    } else {
      if (confirm('Are you sure you want to update nominee information?')) {
        var n = new NomineeDataModel();
        n.AccNo = this.approveMemberApplicationService.nomineeAccNo;
        n.MemNo = this.approveMemberApplicationService.NewMemNo;
        n.AccType = this.approveMemberApplicationService.AccType;
        n.MemType = this.approveMemberApplicationService.MemType;
        n.NomineeName = this.nomineeForm.value.NomineeName;
        n.NomineeNID = this.nomineeForm.value.NomineeNID; // Added NomineeNID
        n.NomineeImg = null; // Placeholder for NomineeImg
        n.PreAddressLine1 = this.nomineeForm.value.PreAddressLine1;
        n.PreVillage = this.nomineeForm.value.PreVillage;
        n.PreVillageCode = this.nomineeForm.value.PreVillageCode;
        n.PreTelephone = this.nomineeForm.value.PreTelephone;
        n.PreMobile = this.nomineeForm.value.PreMobile;
        n.PreEmail = this.nomineeForm.value.PreEmail;
        n.SharePer = this.nomineeForm.value.SharePer;
        n.Relation = this.nomineeForm.value.Relation;
        n.Id = this.nomineeForm.value.Id;
        this.nidAfterUpdate = { pending: this.takePendingNid(), id: Number(n.Id) };
        
        this.spinner.show();
        let listLength = this.nomineeList.length;
        this.sumOfPercentage = 0;
        for (let i = 0; i < listLength; i++) {
          this.sumOfPercentage += this.nomineeList[i].SharePer;
        }
  
        if (this.fileToUpload) {
          const reader = new FileReader();
          reader.readAsDataURL(this.fileToUpload);
          reader.onload = () => {
            n.NomineeImg = (reader.result as string).split(',')[1]; // Extract base64 part
            this.sendUpdatedNomineeData(n);
           // console.log('from update nominee',n);
            
          };
        } else {
          n.NomineeImg = this.nomineeIMGString;
          this.sendUpdatedNomineeData(n);
        }
      }
    }
  };
  
  sendUpdatedNomineeData(nomineeData: any) {
    this.approveMemberApplicationService
      .updateNomineeInfo(nomineeData)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.initializeForm();
          this.nomineeVillage = { VillageCode: 0 };
          this.getNomineeList();
          this.updateButtonState = false;
          this.submitButtonState = true;
          this.spinner.hide();
          alert('Nominee Information Updated!');
          this.finishNidAfterUpdate();
        },
        (err) => {
          this.spinner.hide();
          this.toastr.error('Something Went Wrong!', 'Error');
        }
      );
  }
  

  updateNomineeeeTemp = () => {
    this.selectedNominee = null;
   // console.log("Hello TemUpdate Page!!!")
    if (confirm('Are you sure you want Update nominee information??')) {
    // console.log('Updated');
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
      n.Id = this.nomineeForm.value.Id;
      this.spinner.show();

      if(this.nomineeForm.value.SharePer=='' )
      {
        alert("Please Fillup Share Percentage!!!")
        return
      }
      this.approveMemberApplicationService
        .updateNomineeInfoTemp(n)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.initializeForm();
            this.nomineeVillage = { VillageCode: 0 };
            this.getNomineeList();
            this.updateButtonState = false;
            this.submitButtonState = true;
            this.spinner.hide();
            alert('Nominee Information Updated !');
          },
          (err) => {
            this.spinner.hide();
            this.toastr.error('Something Went Wrong !', 'Error');
          }
        );
    }
  };

  saveNomineeTemp = () => {
    this.selectedNominee = null;
    //console.log('this is temp nominee');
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
    this.spinner.show();
    if(this.sumOfPercentage>=100)
    {
      alert("Share Percentage should not over 100%")
      return
    }
    this.approveMemberApplicationService
      .nomineeAddTemp(n)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.initializeForm();
          this.nomineeVillage = { VillageCode: 0 };
          this.getNomineeList();
          this.spinner.hide();
          alert('Nominee Information Saved !');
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

  validation() {
    if (this.nomineeForm.controls.PreMobile.value.length < 11) {
      alert('Invalid Mobile Number !');
      this.nomineeForm.controls['PreMobile'].setValue('');
    }
  }
  deleteNomineeee = () => {
    this.selectedNominee = null;
    var Id = this.nomineeForm.value.Id;
    if (this.accountOpenService.checkTemp) {
      this.deleteNomineeeeTemp();
      return;
    } else {
      if (confirm('Are you sure to want to delete the information?')) {
        this.spinner.show();
        this.approveMemberApplicationService
          .deleteNomineeInfo(Id)
          .pipe(first())
          .subscribe(
            (x: any[]) => {
              this.deleteNidDocs(Number(Id));
              this.getNomineeList();
              this.initializeForm();
              this.nomineeVillage = { VillageCode: 0 };
              this.updateButtonState = false;
              this.submitButtonState = true;
              this.spinner.hide();
            },
            (err) => {
              this.toaster.error('Something Went Wrong!');
              this.spinner.hide();
            }
          );
      }
    }
  };

  deleteNomineeeeTemp = () => {
    this.selectedNominee = null;
    if (confirm('Are you sure to want to delete information?')) {
      var Id = this.nomineeForm.value.Id;
      this.spinner.show();
      this.approveMemberApplicationService
        .deleteNomineeInfoTemp(Id)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.getNomineeListTemp();
            this.initializeForm();
            this.nomineeVillage = { VillageCode: 0 };
            this.updateButtonState = false;
            this.submitButtonState = true;
            this.spinner.hide();
          },
          (err) => {
            this.toaster.error('Something Went Wrong!');
            this.spinner.hide();
          }
        );
    }
  };

  addressPatch = () => {
    var MemNo = this.approveMemberApplicationService.NewMemNo;
    this.spinner.show();
    this.approveMemberApplicationService
      .SameAdd(MemNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          //('Addreess', x);
          this.onPreVillage(x.MemPreVillage);

          this.nomineeForm.controls['PreAddressLine1'].setValue(x.MemPreAdd1);
          this.nomineeForm.controls['PreVillage'].setValue(x.MemPreVillage);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  sharePercentageCalculate(event: any) {
    var sum = 0;
    for (var i = 0; i < this.nomineeList.length; i++) {
      if( this.selectedNominee != null && this.nomineeList[i].Id == this.selectedNominee.Id )
        continue;
      sum += this.nomineeList[i].SharePer;
    }
    if (sum + Number(event.target.value) > 100) {
      alert('You can not share more than 100%');
      this.nomineeForm.controls['SharePer'].setValue('');
      return;
    }
  }
  // ---- Nominee NID front / back images (REFACTOR Phase 4.2, new item) --------------------------------
  // Stored through the member-documents API (imagecufms.member_document) with the nominee reference
  // AccType / AccNo = the values this pop-up saves the nominee with, and NomNo = the nominee's accnom Id
  // (accnom.nomno is never set by this pop-up). Uploaded after the nominee itself was saved or updated.

  /** NID images can be added on Submit, and on Update of a saved nominee (not of a temporary row). */
  get nidEnabled(): boolean {
    return this.submitButtonState || !this.accountOpenService.checkTemp;
  }

  selectNid(event: any, docType: NidDocType) {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) {
      alert('Only JPEG or PNG images are supported');
      input.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Image is too large (max 10 MB)');
      input.value = '';
      return;
    }
    const slot = this.nid[docType];
    if (slot.preview) URL.revokeObjectURL(slot.preview);
    this.nid[docType] = { file, fileName: file.name, preview: URL.createObjectURL(file), docId: slot.docId };
  }

  private resetNid() {
    if (this.nid) {
      for (const t of NID_TYPES) {
        const p = this.nid[t] && this.nid[t].preview;
        if (p) URL.revokeObjectURL(p);
      }
    }
    this.nid = { nid_front: emptyNid(), nid_back: emptyNid() };
    this.nidInputs?.forEach((el) => (el.nativeElement.value = ''));
  }

  private takePendingNid(): PendingNid[] {
    return NID_TYPES.filter((t) => !!this.nid[t].file).map((t) => ({
      docType: t,
      file: this.nid[t].file as Blob,
      fileName: this.nid[t].fileName || `${t}.jpg`,
    }));
  }

  private nidOwner(nomNo: number): { memType: number; memNo: number; ref: NomineeRef } {
    return {
      memType: Number(this.accountOpenService.MemType) || 1,
      memNo: Number(this.accountOpenService.MemNo),
      ref: {
        AccType: Number(this.accountOpenService.AccType) || 0,
        AccNo: Number(this.accountOpenService.AccNo) || 0,
        NomNo: nomNo,
      },
    };
  }

  private uploadNid(pending: PendingNid[], nomNo: number) {
    if (!pending.length) return;
    const o = this.nidOwner(nomNo);
    forkJoin(pending.map((p) => this.memberImages.uploadDocument(o.memType, o.memNo, p.docType, o.ref, p.file, p.fileName)))
      .pipe(first())
      .subscribe(
        () => this.toastr.success('NID image saved'),
        (err) => this.toastr.error('NID image was not saved. ' + (typeof err === 'string' ? err : ''), 'Error')
      );
  }

  /** After Submit: find the accnom row just saved (the save call returns no Id), then upload. */
  private finishNidAfterSave() {
    const job = this.nidAfterSave;
    this.nidAfterSave = null;
    if (!job || !job.pending.length) return;
    const data = {
      MemNo: this.accountOpenService.MemNo,
      AccType: this.accountOpenService.AccType,
      AccNo: this.accountOpenService.AccNo,
    };
    this.approveMemberApplicationService
      .getNomineeInfo(data)
      .pipe(first())
      .subscribe(
        (rows: any) => {
          const ids: number[] = (rows || [])
            .filter((r: any) => (r.NomineeName || '') === (job.name || ''))
            .map((r: any) => Number(r.Id));
          if (!ids.length) {
            this.toastr.error('NID image was not saved. Nominee not found.', 'Error');
            return;
          }
          this.uploadNid(job.pending, Math.max(...ids));
        },
        () => this.toastr.error('NID image was not saved.', 'Error')
      );
  }

  private finishNidAfterUpdate() {
    const job = this.nidAfterUpdate;
    this.nidAfterUpdate = null;
    if (job && job.id > 0) this.uploadNid(job.pending, job.id);
  }

  /** On Select of a saved nominee: show its stored NID images. */
  private loadNid(nomineeId: number) {
    this.resetNid();
    if (this.accountOpenService.checkTemp || !(Number(nomineeId) > 0)) return;
    const o = this.nidOwner(Number(nomineeId));
    for (const t of NID_TYPES) {
      this.memberImages
        .listDocuments(o.memType, o.memNo, t, o.ref)
        .pipe(
          first(),
          switchMap((docs) =>
            docs && docs.length
              ? this.memberImages.getDocumentContent(docs[0].Id).pipe(map((blob) => ({ id: docs[0].Id, blob })))
              : of(null)
          ),
          catchError(() => of(null))
        )
        .subscribe((r) => {
          if (!r || !this.selectedNominee || Number(this.selectedNominee.Id) !== Number(nomineeId)) return;
          const slot = this.nid[t];
          if (slot.file) return; // a new image was chosen meanwhile
          if (slot.preview) URL.revokeObjectURL(slot.preview);
          this.nid[t] = { file: null, fileName: '', preview: URL.createObjectURL(r.blob), docId: r.id };
        });
    }
  }

  /** After Delete of a saved nominee: remove its NID images too. */
  private deleteNidDocs(nomineeId: number) {
    if (!(nomineeId > 0)) return;
    const o = this.nidOwner(nomineeId);
    const lists: Observable<any[]>[] = NID_TYPES.map((t) =>
      this.memberImages.listDocuments(o.memType, o.memNo, t, o.ref).pipe(catchError(() => of([])))
    );
    forkJoin(lists)
      .pipe(
        first(),
        switchMap((all) => {
          const ids = ([] as any[]).concat(...all).map((d) => d.Id);
          return ids.length ? forkJoin(ids.map((id) => this.memberImages.deleteDocument(id).pipe(catchError(() => of(null))))) : of([]);
        })
      )
      .subscribe();
  }
}
