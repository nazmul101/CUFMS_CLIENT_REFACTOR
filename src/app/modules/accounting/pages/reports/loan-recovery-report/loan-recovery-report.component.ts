import { Component, ComponentFactoryResolver, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { Subject } from 'rxjs';
import { ReportCommonService } from 'src/app/services/report-common.service';
import {
  ReportCommonModel,
  ReportKeyValue,
} from 'src/app/Models/report-common.model';
import { FormGroup, FormControl } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { Router } from '@angular/router';
import { CSBlankSheetReportService } from 'src/app/services/cs-blank-sheet-report.service';
import { CSBlankSheetReportPageLoadModel } from '../../../models/cs-blank-sheet-report.model';
import { LoanRecoveryReportService } from 'src/app/services/loan-recovery-report.service';
import { LoanRecoveryReportPageLoadModel } from '../../../models/loan-recovery-report.model';

@Component({
  selector: 'app-loan-recovery-report',
  templateUrl: './loan-recovery-report.component.html',
  styleUrls: ['./loan-recovery-report.component.css']
})
export class LoanRecoveryReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:LoanRecoveryReportPageLoadModel=new LoanRecoveryReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  isCollectorDisable:boolean=true;
  isGroupDisable:boolean=true;
  LoanRecoveryForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
    private loanRecoveryReportService:LoanRecoveryReportService,
  ) { 
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
    this.LoanRecoveryForm = new FormGroup({
        
      AllAccDdl:new FormControl('0'),
      MonthDdl:new FormControl('0'),
      YearDdl:new FormControl('0'),
      CollectorChb:new FormControl('0'),
      CollectorCodeInput:new FormControl(''),
      GroupChb:new FormControl('0'),
      GroupNameInput:new FormControl(''),
      AllGroupDdl:new FormControl('0'),
      LangModeRb:new FormControl('0'),
      CollectorCodeDdl:new FormControl('0'),
      CollectionChb:new FormControl('0'),
      CollectionChb2:new FormControl(''),
      CollectionChb3:new FormControl(''),
  
    });
    this.LoanRecoveryForm.get('CollectorCodeDdl').disable();
    this.LoanRecoveryForm.get('AllGroupDdl').disable();
  
  
    this.getInputHelpData();
  }
  
  public getInputHelpData()
  {

  this.loanRecoveryReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
  {
   this.pageLoadModel=data;
   console.log("All Data:",this.pageLoadModel)
  });
  }
 public CollectorDDlChb()
 {
   if(this.isCollectorDisable==true)
   {
     this.isCollectorDisable=false;
     this.LoanRecoveryForm.get('CollectorCodeDdl').enable();
   }
   else{
    this.isCollectorDisable=true;
    this.LoanRecoveryForm.get('CollectorCodeDdl').disable();
    this.LoanRecoveryForm.controls['CollectorCodeInput'].setValue('');
    this.LoanRecoveryForm.controls['CollectorCodeDdl'].setValue('0');
   }

 }
 public GroupDDlChb()
 {
  if(this.isGroupDisable==true)
  {
    this.isGroupDisable=false;
    this.LoanRecoveryForm.get('AllGroupDdl').enable();
  }
  else{
   this.isGroupDisable=true;
   this.LoanRecoveryForm.get('AllGroupDdl').disable();
   this.LoanRecoveryForm.controls['GroupNameInput'].setValue('');
   this.LoanRecoveryForm.controls['AllGroupDdl'].setValue('0');
  }
 }

 public CollectorOptChange()
 {
   this.LoanRecoveryForm.controls['CollectorCodeInput'].setValue(this.LoanRecoveryForm.value.CollectorCodeDdl)

 }
 public CollectorInputChange()
 {
  this.LoanRecoveryForm.controls['CollectorCodeDdl'].setValue(this.LoanRecoveryForm.value.CollectorCodeInput)
 }

 public GroupInputChange()
 {
  this.LoanRecoveryForm.controls['AllGroupDdl'].setValue(this.LoanRecoveryForm.value.GroupNameInput)
 }
 public GroupDDLOptChange()
 {
  this.LoanRecoveryForm.controls['GroupNameInput'].setValue(this.LoanRecoveryForm.value.AllGroupDdl)
 }
  
  
  public getReportToken = () => {
  
    this.spinner.show();
    this.setParameter();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          this.setIframe(x);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
    
  };
  private setParameter(): void {
    var fValue = this.LoanRecoveryForm.value;
    this.reportModel.Values = [];
  
    // this.reportModel.Values.push(
    //   new ReportKeyValue('fDate1', this.fromDate1)
    // );
    //     this.reportModel.Values.push(
    //   new ReportKeyValue('fDate1', this.fromDate1)
    // );
    //     this.reportModel.Values.push(
    //   new ReportKeyValue('fDate1', this.fromDate1)
    // );
    //     this.reportModel.Values.push(
    //   new ReportKeyValue('fDate1', this.fromDate1)
    // );
  
  
    console.log(this.reportModel.Values);
  }
  
  private setIframe = (x: any) => {

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

   window.open(iFramePath,"_blank");
  };

  
  
    exitPage(){
      this.router.navigate(['accounting/']);
    }
  

}
