import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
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

  constructor(
    private mobileSmsService: MobileSmsService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm() {
    this.greetingSMSForm = new FormGroup({
      CollectorCode: new FormControl('0'),
      GroupName: new FormControl('0'),
    });
    this.greetingSMSForm.controls['CollectorCode'].disable();
    this.greetingSMSForm.controls['GroupName'].disable();
    this.pageLoad();
  }

  pageLoad() {
    this.spinner.show();
    this.mobileSmsService
      .SMSMemberBalanceLedgerPageLoad()
      .pipe(first())
      .subscribe((x: any) => {
        console.log(x);
        this.accTypeList = x.AccTypeList;
        this.collectorCodeList = x.CollectorCodeList;
        this.groupNameList = x.GroupNameList;
        this.processDate = x.ProcessDate;
        this.spinner.hide();
      });
  }

  changeCheckGroup() {
    if (this.isDisableGroup == true) {
      this.isDisableGroup = false;
      this.greetingSMSForm.controls['GroupName'].enable();
    } else {
      this.isDisableGroup = true;
      this.greetingSMSForm.controls['GroupName'].disable();
    }
  }

  changeCheckCollector() {
    if (this.isDisableCollector == true) {
      this.isDisableCollector = false;
      this.greetingSMSForm.controls['CollectorCode'].enable();
    } else {
      this.isDisableCollector = true;
      this.greetingSMSForm.controls['CollectorCode'].disable();
    }
  }

  collectorCodeChange() {
    let selectedCode = this.collectorCodeList.find(
      (x) => x.Id == this.greetingSMSForm.value.CollectorCode
    );
    if (selectedCode) {
      this.greetingSMSForm.controls['CollectorCode'].setValue(
        this.greetingSMSForm.value.CollectorCode
      );
      this.mobileSmsService
        .accLedBalCollectorCodeChangeData(
          this.greetingSMSForm.value.CollectorCode
        )
        .pipe(first())
        .subscribe((x: any) => {
          this.groupNameList = x;
        });
    } else {
      alert('Please input a valid collector code');
      this.greetingSMSForm.controls['CollectorCode'].setValue('0');
    }
  }

  groupCodeChange() {
    let selectedCode = this.groupNameList.find(
      (x) => x.Id == this.greetingSMSForm.value.GroupName
    );
    if (selectedCode) {
      this.greetingSMSForm.controls['GroupName'].setValue(
        this.greetingSMSForm.value.GroupName
      );
    } else {
      alert('Please input a valid Group Name');
      this.greetingSMSForm.controls['GroupName'].setValue('0');
    }
  }
}
