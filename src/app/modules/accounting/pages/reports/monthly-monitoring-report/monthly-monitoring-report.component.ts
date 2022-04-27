import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { MobileSmsService } from '../../../services/mobile-sms.service';

@Component({
  selector: 'app-monthly-monitoring-report',
  templateUrl: './monthly-monitoring-report.component.html',
  styleUrls: ['./monthly-monitoring-report.component.css']
})
export class MonthlyMonitoringReportComponent implements OnInit {

  accTypeList: any;
  collectorCodeList: any;
  groupNameList: any;
  processDate: any;
  accLedgerBalanceSMSForm: FormGroup;
  isDisableCollector: boolean = true;
  isDisableGroup: boolean = true;
  selectedAccTypeList: any[]=[];
  showGenerateList:boolean = false;
  generateList:any[] = [];
  selectedAccList:number[]=[];

  constructor(
    private mobileSmsService: MobileSmsService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.isDisableCollector = true;
    this.isDisableGroup = true;
    this.selectedAccTypeList = [];
    this.showGenerateList = false;
    this.generateList = [];
    this.selectedAccList = [];
  }

  initializeForm(){
    this.accLedgerBalanceSMSForm = new FormGroup({
      CollectorCode: new FormControl('0'),
      GroupName: new FormControl('0'),
    });
    this.accLedgerBalanceSMSForm.controls['CollectorCode'].disable();
    this.accLedgerBalanceSMSForm.controls['GroupName'].disable();
    this.pageLoad();
  }

  pageLoad(){
    this.spinner.show();
    this.mobileSmsService.SMSMemberBalanceLedgerPageLoad().pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.accTypeList = x.AccTypeList;
      this.collectorCodeList = x.CollectorCodeList;
      this.groupNameList = x.GroupNameList;
      this.processDate = x.ProcessDate;
      this.spinner.hide();
    })
  }

  changeCheckGroup(){
    if(this.isDisableGroup==true){
      this.isDisableGroup = false;
      this.accLedgerBalanceSMSForm.controls['GroupName'].enable();
    }
    else{
      this.isDisableGroup = true;
      this.accLedgerBalanceSMSForm.controls['GroupName'].disable();
    }
  }

  changeCheckCollector(){
    if(this.isDisableCollector==true){
      this.isDisableCollector = false;
      this.accLedgerBalanceSMSForm.controls['CollectorCode'].enable();
    }
    else{
      this.isDisableCollector = true;
      this.accLedgerBalanceSMSForm.controls['CollectorCode'].setValue('0');
      this.accLedgerBalanceSMSForm.controls['CollectorCode'].disable();
      this.pageLoad();
    }
  }

  collectorCodeChange(){
    let selectedCode = this.collectorCodeList.find(x=>x.Id == this.accLedgerBalanceSMSForm.value.CollectorCode);
    if(selectedCode){
      this.accLedgerBalanceSMSForm.controls['CollectorCode'].setValue(this.accLedgerBalanceSMSForm.value.CollectorCode);
      this.mobileSmsService.accLedBalCollectorCodeChangeData(this.accLedgerBalanceSMSForm.value.CollectorCode).pipe(first()).subscribe((x:any)=>{
        this.groupNameList = x;
      });
    }
    else{
      this.toaster.error('Please input a valid collector code');
      this.accLedgerBalanceSMSForm.controls['CollectorCode'].setValue('0');
    }
  }

  groupCodeChange(){
    let selectedCode = this.groupNameList.find(x=>x.Id == this.accLedgerBalanceSMSForm.value.GroupName);
    if(selectedCode){
      this.accLedgerBalanceSMSForm.controls['GroupName'].setValue(this.accLedgerBalanceSMSForm.value.GroupName);
    }
    else{
      this.toaster.error('Please input a valid Group Name');
      this.accLedgerBalanceSMSForm.controls['GroupName'].setValue('0');
    }
  }
}
