import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import {
  GroupModel,
  ThanaDataRecModel,
  UpizilaDataRecModel,
} from '../../models/member-application.model';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-new-group-maintenace',
  templateUrl: './new-group-maintenace.component.html',
  styleUrls: ['./new-group-maintenace.component.css'],
})
export class NewGroupMaintenaceComponent implements OnInit {
  divisionList = [];
  districtList = [];
  upzilaList = [];
  thanaList = [];
  collectorList = [];
  collectorInfoList =[];
  groupInfo: GroupModel;
  selectedCode: any;
  GroupCodeForm: FormGroup;
  submitButtonText: string = 'Submit';
  constructor(
    private accountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getCollectors();
    this.getDivisionList();
    this.getCollectorsInfo();
  }

  private initializeForm() {
    this.GroupCodeForm = new FormGroup({
      Division: new FormControl('0'),
      District: new FormControl('0'),
      UpZila: new FormControl('0'),
      Thana: new FormControl('0'),
      AddressL1: new FormControl(''),
      AddressL2: new FormControl(''),
      AddressL3: new FormControl(''),
      RegNo: new FormControl('', [Validators.required]),
      Regdesc: new FormControl('0'),
      RegName: new FormControl(''),
    });
  }

  // Get Collectors
  getCollectors = () => {
    this.spinner.show();
    this.accountingService
      .getCollectors()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.collectorList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  getCollectorsInfo = () => {
    this.spinner.show();
    this.accountingService
      .getCollectorsInfo()
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.spinner.hide();
          this.collectorInfoList = x;
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Change Handler
  changeSelectValue = (e) => {
    this.getGroupInfoByRegNo();
    if (e.target.value) {
      let selectedCode = this.collectorList.find(
        (x) => x.RegNo == this.GroupCodeForm.get('RegNo').value
      );
      if (selectedCode) {
        this.GroupCodeForm.patchValue({
          Regdesc: selectedCode.RegNo,
          RegName: selectedCode.RegName,
        });
        this.selectedCode = selectedCode.RegNo;
        this.submitButtonText = 'Update';
      } else {
        this.GroupCodeForm.patchValue({
          Regdesc: 0,
          RegNo: '',
          RegName: '',
        });
        this.submitButtonText = 'Submit';
      }
      console.log(selectedCode);
    }
  };

  // Select Handler
  selectChangeHandler(event: any) {
    this.getGroupInfo();
    let ChangeSelectedOption = event.target.value;
    if (ChangeSelectedOption) {
      let selectedCode = this.collectorList.find(
        (x) => x.RegNo == ChangeSelectedOption
      );
      console.log("Ths is selected code", selectedCode);
      if(selectedCode){
        this.GroupCodeForm.patchValue({
          RegName:selectedCode.RegName,
          RegNo: selectedCode.RegNo,
        });
      
      }
      else{
        this.GroupCodeForm.patchValue({
          RegName:'',
          RegNo: '',
        });
      }

      this.selectedCode = selectedCode.RegNo;
      this.submitButtonText = selectedCode.RegNo == 0 ? 'Submit' : 'Update';

    }
  }
  // Get Group Details
  getGroupInfo = () => {
    console.log('This is form data', this.GroupCodeForm.value.Regdesc);
    this.spinner.show();
    this.accountingService
      .getGroupInfo(this.GroupCodeForm.value.Regdesc)
      .pipe(first())
      .subscribe(
        (x: GroupModel) => {
          this.spinner.hide();
          this.groupInfo = x;
          console.log('This is response', this.groupInfo);
          this.patchValuefunc();
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Get Group Details
  getGroupInfoByRegNo = () => {
    console.log('This is form data', this.GroupCodeForm.value.RegNo);
    this.spinner.show();
    this.accountingService
      .getGroupInfo(this.GroupCodeForm.value.RegNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.groupInfo = x;
          console.log('This is response', this.groupInfo);
          this.patchValuefunc();
        },

        (err) => {
          this.spinner.hide();
        }
      );
  };

  patchValuefunc() {
    this.getUpizila();
    this.getThana();
    this.GroupCodeForm.controls['AddressL1'].setValue(this.groupInfo.AddressL1);
    this.GroupCodeForm.controls['AddressL2'].setValue(this.groupInfo.AddressL2);
    this.GroupCodeForm.controls['AddressL3'].setValue(this.groupInfo.AddressL3);
    this.GroupCodeForm.controls['Division'].setValue(this.groupInfo.Division);
    this.GroupCodeForm.controls['District'].setValue(this.groupInfo.District);
    this.GroupCodeForm.controls['UpZila'].setValue(this.groupInfo.UpZila);
    this.GroupCodeForm.controls['Thana'].setValue(this.groupInfo.Thana);
    this.sentDiviCode();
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

  // Get District List
  sentDiviCode = () => {
    console.log('This is form data', this.GroupCodeForm.value.Division);
    this.spinner.show();
    this.accountingService
      .sentDiviCode(this.GroupCodeForm.value.Division)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.districtList = x;
          this.getUpizila();
          this.getThana();
          console.log('This is response', this.districtList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  // Get Upazila List
  getUpizila() {
    // this.getThana();
    var n = new UpizilaDataRecModel();
    n.Divicode = this.GroupCodeForm.value.Division;
    n.Distcode = this.GroupCodeForm.value.District;
    this.accountingService
      .getUpizila(n)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.upzilaList = x;
          console.log('This is upizilla response', this.upzilaList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  }

  // Get Thana
  getThana() {
    var n = new ThanaDataRecModel();
    n.DivisionCode = this.GroupCodeForm.value.Division;
    n.DistrictCode = this.GroupCodeForm.value.District;
    n.UpzilaCode = this.GroupCodeForm.value.UpZila
    this.accountingService
      .getThana(n)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.thanaList = x;
          console.log('This is Thana  response', this.thanaList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
      
  }

  //Insert and Update  data
  
  saveOrUpdate = () => {

    console.log("clicked");
    this.spinner.show();
    var formValue = this.GroupCodeForm.value;
    console.log("value", formValue)
    this.accountingService
      .insertUpdate(formValue)
      .pipe(first())
      .subscribe(
        (x: any[]) => {
          this.getCollectors();
          this.initializeForm();
          this.sentDiviCode();
          this.getUpizila();
          this.getThana();
          alert("Data Saved");
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
    
  };
}
