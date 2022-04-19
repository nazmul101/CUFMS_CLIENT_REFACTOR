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
import { CashCollectionAccPageLoadModel, CashCollectionMemberNoChngModel } from '../../../models/cash-collection-report-by-acc.model';
import { Router } from '@angular/router';
import { AccountOpenCloseReportService } from 'src/app/services/account-open-close-report.service';
import { AccountOpenCloseReportPageLoadModel } from '../../../models/account-open-close-report.model';
import { GeneralLedgerReportService } from 'src/app/services/general-ledger-report.service';
import { GeneralLedgerReportPageLoadModel } from '../../../models/general-ledger-report.model';

@Component({
  selector: 'app-personnal-ledger',
  templateUrl: './personnal-ledger.component.html',
  styleUrls: ['./personnal-ledger.component.css']
})
export class PersonnalLedgerComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:GeneralLedgerReportPageLoadModel=new GeneralLedgerReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbForCollectorDisable:boolean=true;
  chbForGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  PersonalLedgerForm: FormGroup;
  checkDataList:any[] = [];
  notCheckDataList: any[] = [];

  checkedFilterArray:any[]=[];
  notCheckedFilterArray:any[]=[];
  filteredIndex:any[] = [];
  checked:boolean = false;
  AccNoA:any;
  AccDescA:any;
  AccNoB:any;
  AccDescB:any;
  AccNoC:any;
  AccDescC:any;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
    private generalLedgerReportService:GeneralLedgerReportService
  ) {
    this.reportModel.ReportName = 'rptCSMemPersonnalLedger';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
    this.checked = false;
  }
  private initializeForm() {
   
    this.PersonalLedgerForm = new FormGroup({
      
      IssueFromDate:new FormControl(''),
      IssueToDate:new FormControl(''),
      MemberNoInput:new FormControl(''),
      AccChb:new FormControl(''),
      checkBoxCntrl:new FormControl(''),

    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.generalLedgerReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     console.log("AllData:", this.pageLoadModel)
     this.PersonalLedgerForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);
     this.PersonalLedgerForm.controls['IssueToDate'].setValue(this.pageLoadModel.ToDate);
    });



  }
  public MemberNoChange()
  {
    let memNum=this.PersonalLedgerForm.value.MemberNoInput;
    console.log(memNum);
    this.generalLedgerReportService.MemberNumber(memNum).pipe(first()).subscribe((data:any)=>
    {
      console.log(data);
       this.checkDataList = data.CheckBoxSelectTable;
       this.notCheckDataList = data.CheckBoxNotSelectTable;
    });
  }

  checkBoxUpdate(){
    if(this.checked){
      this.checked = false;
    }
    else{
      this.checked = true;
    }
  }
  public changeCheck(index:any,data:any)
  {
    console.log(this.notCheckDataList)
    console.log("Length:",this.notCheckedFilterArray.length)
    if(this.notCheckedFilterArray.length>2)
    {
      this.toastr.warning("You cannot Checked More than Three!")
      return;
    }
    
if(this.notCheckedFilterArray.find(x=>x.Index==index))
{
  this.notCheckedFilterArray=this.notCheckedFilterArray.filter(x=>x.Index!=index)
}
else{

  data.Index = index;
  this.notCheckedFilterArray.push(data);
}

    console.log("index:",index)
    console.log("data:",data)
    
    console.log("Array:",this.notCheckedFilterArray)


     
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
    var fValue = this.PersonalLedgerForm.value;
    this.reportModel.Values = [];
  

    this.reportModel.Values.push(
      new ReportKeyValue('fDate',fValue.IssueFromDate),
      new ReportKeyValue('tDate',fValue.IssueToDate),
      new ReportKeyValue('MemNo',fValue.MemberNoInput),
      
      
    );
    // for(var index in this.notCheckedFilterArray)
    // {
      console.log("Array Iteration:", this.notCheckedFilterArray[0].AccNo)

        var AccNo1=this.notCheckedFilterArray[0].AccNo;
        var AccDesc1=this.notCheckedFilterArray[0].AccTitle;
        console.log("AccDesc1",AccDesc1);
        var Acc1Last3digit=(AccNo1.toString().slice(-3));
        console.log(Acc1Last3digit);
        var concat1=AccDesc1.concat(Acc1Last3digit);

        var AccNo2=this.notCheckedFilterArray[1].AccNo;
        var AccDesc2=this.notCheckedFilterArray[1].AccTitle;
        console.log("AccDesc1",AccDesc1);
        var Acc2Last3digit=(AccNo2.toString().slice(-3));
        console.log(Acc2Last3digit);
        var concat2=AccDesc2.concat(Acc2Last3digit);
        
        var AccNo3=this.notCheckedFilterArray[2].AccNo;
        var AccDesc3=this.notCheckedFilterArray[2].AccTitle;
        console.log("AccDesc3",AccDesc3);
        var Acc3Last3digit=(AccNo3.toString().slice(-3));
        console.log(Acc3Last3digit);
        var concat3=AccDesc3.concat(Acc3Last3digit);



        this.reportModel.Values.push(
          new ReportKeyValue('Acc1',AccNo1.toString()),
        );

        this.reportModel.Values.push(
          new ReportKeyValue('Acc2',AccNo2.toString()),
        );

        this.reportModel.Values.push(
          new ReportKeyValue('Acc3',AccNo3.toString()),
        );
       
        if( AccNo1!=0)
        {
          this.reportModel.Values.push(
            new ReportKeyValue('Acc1WithDesc',concat1),
          );
        }

        else{
          this.reportModel.Values.push(
            new ReportKeyValue('Acc1WithDesc'," "),
          );
        }


        if( AccNo2!=0)
        {
          this.reportModel.Values.push(
            new ReportKeyValue('Acc2WithDesc',concat2),
          );
        }

        else{
          this.reportModel.Values.push(
            new ReportKeyValue('Acc2WithDesc'," "),
          );
        }


        if( AccNo3!=0)
        {
          this.reportModel.Values.push(
            new ReportKeyValue('Acc3WithDesc',concat3),
          );
        }

        else{
          this.reportModel.Values.push(
            new ReportKeyValue('Acc3WithDesc'," "),
          );
        }
    


    console.log(this.reportModel.Values);
  }
  
    private setIframe=(x:any)=>{
      var frame = document.querySelector('iframe');
      frame.contentWindow.postMessage("message", '*');
  
      var iFramePath =environment.reportUrl + 'id=' + x.id +'&token=' + x.token;
  
      this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        iFramePath
      );
    }


    exitPage(){
      this.router.navigate(['accounting/']);
    }

}
