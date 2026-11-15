import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
    selector: 'app-sms-configuration',
    templateUrl: './sms-configuration.component.html',
    styleUrls: ['./sms-configuration.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SmsConfigurationComponent implements OnInit {
  SMSConfigurationForm: UntypedFormGroup;
  buttontextsubmit: boolean = true;
  buttontextupdate: boolean = false;
  dataList = [];
  constructor(
    private spinner: NgxSpinnerService,
    private houseKeepingService: HouseKeepingService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getDataList();
  }

  private initializeForm() {
    this.SMSConfigurationForm = new UntypedFormGroup({
      gatewayURL: new UntypedFormControl('', [Validators.required]),
      bulkURL: new UntypedFormControl(null),
      senderID: new UntypedFormControl('', [Validators.required]),
      apiKey: new UntypedFormControl('', [Validators.required]),
      secretKey: new UntypedFormControl('', [Validators.required]),
      smsTime: new UntypedFormControl('', [Validators.required]),
      //Sms Config field 

      intSms: new UntypedFormControl(false),
      otherSms: new UntypedFormControl(false),
      showBalance: new UntypedFormControl(false),
      // new SMS config field
      vchTotal: new UntypedFormControl(false)
    });
  }

  // enter key events
  onEntergatewayURLHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`bulkURL`).focus(); // 17 April 24 New field added for bulkURL
  }
  onEnterbulkURLHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`senderID`).focus();
  }
  onEntersenderIDHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`apiKey`).focus();
  }
  onEnterapiKeyIDHandler(e: KeyboardEvent) {
    if (e.keyCode != 13) return;
    document.getElementById(`secretKey`).focus();
  }

  getDataList = () => {
    this.spinner.show();
    this.houseKeepingService
      .GetExisting()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.dataList = x;
          if (this.dataList.length == 0) {
            this.buttontextsubmit = true;
            this.buttontextupdate = false;
          } else {
            this.buttontextsubmit = false;
            this.buttontextupdate = true;
          }
          this.SMSConfigurationForm.controls['gatewayURL'].setValue(
            this.dataList[0].URL
          );
          this.SMSConfigurationForm.controls['bulkURL'].setValue(
            this.dataList[0].BulkURL 
          )// 17 April 24 new field added for bulkURL
          this.SMSConfigurationForm.controls['senderID'].setValue(
            this.dataList[0].Senderid
          );
          this.SMSConfigurationForm.controls['apiKey'].setValue(
            this.dataList[0].Apikey
          );
          this.SMSConfigurationForm.controls['secretKey'].setValue(
            this.dataList[0].Secretkey
          );
          this.SMSConfigurationForm.controls['smsTime'].setValue(
            this.dataList[0].SMSTime
          );


          
          //Sms Config field added for shwing current result

          this.SMSConfigurationForm.controls['intSms'].setValue(
            this.dataList[0].IntSms
          );
          this.SMSConfigurationForm.controls['otherSms'].setValue(
            this.dataList[0].OtherSms
          );
          this.SMSConfigurationForm.controls['showBalance'].setValue(
            this.dataList[0].ShowBalance
          );
          this.SMSConfigurationForm.controls['vchTotal'].setValue(this.dataList[0].VchTotal)

          console.log('this is page load data', this.dataList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  save = () => {
    if (this.SMSConfigurationForm.invalid) {
      alert('You Must Fillup Description Fields !');
    } else {
      this.spinner.show();

      let formValue = {
        URL: this.SMSConfigurationForm.value.gatewayURL,
        BulkURL: this.SMSConfigurationForm.value.bulkURL, // 14 April 24 new field added for bulkURL
        Senderid: this.SMSConfigurationForm.value.senderID,
        Apikey: this.SMSConfigurationForm.value.apiKey,
        Secretkey: this.SMSConfigurationForm.value.secretKey,
        SMSTime: this.SMSConfigurationForm.value.smsTime,
        intSms: this.SMSConfigurationForm.value.intSms,
        otherSms: this.SMSConfigurationForm.value.otherSms,
        showBalance: this.SMSConfigurationForm.value.showBalance,
        // added new field
        vchTotal: this.SMSConfigurationForm.value.vchTotal
      };

      console.log(formValue);
      
      this.houseKeepingService
        .InsertSMSInfo(formValue)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.getDataList();
            alert('Data Saved Successfully');
            this.initializeForm();
            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );
    }
  };

  update = () => {
    if (this.SMSConfigurationForm.invalid) {
      alert('You Must Fillup Description Fields !');
    } else {
      this.spinner.show();

      let formValue = {
        URL: this.SMSConfigurationForm.value.gatewayURL,
        BulkURL: this.SMSConfigurationForm.value.bulkURL, // 21 April 24 new field added for bulkURL
        Senderid: this.SMSConfigurationForm.value.senderID,
        Apikey: this.SMSConfigurationForm.value.apiKey,
        Secretkey: this.SMSConfigurationForm.value.secretKey,
        SMSTime: this.SMSConfigurationForm.value.smsTime,
        intSms: this.SMSConfigurationForm.value.intSms,
        otherSms: this.SMSConfigurationForm.value.otherSms,
        showBalance: this.SMSConfigurationForm.value.showBalance,
        // added new field
        vchTotal: this.SMSConfigurationForm.value.vchTotal
      };

      this.houseKeepingService
        .UpdateSMSInfo(formValue)
        .pipe(first())
        .subscribe(
          (x: any) => {
            this.getDataList();
            alert('Data Saved Successfully');
            this.initializeForm();
            this.spinner.hide();
          },
          (err) => {
            this.spinner.hide();
          }
        );

      console.log("From Update: ",formValue);
      
    }
  };
}
