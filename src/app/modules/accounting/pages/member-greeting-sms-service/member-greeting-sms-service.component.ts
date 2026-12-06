import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { GreetingSMSInfoService } from 'src/app/services/greetings-sms.service';
import { GreetingsSMSPageLoadModel } from '../../models/greetings-sms.model';
import { MobileSmsService } from '../../services/mobile-sms.service';

@Component({
    selector: 'app-member-greeting-sms-service',
    templateUrl: './member-greeting-sms-service.component.html',
    styleUrls: ['./member-greeting-sms-service.component.css', '../_special-function.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MemberGreetingSmsServiceComponent implements OnInit {
  accTypeList: any;
  collectorCodeList: any;
  groupNameList: any;
  warningMessage: string = '';
  processDate: any;
  greetingSMSForm: UntypedFormGroup;
  isDisableCollector: boolean = true;
  isDisableGroup: boolean = true;
  SHowGrid: boolean = false;
  GridData: any[] = [];
  count: number = 0;
  PhoneNumArr: any[] = [];
  selectAllCheckboxState: boolean = false; // 2 May 24 Declare for Select all functionality
  AllMemberNoArr: any[] = [];
  AllMemberNo: string = '';
  AllNumber: string = '';
  modelDataSMS: any = {};

  public pageLoadData: GreetingsSMSPageLoadModel = new GreetingsSMSPageLoadModel();

  constructor(
    private mobileSmsService: MobileSmsService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private router: Router,
    private greetingSMSInfoService: GreetingSMSInfoService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm() {
    this.greetingSMSForm = new UntypedFormGroup({
      CollectorCode: new UntypedFormControl(''),
      CollectorCodeDDL: new UntypedFormControl('0'),
      GroupName: new UntypedFormControl(''),
      GroupNameDDL: new UntypedFormControl('0'),
      GreetingSMS: new UntypedFormControl(''),
      GreetingsRb: new UntypedFormControl('0'),
    });
    this.greetingSMSForm.controls['CollectorCode'].disable();
    this.greetingSMSForm.controls['GroupName'].disable();
    this.greetingSMSForm.controls['CollectorCodeDDL'].disable();
    this.greetingSMSForm.controls['GroupNameDDL'].disable();
    this.pageLoad();
  }

  pageLoad() {
    this.spinner.show();
    this.greetingSMSInfoService
      .GetInputHelpData()
      .pipe(first())
      .subscribe((x: any) => {
        console.log('Alll Data--->', x);
        this.pageLoadData = x;
        this.spinner.hide();
      });
  }

  changeCheckGroup() {
    if (this.isDisableGroup == true) {
      this.isDisableGroup = false;
      this.greetingSMSForm.controls['GroupName'].enable();
      this.greetingSMSForm.controls['GroupNameDDL'].enable();
    } else {
      this.isDisableGroup = true;
      this.greetingSMSForm.controls['GroupName'].disable();
      this.greetingSMSForm.controls['GroupNameDDL'].disable();
      this.greetingSMSForm.controls['GroupName'].setValue('');
      this.greetingSMSForm.controls['GroupNameDDL'].setValue('0');
    }
  }

  changeCheckCollector() {
    if (this.isDisableCollector == true) {
      this.isDisableCollector = false;
      this.greetingSMSForm.controls['CollectorCode'].enable();
      this.greetingSMSForm.controls['CollectorCodeDDL'].enable();
    } else {
      this.isDisableCollector = true;
      this.greetingSMSForm.controls['CollectorCode'].disable();
      this.greetingSMSForm.controls['CollectorCodeDDL'].disable();
      this.greetingSMSForm.controls['CollectorCode'].setValue('');
      this.greetingSMSForm.controls['CollectorCodeDDL'].setValue('0');
    }
  }

  CollectorCodeChange() {
    this.greetingSMSForm.controls['CollectorCodeDDL'].setValue(
      this.greetingSMSForm.value.CollectorCode
    );
  }

  CollectorCodeDDLChange() {
    this.greetingSMSForm.controls['CollectorCode'].setValue(
      this.greetingSMSForm.value.CollectorCodeDDL
    );
  }

  GroupCodeChange() {
    this.greetingSMSForm.controls['GroupNameDDL'].setValue(
      this.greetingSMSForm.value.GroupName
    );
  }

  GroupCodeDDLChange() {
    this.greetingSMSForm.controls['GroupName'].setValue(
      this.greetingSMSForm.value.GroupNameDDL
    );
  }

  GenerateSms() {
    this.spinner.show();

    let modelData: any = {};
    if (this.isDisableCollector) {
      modelData.colCode = 0;
    } else {
      modelData.colCode = this.greetingSMSForm.value.CollectorCode;
    }

    if (this.isDisableGroup) {
      modelData.groupCode = 0;
    } else {
      modelData.groupCode = this.greetingSMSForm.value.GroupName;
    }

    modelData.rbValue = this.greetingSMSForm.value.GreetingsRb;
    modelData.ChbCol = this.isDisableCollector;
    modelData.ChbGrp = this.isDisableGroup;

    this.greetingSMSInfoService
      .GenerateSMSData(modelData)
      .pipe(first())
      .subscribe((data: any) => {
        console.log('GenerateData', data);
        if (data.count == 0) {
          alert('There Is No Member To Wish Today!!!');
          this.spinner.hide();
          location.reload();
          return;
        }
        this.spinner.hide();
        this.GridData = data.SMSGenerateData;
      });
  }

  checkLenfth(){
    const text = this.greetingSMSForm.get('GreetingSMS')?.value || '';
    if (text.length >= 300) {
      //console.log('from length',text.length);
      
      this.warningMessage = '⚠️ Warning: Character limit exceeded (300 characters max).';
    } else {
      //console.log('from length',text.length);
      this.warningMessage = '';
    }
  }
  // public CheckMethod(data: any) {
  //   //new start
  //   this.AllNumber = '';

  //   if (data.TrackFlag == 0) {
  //     data.TrackFlag = 1;
  //     this.PhoneNumArr.push(data.MobileNo);
  //   } else {
  //     data.TrackFlag = 0;
  //     this.PhoneNumArr = this.PhoneNumArr.filter((x) => x != data.MobileNo);
  //     console.log('PhoneNumber------', this.PhoneNumArr);
      
  //   }

  //   console.log('data------', data);
  //   console.log('PhoneNumber------', this.PhoneNumArr);
  // }


// 3 May 24 Modified for select all
  public CheckMethod(data: any) {
    // Toggle TrackFlag
    data.TrackFlag = data.TrackFlag === 0 ? 1 : 0;
  
    if (data.TrackFlag === 1) {
      // 3 May 24 If the checkbox is checked, add the phone number to PhoneNumArr
      this.PhoneNumArr.push(data.MobileNo);
      this.AllMemberNoArr.push(data.MemberNo);
    } else {
      // 3 May 24 If the checkbox is unchecked, remove the phone number from PhoneNumArr
      const index = this.PhoneNumArr.indexOf(data.MobileNo);
      if (index !== -1) {
        this.PhoneNumArr.splice(index, 1);
      }
    }
  
    console.log('data------', data);
    console.log('PhoneNumber------', this.PhoneNumArr);
    console.log('MemberNo-------',this.AllMemberNoArr);
    
  }
  
  // 2 May 24 Added for select all check boxes
  selectAllCheckboxes(event: any) {
    const isChecked = event.target.checked;
    if (isChecked) {
      // Select all checkboxes
      this.PhoneNumArr = this.GridData.map(item => item.MobileNo);
      console.log('phonenumber', this.PhoneNumArr); 
    } else {
      // Unselect all checkboxes
      this.GridData.forEach(item => {
        if (item.SelectFlag === 1) {
          const index = this.PhoneNumArr.indexOf(item.MobileNo);
          if (index !== -1) {
            this.PhoneNumArr.splice(index, 1);
            console.log('phonenumber', this.PhoneNumArr);
          }
        }
      });
    }
    this.selectAllCheckboxState = isChecked;
    // Update SelectFlag and TrackFlag of each item in GridData
    this.GridData.forEach(item => {
      item.SelectFlag = isChecked ? 1 : 0;
      item.TrackFlag = isChecked ? 1 : 0; // Update TrackFlag accordingly
    });
  }

  public SaveSMS() {
    console.log('Hello!!');
    this.greetingSMSInfoService
      .SaveGreetingSMS(this.GridData)
      .pipe(first())
      .subscribe((data: any) => {
        this.GridData = data.SMSGenerateData;
        console.log('After2ndModification---->', this.GridData);
      });
  }

  public SendSMS() {
    this.spinner.show();
    this.AllNumber = '';
    //new start
    for (let i = 0; i < this.PhoneNumArr.length; i++) {
      this.AllNumber += this.PhoneNumArr[i] + ',';
    }
    //new end
    // 29/4/25 join memberNo ar string
    this.AllMemberNo = this.AllMemberNoArr.join(',');
    
    console.log('String Number::->', this.AllNumber);
    var fValue = this.greetingSMSForm.value.GreetingSMS;
    var message;
    if (fValue == '') {
      message = '';
    } else {
      message = fValue;
    }

    this.modelDataSMS = {};
    this.modelDataSMS.Message = message;
    this.modelDataSMS.AllNumber = this.AllNumber;
    this.modelDataSMS.AllMemberNo = this.AllMemberNo;
    console.log('This is data =>>', this.modelDataSMS);

    this.greetingSMSInfoService
      .SendGreetingSMS(this.modelDataSMS)
      .pipe(first())
      .subscribe((data: any) => {
        if (data.Success) {
          this.spinner.hide();
          this.AllNumber = '';
          this.modelDataSMS.AllNumber = '';
          console.log(data.SuccessMessage);
          alert(data.SuccessMessage);
        } else {
          this.spinner.hide();
          this.AllNumber = '';
          this.modelDataSMS.AllNumber = '';
          console.log(data.SuccessMessage);
          alert(data.SuccessMessage);
        }
      });
  }
}
