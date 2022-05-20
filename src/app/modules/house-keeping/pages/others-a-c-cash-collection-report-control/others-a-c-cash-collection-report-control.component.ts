import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import {
  Module,
  ModuleListByUser,
} from 'src/app/modules/Models/HoseKeepingModel';
import { HouseKeepingService } from '../../house-keeping.service';

@Component({
  selector: 'app-others-a-c-cash-collection-report-control',
  templateUrl: './others-a-c-cash-collection-report-control.component.html',
  styleUrls: ['./others-a-c-cash-collection-report-control.component.css'],
})
export class OthersACCashCollectionReportControlComponent implements OnInit {
  dataList = [];
  info = [];
  disable:boolean=false;
  checkedList = [];
  OthersACCashCollectionReportControlForm: FormGroup;

  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.GetPayType();
  }
  private initializeForm() {
    this.OthersACCashCollectionReportControlForm = new FormGroup({
      columns: new FormControl('0'),
      columnsName: new FormControl(''),
    });
  }

  GetPayType = () => {
    this.spinner.show();
    this.houseKeepingService
      .PayTypeList()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.dataList = x;
          console.log(this.dataList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  GetExistingList = (e) => {
    let data = e.target.value;
    this.spinner.show();
    this.houseKeepingService
      .ExistingList(data)
      .pipe(first())
      .subscribe(
        (x: any) => {
          console.log(x);
          if(x[0] != null){
            this.OthersACCashCollectionReportControlForm.controls['columnsName'].setValue(x[0].RepColumnsName)
          }else{
            this.OthersACCashCollectionReportControlForm.controls['columnsName'].setValue('')
          }
          
          if(x.length>0){
            for(var i=0;i<this.dataList.length;i++){
              let selected = this.dataList.find(p=>p.PayType==x[i].PayType);
              if(selected){
                this.dataList[i].permission = true; 
                this.dataList[i].Check = true;  
              }
              else{
                this.dataList[i].permission = false;
                this.dataList[i].Check = false;  
              }
            }
          }
          else{
            for(var i=0;i<this.dataList.length;i++){
                this.dataList[i].permission = false;
                this.dataList[i].Check = false;
            }
            
          }
          console.log(this.dataList);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  postAcctype(data: any) {
    let selectedCode = this.checkedList.find(
      (x) => x.PayType == data.PayType
    );
    let value = {
      PayType: data.PayType,
      PayTypeDes: data.PayTypeDes,
      RepColumns:this.OthersACCashCollectionReportControlForm.value.columns,
      RepColumnsName: this.OthersACCashCollectionReportControlForm.value.columnsName
    }
    if (!selectedCode) {
      this.checkedList.push(value);
    } else {
      this.checkedList = this.checkedList.filter(
        (item) => item.PayType != data.PayType
      );
    }
    console.log('This is checked value', this.checkedList);
  }

  submit(){
    let value = this.checkedList;
    this.spinner.show();
    console.log("this is value", value)
    return;
    this.houseKeepingService
      .Submit(value)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.initializeForm();     
          alert("Data Updated")
        },
        (err) => {
          this.spinner.hide();
        }
      );
  }
}
