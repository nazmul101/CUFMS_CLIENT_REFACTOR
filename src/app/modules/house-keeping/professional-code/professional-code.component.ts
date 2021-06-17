import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service'
import { NgxSpinnerService } from "ngx-spinner";
import { updateDescriptionBody } from './viewmodel/IprofessioncodeDescription';
@Component({
  selector: 'app-professional-code',
  templateUrl: './professional-code.component.html',
  styleUrls: ['./professional-code.component.css']
})
export class ProfessionalCodeComponent implements OnInit {

  proData = []
  tableData = []
  submitButtonText: string = "Submit";
  submitButtonState: boolean = false;
  // selectedOption: any = null;
  // professionCode:any = null;
  selectedCode: any = null;
  ProfessionCodeForm: FormGroup;
  professionCodeFormBody: updateDescriptionBody;

  constructor(private houseKeepingService: HouseKeepingService, private spinner: NgxSpinnerService) { }

  ngOnInit(): void {
    this.submitButtonState = true;
    this.getReportData();
    this.ProfessionCodeForm = new FormGroup({
      profession: new FormControl("", [Validators.required]),
      selectedOptionCode: new FormControl(""),
      description: new FormControl("")
    })
  }

  getReportToken = () => {
    this.houseKeepingService.getReportToken('ProfessionCode').pipe(first()).subscribe((x: any) => {
      console.log(x);
    }, err => {
      console.log(err)
    })
  }
  // Professional Code Data
  getReportData = () => {
    this.spinner.show();
    this.houseKeepingService.getReportData('ProfessionCode').pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.proData = x;
    }, err => {
      this.spinner.hide();
    })
  }



  getTableReportData = () => {
    this.tableData = this.proData
  }
  changeSelectValue = (e) => {
    if (e.target.value) {
      let selectedCode = this.proData.find((x) => x.ProfessionCode == this.ProfessionCodeForm.get('profession').value);
      if (selectedCode) {
        this.ProfessionCodeForm.patchValue({
          selectedOptionCode: selectedCode.ProfessionCode,
          description: selectedCode.ProfessionDescription
        })
        this.selectedCode = selectedCode.ProfessionCode;
      }
      console.log(selectedCode);
    }
  }
  submitProfessionCode = () => {
    // if(!this.submitButtonState){
    //   this.submitButtonState= true;
    //   if (this.ProfessionCodeForm.get('profession').value) {
    //     let selectedCode = this.proData.find((x) => x.ProfessionCode == this.ProfessionCodeForm.get('profession').value);
    //     if (selectedCode) {
    //       this.ProfessionCodeForm.patchValue({
    //         selectedOptionCode: selectedCode.ProfessionCode,
    //         description: selectedCode.ProfessionDescription
    //       })
    //       this.selectedCode = selectedCode.ProfessionCode;
    //     }
    //     console.log(selectedCode);
    //   }
    // }else{
    //   console.log(this.submitButtonState, "Insert Function")
    // }

  }

  // ProfessionCode

  selectChangeHandler(event: any) {
    var ChangeSelectedOption = (event.target.value);
    if (ChangeSelectedOption) {
      let selectedCode = this.proData.find((x) => x.ProfessionCode == ChangeSelectedOption);
      if (selectedCode) {
        this.ProfessionCodeForm.patchValue({
          selectedOptionCode: selectedCode.ProfessionCode,
          description: selectedCode.ProfessionDescription, profession: selectedCode.ProfessionCode
        })
        this.selectedCode = selectedCode.ProfessionCode;
      }
      console.log(selectedCode);
    }
  }

  // onFocusOutEvent(event: any) {
  //   this.submitProfessionCode()
  // }

  insert = () => {
    // alert("hello world")
  }

  update = () => {
    this.professionCodeFormBody = {
      professionCode: this.ProfessionCodeForm.get('profession').value,
      professionDescription: this.ProfessionCodeForm.get('description').value,
    }
    this.spinner.show();
    this.houseKeepingService.update('ProfessionCode', this.professionCodeFormBody).pipe(first()).subscribe((x) => {
      this.spinner.hide();
      var indexvalue = this.proData.findIndex(item => item.ProfessionCode == this.ProfessionCodeForm.get('profession').value)
      var a = {
        ProfessionCode: +this.ProfessionCodeForm.get('profession').value,
        ProfessionDescription: this.ProfessionCodeForm.get('description').value,
      }
      this.proData.splice(indexvalue, 1, a)
      this.ProfessionCodeForm.patchValue({
        profession: " ",
        description: " "
      })

    }, err => {
      this.spinner.hide();
    })
  }

  checkButtonState() {
    var professionCOdevalue = this.ProfessionCodeForm.get('profession').value;
    if (professionCOdevalue) {
      this.submitButtonState = false;
    }
  }
}


