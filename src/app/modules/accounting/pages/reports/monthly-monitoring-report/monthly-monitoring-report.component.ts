import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { MonthlyMonitoringFinalHeadDataModel } from '../../../models/monthly-monitoring-report.model';
import { AccountingService } from '../../../services/accounting.service';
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
  monthlyMonitoringReportForm: FormGroup;
  isDisableCollector: boolean = true;
  isDisableGroup: boolean = true;
  selectedAccTypeList: any[]=[];
  showGenerateList:boolean = false;
  generateList:any[] = [];
  selectedAccList:number[]=[];
  calanderList: any[] = [];
  yearList: any[] = [];
  previewDataList: any[] = [];
  previewSubHeadList: any[] = [];
  finalSubModelData: MonthlyMonitoringFinalHeadDataModel;

  constructor(
    private mobileSmsService: MobileSmsService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private router: Router,
    private accService: AccountingService,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.isDisableCollector = true;
    this.isDisableGroup = true;
    this.selectedAccTypeList = [];
    this.showGenerateList = false;
    this.generateList = [];
    this.selectedAccList = [];
    this.calanderList = [];
    this.yearList = [];
    this.previewDataList = [];
    this.previewSubHeadList = [];
  }

  initializeForm(){
    this.monthlyMonitoringReportForm = new FormGroup({
      CollectorCode: new FormControl('0'),
      GroupName: new FormControl('0'),
      Month: new FormControl(''),
      Year: new FormControl(''),
      SubHeadSLNO: new FormControl('0'),
      FullHeadSLNO: new FormControl('0'),
      AccType: new FormControl('0'),
      SortFlag: new FormControl('0'),
      CSGLFlag: new FormControl(''),
    });
    this.monthlyMonitoringReportForm.controls['CollectorCode'].disable();
    this.monthlyMonitoringReportForm.controls['GroupName'].disable();
    this.pageLoad();
  }

  async pageLoad(){
    this.spinner.show();
    await this.mobileSmsService.SMSMemberBalanceLedgerPageLoad().pipe(first()).toPromise().then((x:any)=>{
      console.log(x);
      this.accTypeList = x.AccTypeList;
      this.collectorCodeList = x.CollectorCodeList;
      this.groupNameList = x.GroupNameList;
      this.processDate = x.ProcessDate;
      this.spinner.hide();
    })
    this.accService.monthlyMonitoringReportInputHelpData().pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.yearList = x.YearList;
      this.calanderList = x.CalanderList;
      let month = this.processDate[3]+''+this.processDate[4];
      let year = this.processDate[6]+''+this.processDate[7]+''+this.processDate[8]+''+this.processDate[9];
      let selectedMonth = this.calanderList.find(x=>x.Id==month);
      let selectedYear = this.yearList.find(x=>x.Id==year);
      this.monthlyMonitoringReportForm.controls['Month'].setValue(selectedMonth.Id);
      this.monthlyMonitoringReportForm.controls['Year'].setValue(selectedYear.Id);
    })
  }

  changeCheckGroup(){
    if(this.isDisableGroup==true){
      this.isDisableGroup = false;
      this.monthlyMonitoringReportForm.controls['GroupName'].enable();
    }
    else{
      this.isDisableGroup = true;
      this.monthlyMonitoringReportForm.controls['GroupName'].disable();
    }
  }

  changeCheckCollector(){
    if(this.isDisableCollector==true){
      this.isDisableCollector = false;
      this.monthlyMonitoringReportForm.controls['CollectorCode'].enable();
    }
    else{
      this.isDisableCollector = true;
      this.monthlyMonitoringReportForm.controls['CollectorCode'].setValue('0');
      this.monthlyMonitoringReportForm.controls['CollectorCode'].disable();
      this.pageLoad();
    }
  }

  collectorCodeChange(){
    let selectedCode = this.collectorCodeList.find(x=>x.Id == this.monthlyMonitoringReportForm.value.CollectorCode);
    if(selectedCode){
      this.monthlyMonitoringReportForm.controls['CollectorCode'].setValue(this.monthlyMonitoringReportForm.value.CollectorCode);
      this.mobileSmsService.accLedBalCollectorCodeChangeData(this.monthlyMonitoringReportForm.value.CollectorCode).pipe(first()).subscribe((x:any)=>{
        this.groupNameList = x;
      });
    }
    else{
      this.toaster.error('Please input a valid collector code');
      this.monthlyMonitoringReportForm.controls['CollectorCode'].setValue('0');
    }
  }

  groupCodeChange(){
    let selectedCode = this.groupNameList.find(x=>x.Id == this.monthlyMonitoringReportForm.value.GroupName);
    if(selectedCode){
      this.monthlyMonitoringReportForm.controls['GroupName'].setValue(this.monthlyMonitoringReportForm.value.GroupName);
    }
    else{
      this.toaster.error('Please input a valid Group Name');
      this.monthlyMonitoringReportForm.controls['GroupName'].setValue('0');
    }
  }

  btnProcessClick(){
    this.spinner.show();
    this.accService.monthlyMonitoringBtnPreviewData(this.monthlyMonitoringReportForm.value).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.previewDataList = x;
      this.spinner.hide();
    })
  }

  getSubHeadData(slNO:number){
    this.spinner.show();
    this.monthlyMonitoringReportForm.controls['SubHeadSLNO'].setValue(slNO);
    this.accService.monthlyMonitoringSubHeadData(this.monthlyMonitoringReportForm.value).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.previewSubHeadList = x.SubList;
      this.previewDataList = x.MainList;
      this.spinner.hide();
    })
  }

  getFullHeadData(item:any){
    this.spinner.show();
    this.monthlyMonitoringReportForm.controls['FullHeadSLNO'].setValue(item.SLNO);
    this.monthlyMonitoringReportForm.controls['AccType'].setValue(item.AccType);
    this.monthlyMonitoringReportForm.controls['CSGLFlag'].setValue(item.CSGLFlag);
    this.accService.monthlyMonitoringFullHeadData(this.monthlyMonitoringReportForm.value).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.finalSubModelData = x;
      console.log(x);
      // this.previewSubHeadList = x.SubList;
      // this.previewDataList = x.MainList;
      // this.spinner.hide();
    })
  }
}
