import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service'
@Component({
  selector: 'app-professional-code',
  templateUrl: './professional-code.component.html',
  styleUrls: ['./professional-code.component.css']
})
export class ProfessionalCodeComponent implements OnInit {

  proData = []
  tableData = []
  // selectedOption: any = null;
  // professionCode:any = null;
  selectedCode: any = null;
  ProfessionCodeForm: FormGroup;

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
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
    this.houseKeepingService.getReportData('ProfessionCode').pipe(first()).subscribe((x: any) => {
      console.log(x);
      this.proData = x;
    }, err => {
      console.log(err)
    })
  }
  getTableReportData = () => {
    this.tableData = this.proData
  }
  submitProfessionCode = () => {
    // alert(this.test.get('profession').value)
    if (this.ProfessionCodeForm.get('profession').value) {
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
    // this.test.patchValue({
    //   description:selectedCode.ProfessionDescription})
  }

}


