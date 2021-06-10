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
  selectedOption: string = '';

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
  getTableReportData = () => { this.tableData = this.proData }

  selectChangeHandler(event: any) {
    this.selectedOption = event.target.value;
  }

}
