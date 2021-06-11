import { Component, OnInit } from '@angular/core';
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
  selectedOption: any = null;
  professionCode:any = null;
  selectedCode:any = null;

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
    this.getReportData();
  }
  getReportToken = () => {
    this.houseKeepingService.getReportToken('ProfessionCode').pipe(first()).subscribe((x: any) => {
      console.log(x);
    }, err => {
      console.log(err)
    })
  }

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
  submitProfessionCode=()=>{
    if(this.professionCode){
      let selectedCode = this.proData.find((x)=> x.ProfessionCode==this.professionCode);
      if(selectedCode){
        this.selectedOption = selectedCode.ProfessionDescription;
        this.selectedCode = selectedCode.ProfessionCode;
      }
      console.log(selectedCode);
    }
  }
  // ProfessionCode

  selectChangeHandler(event: any) {
    let selectedCode = this.proData.find((x)=> x.ProfessionCode == event.target.value);
    this.selectedOption = selectedCode.ProfessionDescription;
  }

}
