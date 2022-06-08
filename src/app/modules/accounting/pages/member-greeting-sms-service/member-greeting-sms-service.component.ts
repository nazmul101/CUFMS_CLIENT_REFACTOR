import { analyzeAndValidateNgModules } from '@angular/compiler';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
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
  styleUrls: ['./member-greeting-sms-service.component.css'],
})
export class MemberGreetingSmsServiceComponent implements OnInit {
  accTypeList: any;
  collectorCodeList: any;
  groupNameList: any;
  processDate: any;
  greetingSMSForm: FormGroup;
  isDisableCollector: boolean = true;
  isDisableGroup: boolean = true;
  SHowGrid:boolean=false;
  GridData:any[]=[];
  public pageLoadData:GreetingsSMSPageLoadModel=new GreetingsSMSPageLoadModel();

  constructor(
    private mobileSmsService: MobileSmsService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private router: Router,
    private greetingSMSInfoService:GreetingSMSInfoService,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm() {
    this.greetingSMSForm = new FormGroup({
      CollectorCode: new FormControl(''),
      CollectorCodeDDL:new FormControl('0'),
      GroupName: new FormControl(''),
      GroupNameDDL:new FormControl('0'),
    });
    this.greetingSMSForm.controls['CollectorCode'].disable();
    this.greetingSMSForm.controls['GroupName'].disable();
    this.greetingSMSForm.controls['CollectorCodeDDL'].disable();
    this.greetingSMSForm.controls['GroupNameDDL'].disable();
    this.pageLoad();
  }

  pageLoad() {
    this.spinner.show();
    this.greetingSMSInfoService.GetInputHelpData()
      .pipe(first())
      .subscribe((x: any) => {
        console.log("Alll Data--->",x)
        this.pageLoadData=x;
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

  CollectorCodeChange()
  {
    this.greetingSMSForm.controls['CollectorCodeDDL'].setValue(this.greetingSMSForm.value.CollectorCode)
  }

  CollectorCodeDDLChange()
  {
    this.greetingSMSForm.controls['CollectorCode'].setValue(this.greetingSMSForm.value.CollectorCodeDDL)
  }


  GroupCodeChange()
  {
    this.greetingSMSForm.controls['GroupNameDDL'].setValue(this.greetingSMSForm.value.GroupName)
  }

  GroupCodeDDLChange()
  {
    this.greetingSMSForm.controls['GroupName'].setValue(this.greetingSMSForm.value.GroupNameDDL)
  }

  GenerateSms()
  {
    
    let modelData:any = {}
    modelData.colCode=this.greetingSMSForm.value.CollectorCode;
    modelData.groupCode=this.greetingSMSForm.value.GroupName;
    modelData.rbValue=this.greetingSMSForm.value.GreetingsRb;
    modelData.ChbCol=this.isDisableCollector;
    modelData.ChbGrp=this.isDisableGroup;

    this.greetingSMSInfoService.GenerateSMSData(modelData).pipe(first()).subscribe((data:any)=>
    {
        this.GridData=data.SMSGenerateData;
        console.log("GridData--->",this.GridData)
        this.SHowGrid=true;
    });
  }

 
}
