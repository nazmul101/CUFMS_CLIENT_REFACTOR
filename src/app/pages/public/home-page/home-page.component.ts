import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { HomePageService } from 'src/app/services/home-page.service';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  dataList = [];

  constructor(private homePageService: HomePageService, private spinner: NgxSpinnerService) { }
  ngOnInit(): void {
    this.getDataList();
  }

  getDataList = () => {
    this.spinner.show();
    this.homePageService.getDataList().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.dataList = x;
    }, err => {
      this.spinner.hide();
    })
  }

}
