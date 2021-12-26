import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { IdDescription } from 'src/app/interfaces/id-description';
import { ApproveMemberApplicationService } from '../../../services/approve-member-application.service';
import {
  GenerateNewAccountModel,
  IVillageDetails,
  MemberApplicationInputHelp,
  MemberAutoAccountOpeningModel,
  MemberInfoForAccountOpeningModel,
  NomineeDataModel,
} from '../../../models/member-application.model';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { MemberApplicationService } from 'src/app/services/member-application.service';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AddNomineeComponent } from './add-nominee/add-nominee.component';

@Component({
  selector: 'app-auto-new-account-openning',
  templateUrl: './auto-new-account-openning.component.html',
  styleUrls: ['./auto-new-account-openning.component.css'],
})
export class AutoNewAccountOpenningComponent implements OnInit {
  module: string = '1';
  public inputHelpData: MemberApplicationInputHelp =
    new MemberApplicationInputHelp();
  updateCLick: boolean = false;
  showUpdateBtn: boolean = false;
  autoAccForm: FormGroup;
  applicationNo: any;
  applicationList = [];
  approveMemberInfo = [];
  accTypeMemberInfo = [];
  nomineeList = [];
  accTypeNonMemberInfo: GenerateNewAccountModel[] = [];
  newAccTypeMemberInfo: GenerateNewAccountModel[] = [];
  generateAccNo = [];
  intCalculationInfo: IdDescription[] = [];
  smsServiceInfo = [];
  getMemInfo: any;
  newAccType: any;
  nomineeForm: FormGroup;
  accTypeDataList: MemberAutoAccountOpeningModel[] = [];
  sentInfoData: MemberInfoForAccountOpeningModel =
    new MemberInfoForAccountOpeningModel();
  private destroy$: Subject<void> = new Subject<void>();
  public nomineeVillage: IVillageDetails;
  updateButtonState: boolean = false;
  submitButtonState: boolean = true;
  currentAccNoForNominee: any;

  constructor(
    private route: ActivatedRoute,
    private approveMemberApplicationService: ApproveMemberApplicationService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private modalService: NgbModal,
    private applicationService: MemberApplicationService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.nomineeVillage = { VillageCode: 0 };
  }

  ngOnInit(): void {
    // this.test();
    this.initializeForm();
    this.applicationService
      .getInputHelp()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.inputHelpData = data;
        console.log('this is value of line 63', data);
      });
    this.getIntCalculationDes();
    this.applicationNo = this.route.snapshot.paramMap.get('source');
    this.getApprovedMemberApplication();
    this.findMemberType();
  }

  private initializeForm() {
      (this.autoAccForm = new FormGroup({
        oldAcc: new FormControl(''),
        intFlag: new FormControl('0'),
        smsFlag: new FormControl('1'),
      }));
  }
  // Prevent for reload and close screen
  // @HostListener("window:beforeunload", ["$event"])
  // beforeUnloadHander(event) {
  //     this.codeINeedToRun();

  //     //failed attempts to prevent popup =>
  //     event.preventDefault();
  //     event.returnValue = null;
  //     window.onbeforeunload = function () {
  //         return null;
  //     };
  //     event.stopPropagation();
  // }
  // codeINeedToRun(){
  //   console.log("Hello");
  // }

  // Get Member Approve Application information
  getApprovedMemberApplication = () => {
    this.spinner.show();
    this.approveMemberApplicationService
      .getApprovedMemberApplication()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.applicationList = x;
          console.log('This is applcation list', this.applicationList);
          this.findMemberType();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  findMemberType = () => {
    let selectedCode = this.applicationList.find(
      (x) => x.MemApplicationNo == this.applicationNo
    );
    this.approveMemberInfo = selectedCode;
    if (selectedCode.MemType == '1') {
      this.getAccTypeMemberInfo();
    } else {
      this.getAccTypeNonMemberInfo();
    }
    console.log('This is approve member info---->', this.approveMemberInfo);
  };

  getAccTypeMemberInfo = () => {
    this.spinner.show();
    this.approveMemberApplicationService
      .getAccTypeMemApplication()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.accTypeMemberInfo = x;
          this.newAccTypeMemberInfo = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  getAccTypeNonMemberInfo = () => {
    this.spinner.show();
    this.approveMemberApplicationService
      .getAccTypeNonMemApplication()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.accTypeNonMemberInfo = x;
          this.newAccTypeMemberInfo = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Get Int Calculation Description
  getIntCalculationDes = () => {
    this.spinner.show();
    this.approveMemberApplicationService
      .getIntCalculationDes()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.intCalculationInfo = x;
          console.log('This is value of line 85', x);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Sent Acctype data

  postAcctype(data: any) {
    this.showUpdateBtn = true;
    this.newAccType = data;
    let selectedCode = this.accTypeDataList.find(
      (x) => x.AccType == data.AccType
    );
    if (!selectedCode) {
      this.accTypeDataList.push(data);
    } else {
      this.accTypeDataList = this.accTypeDataList.filter(
        (item) => item != data
      );
    }
    console.log('This is checked value', this.accTypeDataList);
  }

  // Sent Data to backend

  postAllMeminfo() {
    this.sentInfoData.OldAccNo = this.autoAccForm.value.oldAcc;
    this.sentInfoData.IntFlag = this.autoAccForm.value.intFlag;
    this.sentInfoData.SmsFlag = this.autoAccForm.value.smsFlag;
    this.updateCLick = true;
    this.getMemInfo = this.approveMemberApplicationService.getInformation();
    this.SaveData();
    this.newAccountNumberGenerate();
  }

  newAccountNumberGenerate() {
    console.log('this is value of line no 118', this.getMemInfo);
    for (let i = 0; i < this.accTypeDataList.length; i++) {
      this.sentInfoData.AccType = this.accTypeDataList[i].AccType;
      this.sentInfoData.MemNo = this.getMemInfo.MemNo;
      this.sentInfoData.MemType = this.getMemInfo.MemType;
      console.log('Sent info Data', this.sentInfoData);

      this.approveMemberApplicationService
        .postMemInfo(this.sentInfoData)
        .pipe(first())
        .subscribe(
          (x: any) => {
            console.log('This is value of line number 130', x);
            for (let j = 0; j < this.newAccTypeMemberInfo.length; j++) {
              if (
                this.newAccTypeMemberInfo[j].AccType ==
                  this.accTypeDataList[i].AccType &&
                (this.newAccTypeMemberInfo[j].NewAccNo == null ||
                  this.newAccTypeMemberInfo[j].NewAccNo == 0)
              ) {
                this.newAccTypeMemberInfo[j].NewAccNo = Number(x);
              } else if (this.newAccTypeMemberInfo[j].NewAccNo != null) {
              } else {
                this.newAccTypeMemberInfo[j].NewAccNo = 0;
              }
            }
            console.log('This is Account no', x);
            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  }



  SaveData = () => {
    console.log('This is accountlist', this.accTypeDataList);
    console.log('This is getinfo', this.getMemInfo);
    for (let i = 0; i < this.accTypeDataList.length; i++) {
      this.sentInfoData.AccType = this.accTypeDataList[i].AccType;
      this.sentInfoData.MemNo = this.getMemInfo.MemNo;
      this.sentInfoData.MemType = this.getMemInfo.MemType;
      this.sentInfoData.MemApplicationDate = this.getMemInfo.MemApplicationDate;
      console.log('Sent info Data', this.sentInfoData);
      // var AccSataSent = new AccDataSentModel();
      // AccSataSent.AccType = this.accTypeDataList[i].AccType;
      // AccSataSent.MemNo = this.getMemInfo.MemNo;
      // AccSataSent.MemType = this.getMemInfo.MemType;
      this.spinner.show();
      this.approveMemberApplicationService
        .saveAccData(this.sentInfoData)
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  };

  callNomineeModal(event:any) {
    this.approveMemberApplicationService.nomineeAccNo = event.target.value;
    const modalRef = this.modalService.open(AddNomineeComponent,
      { size: 'lg', backdrop: 'static', keyboard: false, windowClass:'my-modal' });
  }
}
