import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs/operators';
import { HouseKeepingService } from '../house-keeping.service'
@Component({
  selector: 'app-professional-code',
  templateUrl: './professional-code.component.html',
  styleUrls: ['./professional-code.component.css']
})
export class ProfessionalCodeComponent implements OnInit {

  // iframeUrl:String=null;

  proData = []
  tableData = []

  constructor(private houseKeepingService: HouseKeepingService) { }

  ngOnInit(): void {
    this.getReportData();
  }
  getReportToken = () => {
    this.houseKeepingService.getReportToken('ProfessionCode').pipe(first()).subscribe((x: any) => {
      console.log(x);

      // this.iframeUrl ="http://localhost:59108/?id="+x.id+"&token="+x.token;
      // this.iframeUrl="http://localhost:59108/?id=96A32D64-FC9B-4EC6-869D-4CB787BA9FEB&token=CfDJ8APs9Ur0SUJGr-oHh28e6pL6jXmVEQt9_mLypDsVMdIjCqP4GLtmGTBFCCC_Lc5pAu9oGd5k9shCcVuCXEsl1csQ5XSSuyrNw_anSb0FMIKRwouqRV5QYLQyIimjXmIhLA8ae2OxqHDwQeZbjVMDFj9U4qtdafy6BrDgWvMi2S2dBFfloYLX32cA7tk1US-u4ky5dVkE_ezlqeulnRN5V9GzM2gg2pTbdHfoEE4_pizOgtlIjkamADMFSHruOiDerQ";

      // console.log(this.iframeUrl);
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

}
