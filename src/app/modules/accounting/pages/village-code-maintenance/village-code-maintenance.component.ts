import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { IVillageDetails, VillageCodeModel } from '../../models/member-application.model';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-village-code-maintenance',
  templateUrl: './village-code-maintenance.component.html',
  styleUrls: ['./village-code-maintenance.component.css'],
})
export class VillageCodeMaintenanceComponent implements OnInit,OnDestroy {
  module: string = '1';
  private destroy$: Subject<void> = new Subject<void>();
  public currentChange:IVillageDetails;
  divisionList = [];
  postOfficeList= [];
  villageList =[];
  distList = [];
  upzilaList = [];
  thanaList=[];
  response:VillageCodeModel;
  VillageCodeForm: FormGroup;
  applicationService: any;
  inputHelpData: any;
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService
  ) {}
  ngOnDestroy(): void {
    throw new Error('Method not implemented.');
  }

  ngOnInit(): void {
    this.initializeForm();
    this.getDivisionList();
    this.getPostOfficeList();
    this.getVillageCodeInfo();
    this.getDistCodeInfo();
    this.getUpzilaCodeInfo();
    this.getThanaCodeInfo();

  }

  private initializeForm() {
    this.VillageCodeForm = new FormGroup({
      VillageCode: new FormControl('', [Validators.required]),
      Village: new FormControl('0'),
      VillageDescription: new FormControl(''),
      PostOfficeName:new FormControl('0'),
      ThanaName:new FormControl('0'),
      UpzilaDescription:new FormControl('0'),
      DistDescription:new FormControl('0'),
      DivisionDescription:new FormControl('0'),
    });
  }

  // Get All Division  Code Data
  getDivisionList = () => {
    this.spinner.show();
    this.accountingService
      .getDivisionCodeInfo()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.divisionList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
    // Get All post office  Code Data
    getPostOfficeList = () => {
      this.spinner.show();
      this.accountingService
        .getPostOfficeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.postOfficeList = x;
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };
    getVillageCodeInfo = () => {
      this.spinner.show();
      this.accountingService
        .getVillageCodeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.villageList = x;
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };

    getDistCodeInfo = () => {
      this.spinner.show();
      this.accountingService
        .getDistCodeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.distList = x;
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };

    getUpzilaCodeInfo = () => {
      this.spinner.show();
      this.accountingService
        .getUpzilaCodeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.upzilaList = x;
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };
    getThanaCodeInfo = () => {
      this.spinner.show();
      this.accountingService
        .getThanaCodeInfo()
        .pipe(first())
        .subscribe(
          (x: any[]) => {
            this.spinner.hide();
            this.thanaList = x;
          },
          (err) => {
            this.spinner.hide();
          }
        );
    };
    sentVillageCode = () => {
      console.log("This is form data", this.VillageCodeForm.value.Village)
      this.spinner.show();
      this.accountingService
        .sentVillageCode(this.VillageCodeForm.value.Village)
        .pipe(first())
        .subscribe(
          (x: VillageCodeModel) => {
            this.spinner.hide();
            this.response = x;
            console.log("This is response", this.response);
            this.VillageCodeForm.controls['VillageDescription'].setValue(this.response.VillageName)
            this.VillageCodeForm.controls['PostOfficeName'].setValue(this.response.PostOfficeCode)
            this.VillageCodeForm.controls['ThanaName'].setValue(this.response.ThanaCode)            
           },
          (err) => {
            this.spinner.hide();
          }
        );
    };
   
 
 
}
